```javascript
(() => {

  // IMAGE FRAME COUNTS
  const FRAME_COUNTS = {
    left: 32,
    right: 45,
    vert: 115,
  };

  const CANVAS_W = 720;
  const CANVAS_H = 1280;

  const FACE_X = CANVAS_W * 0.5;
  const FACE_Y = CANVAS_H * 0.24;

  const canvas = document.getElementById("avatarCanvas");

  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: false });

  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;

  const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hasHover =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const rows = {
    left: [],
    right: [],
    vert: [],
  };

  function pad3(n) {
    return String(n).padStart(3, "0");
  }

  // LOAD IMAGES
  function loadBitmap(url) {

    return new Promise((resolve) => {

      const img = new Image();

      img.decoding = "async";

      img.onload = async () => {

        try {

          if (typeof createImageBitmap === "function") {

            const bitmap = await createImageBitmap(img);

            resolve(bitmap);

            return;
          }

        } catch (error) {
          console.warn("Bitmap fallback:", error);
        }

        resolve(img);

      };

      img.onerror = () => {

        console.warn("Missing avatar frame:", url);

        resolve(null);

      };

      img.src = url;

    });

  }

  function loadRow(prefix, count) {

    const urls = [];

    for (let i = 1; i <= count; i++) {

      urls.push(`${prefix}f${pad3(i)}.webp`);

    }

    return Promise.all(urls.map(loadBitmap));

  }

  function clamp(v, min, max) {

    return Math.max(min, Math.min(max, v));

  }

  function smoothstep(edge0, edge1, x) {

    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);

    return t * t * (3 - 2 * t);

  }

  // DRAW CHARACTER FRAMES
  function drawRow(frames, t, weight) {

    if (!frames.length || weight <= 0.001) return;

    const validFrames = frames.filter(Boolean);

    if (!validFrames.length) return;

    const pos = clamp(t, 0, 1) * (frames.length - 1);

    const i = Math.floor(pos);

    const frac = pos - i;

    const frameA = frames[i];

    const frameB = frames[Math.min(i + 1, frames.length - 1)];

    ctx.save();

    ctx.globalAlpha = weight;

    if (frameA) {

      ctx.drawImage(frameA, 0, 0, CANVAS_W, CANVAS_H);

    }

    if (frameB && frac > 0.001) {

      ctx.globalAlpha = weight * frac;

      ctx.drawImage(frameB, 0, 0, CANVAS_W, CANVAS_H);

    }

    ctx.restore();

  }

  // POINTER TRACKING
  let targetCx = 0;
  let targetCy = 0;

  let cx = 0;
  let cy = 0;

  let lastMoveTime = performance.now();

  function updateTargetFromPointer(clientX, clientY) {

    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const faceScreenX =
      rect.left + (FACE_X / CANVAS_W) * rect.width;

    const faceScreenY =
      rect.top + (FACE_Y / CANVAS_H) * rect.height;

    const dx = clientX - faceScreenX;

    const dy = clientY - faceScreenY;

    targetCx = clamp(
      dx / (window.innerWidth * 0.45),
      -1,
      1
    );

    targetCy = clamp(
      dy / (window.innerHeight * 0.40),
      -1,
      1
    );

    lastMoveTime = performance.now();

  }

  // CUSTOM CURSOR
  const dot = document.querySelector(".cursor-dot");

  const ring = document.querySelector(".cursor-ring");

  let pointerX = -100;
  let pointerY = -100;

  let ringX = -100;
  let ringY = -100;

  if (hasHover && dot && ring) {

    window.addEventListener("pointermove", (e) => {

      pointerX = e.clientX;
      pointerY = e.clientY;

      document.body.classList.add("cursor-active");

      updateTargetFromPointer(e.clientX, e.clientY);

    }, { passive: true });

    document.addEventListener("pointerleave", () => {

      document.body.classList.remove("cursor-active");

    });

    document.querySelectorAll("a, button").forEach((el) => {

      el.addEventListener("pointerenter", () => {

        document.body.classList.add("cursor-hover");

      });

      el.addEventListener("pointerleave", () => {

        document.body.classList.remove("cursor-hover");

      });

    });

  }

  // ANIMATION
  let lastFrameTime = performance.now();

  function render(now) {

    const dt = Math.min(now - lastFrameTime, 100);

    lastFrameTime = now;

    if (prefersReducedMotion) {

      cx = 0;
      cy = 0;

    } else {

      const idle =
        !hasHover || now - lastMoveTime > 3000;

      const goalX = idle
        ? Math.sin(now / 1700) * 0.8
        : targetCx;

      const goalY = idle
        ? Math.sin(now / 2300) * 0.4
        : targetCy;

      const dist = Math.hypot(
        goalX - cx,
        goalY - cy
      );

      const k = Math.min(0.32, 0.2 + dist * 0.25);

      const ease = 1 - Math.pow(1 - k, dt / 16.7);

      cx += (goalX - cx) * ease;

      cy += (goalY - cy) * ease;

    }

    // CURSOR RING MOVEMENT
    if (hasHover && dot && ring) {

      ringX += (pointerX - ringX) * 0.18;

      ringY += (pointerY - ringY) * 0.18;

      dot.style.transform =
        `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;

      ring.style.transform =
        `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

    }

    // DARK BACKGROUND
    ctx.fillStyle = "#080910";

    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // LEFT MOVEMENT
    const tLeft = clamp((cx + 1) / 1.08, 0, 1);

    drawRow(rows.left, tLeft, 1);

    // RIGHT MOVEMENT
    const wRight = smoothstep(0.08, 0.13, cx);

    const tRight = clamp((cx - 0.08) / 0.92, 0, 1);

    drawRow(rows.right, tRight, wRight);

    // UP AND DOWN MOVEMENT
    const wVert =
      smoothstep(0.16, 0.30, cy) *
      smoothstep(-0.04, 0.10, cy - Math.abs(cx));

    const tVert = clamp(cy * 0.5 + 0.5, 0, 1);

    drawRow(rows.vert, tVert, wVert);

    requestAnimationFrame(render);

  }

  // INITIALIZATION
  async function init() {

    try {

      rows.left = await loadRow(
        "frames/",
        FRAME_COUNTS.left
      );

      document.body.classList.remove("is-loading");

      requestAnimationFrame(render);

      // Load other animation sequences in background
      const [rightFrames, vertFrames] = await Promise.all([

        loadRow("frames/r/", FRAME_COUNTS.right),

        loadRow("frames/v/", FRAME_COUNTS.vert),

      ]);

      rows.right = rightFrames;

      rows.vert = vertFrames;

    } catch (error) {

      console.error("Avatar loading error:", error);

      document.body.classList.remove("is-loading");

      requestAnimationFrame(render);

    }

  }

  init();

})();
```

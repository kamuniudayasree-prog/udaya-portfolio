// ==========================================================================
// Kamuni Udaya Sree — Portfolio Interactions
// ==========================================================================

(function () {
  "use strict";

  // 1. Mobile Navigation Toggle
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Project Category Filters
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // 3. Scroll Reveal Animation (respects prefers-reduced-motion)
  const reveals = document.querySelectorAll(".reveal");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    reveals.forEach((el) => revealObserver.observe(el));
  }

  // 4. Active Nav Link Highlight on Scroll
  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav-links a");

  if (sections.length && navItems.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navItems.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  // 5. Copy Email Button
  const copyBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "kamuniudayasree@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        copyFeedback.textContent = `Copied ${email} to clipboard.`;
      } catch {
        const temp = document.createElement("textarea");
        temp.value = email;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        copyFeedback.textContent = `Copied ${email} to clipboard.`;
      }

      window.setTimeout(() => {
        copyFeedback.textContent = "";
      }, 3000);
    });
  }

  // 6. Dynamic Footer Year
  const footerCopy = document.getElementById("footer-copy");
  if (footerCopy) {
    footerCopy.textContent = `© ${new Date().getFullYear()} Kamuni Udaya Sree. All rights reserved.`;
  }

  // 7. Subtle cursor-following portrait animation
  const portrait = document.getElementById("profile-illustration");
  const portraitHead = document.getElementById("avatar-head");
  const pupils = document.querySelectorAll(".avatar-pupil");

  if (portrait && portraitHead && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    portrait.addEventListener("pointermove", (event) => {
      const box = portrait.getBoundingClientRect();
      const x = (event.clientX - (box.left + box.width / 2)) / (box.width / 2);
      const y = (event.clientY - (box.top + box.height / 2)) / (box.height / 2);
      const moveX = Math.max(-1, Math.min(1, x));
      const moveY = Math.max(-1, Math.min(1, y));
      portraitHead.style.transform = `rotate(${moveX * 3}deg) translate(${moveX * 2}px, ${moveY * 1.5}px)`;
      pupils.forEach((pupil) => {
        pupil.style.transform = `translate(${moveX * 3}px, ${moveY * 1.5}px)`;
      });
    });

    portrait.addEventListener("pointerleave", () => {
      portraitHead.style.transform = "rotate(0deg) translate(0, 0)";
      pupils.forEach((pupil) => { pupil.style.transform = "translate(0, 0)"; });
    });
  }

})();

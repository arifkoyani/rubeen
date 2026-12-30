/* =========================================================
   Rubina Saleem — Interactive & Motion Enhancements
   ========================================================= */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------
     Theme Toggle (Light default, persisted in localStorage)
     ------------------------------------------------------- */
  const html = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("rubina-cv-theme");

  if (savedTheme === "dark" || savedTheme === "light") {
    html.setAttribute("data-theme", savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", next);
      localStorage.setItem("rubina-cv-theme", next);
    });
  }

  /* -------------------------------------------------------
     Ensure progress bars fill before browser print (Ctrl+P)
     ------------------------------------------------------- */
  window.addEventListener("beforeprint", () => {
    document.querySelectorAll(".progress-fill").forEach((bar) => {
      const target = bar.getAttribute("data-width");
      if (target) bar.style.width = `${target}%`;
    });
  });

  /* -------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------- */
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      menuToggle.classList.toggle("is-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        menuToggle.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (event) => {
      if (
        navLinks.classList.contains("is-open") &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        navLinks.classList.remove("is-open");
        menuToggle.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* -------------------------------------------------------
     Scroll Progress Bar, Header Border & Active Nav Link
     ------------------------------------------------------- */
  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.getElementById("siteHeader");
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a"));

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${ratio}%`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollTop > 20);
    }

    let currentId = "";
    sections.forEach((section) => {
      const top = section.offsetTop - 130;
      if (scrollTop >= top) {
        currentId = section.id;
      }
    });

    navAnchors.forEach((anchor) => {
      const href = anchor.getAttribute("href");
      anchor.classList.toggle("is-active", href === `#${currentId}`);
    });
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  /* -------------------------------------------------------
     Reveal on Scroll + Score Progress Bars
     ------------------------------------------------------- */
  const revealElements = document.querySelectorAll(".reveal");

  const animateCounter = (el) => {
    const target = Number(el.getAttribute("data-count") || 0);
    if (prefersReducedMotion || target === 0) {
      el.textContent = String(target);
      return;
    }

    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(eased * target));
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = String(target);
      }
    };

    requestAnimationFrame(step);
  };

  const revealItem = (el) => {
    el.classList.add("is-visible");

    // Animate any counters inside
    el.querySelectorAll(".metric-value[data-count]").forEach((counter) => {
      if (!counter.dataset.animated) {
        counter.dataset.animated = "true";
        animateCounter(counter);
      }
    });

    // Animate any score progress bars inside
    el.querySelectorAll(".progress-fill[data-width]").forEach((bar) => {
      if (!bar.dataset.animated) {
        bar.dataset.animated = "true";
        requestAnimationFrame(() => {
          bar.style.width = `${bar.getAttribute("data-width")}%`;
        });
      }
    });
  };

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealItem(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach(revealItem);
  }

  /* -------------------------------------------------------
     Education Subject Marks Accordions
     ------------------------------------------------------- */
  document.querySelectorAll(".accordion-trigger").forEach((trigger) => {
    const panelId = trigger.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;

      const labelSpan = trigger.querySelector("span");
      if (labelSpan) {
        labelSpan.textContent = expanded
          ? labelSpan.textContent.replace("Hide", "View")
          : labelSpan.textContent.replace("View", "Hide");
      }
    });
  });

  /* -------------------------------------------------------
     Programs Period Filter Tabs
     ------------------------------------------------------- */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const programCards = Array.from(document.querySelectorAll(".program-card"));

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      programCards.forEach((card) => {
        const period = card.getAttribute("data-period");
        const shouldShow = filter === "all" || period === filter;
        card.classList.toggle("is-hidden", !shouldShow);

        if (shouldShow) {
          card.classList.add("is-visible");
          if (!prefersReducedMotion) {
            card.style.animation = "none";
            void card.offsetWidth;
            card.style.animation = "fadeDown 0.35s cubic-bezier(0.22, 1, 0.36, 1)";
          }
        }
      });
    });
  });

  /* -------------------------------------------------------
     Subtle Portrait Tilt on Pointer Move (Desktop only)
     ------------------------------------------------------- */
  const portraitCard = document.getElementById("portraitCard");
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  if (portraitCard && isFinePointer && !prefersReducedMotion) {
    portraitCard.addEventListener("pointermove", (e) => {
      const rect = portraitCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      portraitCard.style.transform = `perspective(900px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg)`;
    });

    portraitCard.addEventListener("pointerleave", () => {
      portraitCard.style.transform = "";
    });
  }

  /* -------------------------------------------------------
     Copy to Clipboard + Toast Notification
     ------------------------------------------------------- */
  const toast = document.getElementById("toast");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      const label = btn.getAttribute("data-label") || "Value";

      try {
        await navigator.clipboard.writeText(text);
        showToast(`${label} copied to clipboard`);
      } catch {
        // Fallback for restricted file:// contexts
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand("copy");
          showToast(`${label} copied to clipboard`);
        } catch {
          showToast(`Unable to copy ${label.toLowerCase()}`);
        }
        document.body.removeChild(temp);
      }
    });
  });
})();

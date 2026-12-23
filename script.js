/* =========================================================================
   Anandhu Jayan — Portfolio Interactive Scripts
   Vanilla JS: theme toggle, IST clock, mini-terminal, filters, modal, copy
   ========================================================================= */

(function () {
  "use strict";

  const root = document.documentElement;
  const siteHeader = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const themeToggle = document.getElementById("themeToggle");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const toastEl = document.getElementById("toast");

  /* ---- Footer Year ---- */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---- Theme Toggle (persisted in localStorage) ---- */
  const savedTheme = localStorage.getItem("aj-portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("aj-portfolio-theme", next);
      showToast(next === "dark" ? "Dark mode enabled" : "Light mode enabled");
    });
  }

  /* ---- Mobile Menu ---- */
  const mobileBackdrop = document.getElementById("mobileBackdrop");

  function setMobileMenuOpen(isOpen) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer.hidden = !isOpen;
    if (mobileBackdrop) mobileBackdrop.hidden = !isOpen;
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const expanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!expanded);
    });

    if (mobileBackdrop) {
      mobileBackdrop.addEventListener("click", () => setMobileMenuOpen(false));
    }

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenuOpen(false));
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) setMobileMenuOpen(false);
    });
  }

  /* ---- Scroll Progress, Header Border & Nav Spy ---- */
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const scrollY = window.scrollY;
    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", scrollY > 12);
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      scrollProgress.style.width = `${pct}%`;
    }

    let currentId = "";
    const offset = scrollY + 140;
    sections.forEach((sec) => {
      if (offset >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute("href").slice(1);
      link.classList.toggle("active", target === currentId);
    });

    if (mobileDrawer) {
      mobileDrawer.querySelectorAll(".mobile-nav-link").forEach((link) => {
        const target = link.getAttribute("href").slice(1);
        link.classList.toggle("active", target === currentId);
      });
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Scroll Reveal Observer ---- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  /* ---- Subtle Spotlight Pointer Tracking ---- */
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".spotlight").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ---- Project Filter Tabs ---- */
  const projectFilterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  projectFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      projectFilterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });

      projectCards.forEach((card) => {
        const cats = (card.getAttribute("data-categories") || "").split(/\s+/);
        const match = filter === "all" || cats.includes(filter);
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* ---- Skill Filter Tabs ---- */
  const skillFilterBtns = document.querySelectorAll(".skill-filter-btn");
  const skillCards = document.querySelectorAll(".skill-card");

  skillFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-skill-filter");
      skillFilterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });

      skillCards.forEach((card) => {
        const group = card.getAttribute("data-skill-group");
        const match = filter === "all" || group === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* ---- Project Detail Modal ---- */
  const projectDetails = {
    sports: {
      meta: "PROJECT 01 · 2025",
      title: "Sports Website",
      summary:
        "A centralized sports management platform helping athletes discover coaching academies and follow live tournaments, fixtures, scores, and point tables in real time.",
      highlights: [
        "Developed and maintained scalable web applications using React 19, TypeScript, HTML5, CSS3, and JavaScript.",
        "Built athlete discovery flows for coaching academies plus real-time tournament tracking, fixtures, scores, and point tables.",
        "Architected efficient state management with Redux Toolkit, improving real-time data handling and overall performance by ~35% under high data loads.",
        "Integrated RESTful APIs for dynamic data fetching and cross-module synchronization.",
      ],
      tags: ["React 19", "TypeScript", "Redux Toolkit", "REST APIs", "HTML5", "CSS3", "JavaScript"],
    },
    ecommerce: {
      meta: "PROJECT 02 · 2025",
      title: "E-Commerce Platform",
      summary:
        "A high-performance storefront engineered on Next.js 16 App Router with strong separation between Server and Client Components, efficient caching, and automated CI/CD verification.",
      highlights: [
        "Architected with Next.js 16 (App Router, Server & Client Components), React 19, TypeScript, and Tailwind CSS v4 featuring responsive catalogs, dynamic cart operations, and streamlined checkout.",
        "Engineered transient cart and user state with Zustand paired with TanStack React Query for cached asynchronous API communication.",
        "Automated CI/CD via GitHub Actions including TypeScript type checks, ESLint verification, Next.js build validation, and containerized deployment to cloud staging environments.",
      ],
      tags: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "Zustand", "TanStack React Query", "GitHub Actions"],
    },
    threat: {
      meta: "PROJECT 03 · 2025",
      title: "AI Driven Threat Detection And Mitigation",
      summary:
        "An AI-driven antivirus desktop application combining machine learning malware classification, real-time USB monitoring, a modular PyQt5 interface, and local SQLite threat reporting.",
      highlights: [
        "Built an AI-driven antivirus system with 3+ scan modes and real-time USB monitoring, classifying threats as Safe, Suspicious, or Malicious using live scan feedback.",
        "Achieved 96% detection accuracy by training machine learning models (Decision Tree & TensorFlow) on malware data to simulate intelligent threat detection.",
        "Developed a modular PyQt5 GUI with 20+ interactive UI components, including persistent theming, state-saving, and real-time scan logging.",
        "Applied OOP and clean architecture across 15+ Python modules with SQLite-based local storage for scan results, threat logs, and reporting.",
      ],
      tags: ["Python", "TensorFlow", "Decision Tree", "PyQt5", "SQLite", "OOP", "Clean Architecture"],
    },
  };

  const modal = document.getElementById("projectModal");
  const modalMeta = document.getElementById("modalMeta");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalHighlights = document.getElementById("modalHighlights");
  const modalTags = document.getElementById("modalTags");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  let lastFocused = null;

  function openModal(projectId) {
    const data = projectDetails[projectId];
    if (!data || !modal) return;

    lastFocused = document.activeElement;
    modalMeta.textContent = data.meta;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;

    modalHighlights.innerHTML = "";
    data.highlights.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      modalHighlights.appendChild(li);
    });

    modalTags.innerHTML = "";
    data.tags.forEach((tag) => {
      const span = document.createElement("span");
      span.className = "tech-tag";
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  document.querySelectorAll(".open-modal-btn").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.getAttribute("data-project-id")));
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      setMobileMenuOpen(false);
    }
  });

  /* ---- Copy to Clipboard ---- */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        showToast(`Copied: ${value}`);
        setTimeout(() => {
          btn.textContent = orig;
        }, 1600);
      } catch {
        showToast(`Copy manually: ${value}`);
      }
    });
  });

  /* ---- Contact Form: Instant Gmail Compose ---- */
  const contactForm = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");

  function setFormNote(text, state) {
    if (!formNote) return;
    formNote.textContent = text;
    formNote.classList.remove("is-success", "is-error");
    if (state) formNote.classList.add(state);
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName").value.trim();
      const email = document.getElementById("senderEmail").value.trim();
      const message = document.getElementById("senderMessage").value.trim();

      if (!name || !email || !message) {
        setFormNote("Please fill out your name, email, and message.", "is-error");
        showToast("Please complete all fields");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setFormNote("Please enter a valid email address.", "is-error");
        showToast("Invalid email address");
        return;
      }

      const recipient = "anandhujayan0234@gmail.com";
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(
        `Hi Anandhu,\n\n${message}\n\nBest regards,\n${name}\nEmail: ${email}`
      );
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${subject}&body=${body}`;

      const opened = window.open(gmailUrl, "_blank", "noopener,noreferrer");

      if (opened) {
        setFormNote("Gmail opened in a new tab — just click Send!", "is-success");
        showToast("Gmail compose opened");
        contactForm.reset();
      } else if (formNote) {
        // Fallback if browser blocked the popup
        formNote.classList.remove("is-success", "is-error");
        formNote.classList.add("is-success");
        formNote.textContent = "Popup blocked — ";
        const link = document.createElement("a");
        link.href = gmailUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "click here to open Gmail";
        link.style.textDecoration = "underline";
        formNote.appendChild(link);
        showToast("Click link to open Gmail");
      }
    });
  }

  /* ---- Toast Helper ---- */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }
})();

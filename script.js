// === THEME (must run first) ===
(function initThemeEarly() {
  const storageKey = "aanya-theme";
  const stored = localStorage.getItem(storageKey);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = stored === "light" || stored === "dark" ? stored : prefersDark ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", theme);
})();

function getTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("aanya-theme", theme);
  updateThemeToggleUI();
}

function updateThemeToggleUI() {
  const toggle = document.querySelector(".nav__theme-toggle");
  const icon = document.querySelector(".nav__theme-icon");
  if (!toggle || !icon) return;
  const isDark = getTheme() === "dark";
  icon.textContent = isDark ? "☀️" : "🌙";
  toggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
}

document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.querySelector(".nav__theme-toggle");
  if (themeToggle) {
    updateThemeToggleUI();
    themeToggle.addEventListener("click", () => {
      setTheme(getTheme() === "dark" ? "light" : "dark");
    });
  }
});

// === SCROLL PROGRESS BAR ===
(function initScrollProgress() {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", "100");
  bar.setAttribute("aria-valuenow", "0");
  bar.setAttribute("aria-label", "Page scroll progress");
  document.body.appendChild(bar);

  let ticking = false;

  function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? Math.min(100, Math.max(0, (scrollTop / max) * 100)) : 0;
    bar.style.width = `${percent}%`;
    bar.setAttribute("aria-valuenow", String(Math.round(percent)));
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateProgress();
})();

// === REVEAL ON SCROLL ===
(function initReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  revealEls.forEach((el) => observer.observe(el));
})();

// === NAV SHRINK ON SCROLL ===
(function initNavScroll() {
  const nav = document.querySelector(".nav");
  if (!nav) return;

  function onScroll() {
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();

// === ABOUT STATS COUNTERS ===
(function initStatsCounters() {
  const strip = document.querySelector(".about-stats");
  if (!strip) return;

  const counters = strip.querySelectorAll("[data-count]");
  if (!counters.length) return;

  function animateCounter(el) {
    const target = Number(el.getAttribute("data-count"));
    const suffix = el.getAttribute("data-suffix") || "";
    const duration = 1400;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = `${value}${suffix}`;
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        counters.forEach(animateCounter);
        observer.disconnect();
      });
    },
    { threshold: 0.35 }
  );

  observer.observe(strip);
})();

// === PAGE-LOAD SPLASH ===
(function initSplash() {
  const splash = document.createElement("div");
  splash.className = "page-splash";
  splash.innerHTML = '<p class="page-splash__brand">Aanya Sharma</p>';
  document.body.appendChild(splash);

  window.setTimeout(() => {
    splash.classList.add("page-splash--hide");
    window.setTimeout(() => splash.remove(), 320);
  }, 900);
})();

console.log("Portfolio loaded ✅");

const contactForm = document.getElementById("contact-form");
const contactSuccess = document.getElementById("contact-success");
const contactError = document.getElementById("contact-error");

if (contactForm && contactSuccess) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    // Hide any previous error or success message before we try again.
    if (contactError) {
      contactError.hidden = true;
    }
    contactSuccess.hidden = true;

    // Read the four values from the form (names match our Supabase table columns).
    const full_name = contactForm.fullName.value.trim();
    const email = contactForm.email.value.trim();
    const subject = contactForm.subject.value;
    const message = contactForm.message.value.trim();

    // Send the submission to Supabase and wait for the result.
    const response = await supabaseClient
      .from("form")
      .insert([{ full_name, email, subject, message }]);

    // Log the full response so we can debug in the browser console.
    console.log(response);

    // If Supabase returned an error, keep the form visible and show the red message.
    if (response.error) {
      if (contactError) {
        contactError.hidden = false;
      }
      return;
    }

    // Success: hide the form, show the green thank-you message, and clear the fields.
    contactForm.classList.add("contact-form--hidden");
    contactSuccess.hidden = false;
    contactForm.reset();
  });
}

const navToggle = document.querySelector(".nav__toggle");
const navMenu = document.getElementById("nav-menu");
const navToggleIcon = document.querySelector(".nav__toggle-icon");

if (navToggle && navMenu && navToggleIcon) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("nav__links--open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggleIcon.textContent = isOpen ? "✕" : "☰";
    navToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  });

  navMenu.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", () => {
      if (!navMenu.classList.contains("nav__links--open")) return;
      navMenu.classList.remove("nav__links--open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggleIcon.textContent = "☰";
      navToggle.setAttribute("aria-label", "Open navigation menu");
    });
  });
}

// === ADMIN INBOX ===

// Turn a date into a friendly relative time string (e.g. "2 hours ago").
function timeAgo(date) {
  const then = new Date(date);
  const now = new Date();
  const seconds = Math.floor((now - then) / 1000);

  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;

  return then.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const adminInbox = document.getElementById("admin-inbox");

// Only run admin code on admin.html (when the inbox grid exists on the page).
if (adminInbox && typeof supabaseClient !== "undefined") {
  const adminCount = document.getElementById("admin-count");
  const unreadOnlyToggle = document.getElementById("admin-unread-only");

  // Build one card element for a single message row from the database.
  function createMessageCard(row) {
    const card = document.createElement("article");
    const isRead = Boolean(row.is_read);
    card.className = `admin-inbox__card ${isRead ? "admin-inbox__card--read is-read" : "admin-inbox__card--unread"}`;
    card.dataset.id = row.id;

    card.innerHTML = `
      <div class="admin-inbox__top">
        <h3 class="admin-inbox__subject"></h3>
        <time class="admin-inbox__time" datetime=""></time>
      </div>
      <p class="admin-inbox__sender"></p>
      <p class="admin-inbox__message"></p>
      <div class="admin-inbox__actions">
        <button type="button" class="admin-card__btn"></button>
      </div>
    `;

    card.querySelector(".admin-inbox__subject").textContent = row.subject;
    const timeEl = card.querySelector(".admin-inbox__time");
    timeEl.dateTime = row.created_at;
    timeEl.textContent = timeAgo(row.created_at);
    card.querySelector(".admin-inbox__sender").textContent = `${row.full_name} · ${row.email}`;
    card.querySelector(".admin-inbox__message").textContent = row.message;

    const markBtn = card.querySelector(".admin-card__btn");
    if (isRead) {
      markBtn.textContent = "Read";
      markBtn.disabled = true;
    } else {
      markBtn.textContent = "Mark as Read";
      markBtn.addEventListener("click", () => markMessageAsRead(card, row.id, markBtn));
    }

    return card;
  }

  // Fetch every message from Supabase, newest first, and draw the cards.
  async function loadInbox() {
    const response = await supabaseClient
      .from("form")
      .select("*")
      .order("created_at", { ascending: false });

    console.log(response);

    adminInbox.innerHTML = "";

    if (response.error) {
      adminInbox.innerHTML =
        '<p class="admin-inbox__empty">Could not load messages. Check the browser console.</p>';
      return;
    }

    const rows = response.data || [];

    if (adminCount) {
      adminCount.textContent = `📬 ${rows.length} message${rows.length === 1 ? "" : "s"}`;
    }

    if (rows.length === 0) {
      adminInbox.innerHTML = '<p class="admin-inbox__empty">No messages yet.</p>';
      return;
    }

    rows.forEach((row) => {
      adminInbox.appendChild(createMessageCard(row));
    });
  }

  // Tell Supabase this message is read, then update just that one card on screen.
  async function markMessageAsRead(card, id, button) {
    button.disabled = true;

    const response = await supabaseClient
      .from("form")
      .update({ is_read: true })
      .eq("id", id);

    console.log(response);

    if (response.error) {
      button.disabled = false;
      return;
    }

    card.classList.remove("admin-inbox__card--unread");
    card.classList.add("admin-inbox__card--read", "is-read");
    button.textContent = "Read";
  }

  // When "Unread only" is checked, hide read cards using a CSS class on the grid.
  if (unreadOnlyToggle) {
    unreadOnlyToggle.addEventListener("change", () => {
      adminInbox.classList.toggle("admin-inbox--unread-only", unreadOnlyToggle.checked);
    });
  }

  loadInbox();
}

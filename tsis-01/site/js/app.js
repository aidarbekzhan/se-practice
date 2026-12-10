(() => {
  "use strict";

  const SUPPORTED_LANGS = ["kk", "ru", "en"];
  const DEFAULT_LANG = "en";
  const LANG_STORAGE_KEY = "aidar_site_lang";
  const THEME_STORAGE_KEY = "aidar_site_theme";
  const PUBLIC_EMAIL = "aidarbekzhan334@gmail.com";
  const localeCache = {};
  let currentLang = DEFAULT_LANG;
  let currentTheme = "dark";
  let activeRequestId = 0;

  function getNestedValue(obj, dottedKey) {
    return dottedKey.split(".").reduce((acc, part) => (acc && part in acc ? acc[part] : undefined), obj);
  }

  function resolveInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = (params.get("lang") || "").toLowerCase();
    if (SUPPORTED_LANGS.includes(fromQuery)) {
      return fromQuery;
    }
    try {
      const saved = (window.localStorage.getItem(LANG_STORAGE_KEY) || "").toLowerCase();
      if (SUPPORTED_LANGS.includes(saved)) {
        return saved;
      }
    } catch (_) {
      // Ignore storage restrictions.
    }
    return DEFAULT_LANG;
  }

  function resolveInitialTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (_) {
      // Ignore storage restrictions.
    }
    return "dark";
  }

  function updateThemeButton(theme) {
    const btn = document.getElementById("theme-toggle");
    if (!btn) {
      return;
    }
    const dict = localeCache[currentLang] || {};
    const isLight = theme === "light";
    btn.setAttribute("aria-pressed", isLight ? "true" : "false");

    const labelEl = btn.querySelector(".theme-label");
    if (labelEl && dict.theme) {
      labelEl.textContent = isLight ? dict.theme.dark : dict.theme.light;
    } else if (labelEl) {
      labelEl.textContent = isLight ? "Dark" : "Light";
    }

    if (dict.a11y) {
      const aria = isLight ? dict.a11y.themeToDark : dict.a11y.themeToLight;
      if (aria) {
        btn.setAttribute("aria-label", aria);
      }
    }
  }

  function applyTheme(theme) {
    currentTheme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", currentTheme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", currentTheme === "light" ? "#f4f7fb" : "#0b0f17");
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    } catch (_) {
      // Ignore storage restrictions.
    }
    updateThemeButton(currentTheme);
  }

  async function loadLocale(lang) {
    if (localeCache[lang]) {
      return localeCache[lang];
    }
    const response = await fetch("./lang/" + lang + ".json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }
    const data = await response.json();
    localeCache[lang] = data;
    return data;
  }

  function updateLanguageButtons(lang) {
    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function applyTranslations(dict, lang) {
    document.documentElement.setAttribute("lang", lang);

    if (dict.meta && dict.meta.title) {
      document.title = dict.meta.title;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && dict.meta && dict.meta.description) {
      metaDesc.setAttribute("content", dict.meta.description);
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getNestedValue(dict, el.getAttribute("data-i18n"));
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const val = getNestedValue(dict, el.getAttribute("data-i18n-placeholder"));
      if (typeof val === "string") {
        el.setAttribute("placeholder", val);
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const val = getNestedValue(dict, el.getAttribute("data-i18n-aria"));
      if (typeof val === "string") {
        el.setAttribute("aria-label", val);
      }
    });

    const emblem = document.getElementById("profile-emblem");
    if (emblem && dict.a11y && dict.a11y.emblemAlt) {
      emblem.setAttribute("alt", dict.a11y.emblemAlt);
    }

    updateLanguageButtons(lang);
    updateThemeButton(currentTheme);
  }

  async function switchLanguage(lang, updateUrl) {
    const target = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
    const requestId = ++activeRequestId;
    const alertBox = document.getElementById("locale-alert");
    try {
      const dict = await loadLocale(target);
      if (requestId !== activeRequestId) {
        return;
      }
      currentLang = target;
      applyTranslations(dict, target);
      if (alertBox) {
        alertBox.hidden = true;
        alertBox.textContent = "";
      }
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, target);
      } catch (_) {
        // Ignore storage restrictions.
      }
      if (updateUrl && window.history && typeof window.history.replaceState === "function") {
        const url = new URL(window.location.href);
        url.searchParams.set("lang", target);
        window.history.replaceState(null, "", url.pathname + url.search + window.location.hash);
      }
    } catch (_) {
      if (alertBox) {
        const cached = localeCache[currentLang];
        const msg = cached && cached.validation && cached.validation.localeError
          ? cached.validation.localeError
          : "Could not load the selected language file. Showing the currently available text.";
        alertBox.textContent = msg;
        alertBox.hidden = false;
      }
    }
  }

  function setupNavigation() {
    const toggle = document.getElementById("menu-toggle");
    const nav = document.getElementById("main-nav");
    if (!toggle || !nav) {
      return;
    }

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  function setupScrollEffects() {
    const cards = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("is-hidden");
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.95) {
          card.classList.add("is-hidden");
        }
        observer.observe(card);
      });
    }

    const navLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const navObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("is-current", link.getAttribute("href") === id);
            });
          }
        });
      }, { rootMargin: "-40% 0px -50% 0px" });

      sections.forEach((sec) => navObserver.observe(sec));
    }
  }

  function setupAssetFallback() {
    const emblem = document.getElementById("profile-emblem");
    if (!emblem) {
      return;
    }
    const renderFallback = () => {
      const frame = emblem.parentElement;
      if (!frame || frame.querySelector(".emblem-fallback")) {
        return;
      }
      emblem.hidden = true;
      const fallback = document.createElement("div");
      fallback.className = "emblem-fallback";
      fallback.setAttribute("role", "img");
      fallback.setAttribute("aria-label", emblem.getAttribute("alt") || "AB");
      fallback.textContent = "AB";
      frame.appendChild(fallback);
    };
    emblem.addEventListener("error", renderFallback);
    if (emblem.complete && emblem.naturalWidth === 0) {
      renderFallback();
    }
  }

  function setupCopyEmail() {
    const btn = document.getElementById("copy-email-btn");
    const feedback = document.getElementById("copy-feedback");
    if (!btn || !feedback) {
      return;
    }

    btn.addEventListener("click", async () => {
      const dict = localeCache[currentLang] || {};
      const copiedMsg = (dict.contact && dict.contact.copiedEmail) || "Email copied to clipboard.";
      const fallbackMsg = (dict.contact && dict.contact.copyManual) || "Email: " + PUBLIC_EMAIL;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(PUBLIC_EMAIL);
          feedback.textContent = copiedMsg;
        } else {
          feedback.textContent = fallbackMsg;
        }
      } catch (_) {
        feedback.textContent = fallbackMsg;
      }
    });
  }

  function setupContactForm() {
    const form = document.getElementById("contact-form");
    const status = document.getElementById("form-status");
    if (!form || !status) {
      return;
    }

    const controls = [form.elements.name, form.elements.email, form.elements.message];
    controls.forEach((ctrl) => {
      ctrl.addEventListener("input", () => {
        ctrl.removeAttribute("aria-invalid");
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const dict = localeCache[currentLang] || {};
      const msgs = dict.validation || {};

      controls.forEach((ctrl) => ctrl.removeAttribute("aria-invalid"));

      const name = (form.elements.name.value || "").trim();
      const email = (form.elements.email.value || "").trim();
      const message = (form.elements.message.value || "").trim();

      const setStatus = (text, isError) => {
        status.textContent = text;
        status.classList.toggle("is-error", isError);
        status.classList.toggle("is-success", !isError);
      };

      if (name.length < 2) {
        form.elements.name.setAttribute("aria-invalid", "true");
        setStatus(msgs.nameRequired || "Please enter your name (at least 2 characters).", true);
        form.elements.name.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        form.elements.email.setAttribute("aria-invalid", "true");
        setStatus(msgs.emailInvalid || "Please enter a valid email address.", true);
        form.elements.email.focus();
        return;
      }
      if (message.length < 10) {
        form.elements.message.setAttribute("aria-invalid", "true");
        setStatus(msgs.messageShort || "Please write a message of at least 10 characters.", true);
        form.elements.message.focus();
        return;
      }

      setStatus(msgs.success || "Input looks good! Opening your default email client.", false);
      const subject = encodeURIComponent("Website Contact from " + name);
      const body = encodeURIComponent("From: " + name + " (" + email + ")\n\n" + message);
      window.location.href = "mailto:" + PUBLIC_EMAIL + "?subject=" + subject + "&body=" + body;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(resolveInitialTheme());
    setupNavigation();
    setupScrollEffects();
    setupAssetFallback();
    setupCopyEmail();
    setupContactForm();

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        applyTheme(currentTheme === "dark" ? "light" : "dark");
      });
    }

    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchLanguage(btn.getAttribute("data-lang"), true);
      });
    });

    const initial = resolveInitialLang();
    switchLanguage(initial, false);
  });
})();

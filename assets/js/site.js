/**
 * MGAS OFFICIAL — SHARED CLIENT SCRIPT
 * Handles header state, mobile drawer, scroll reveals, WhatsApp wiring,
 * dynamic verified team cards (agents.json), FAQ accordion, optional GA4,
 * and future-ready Bahasa Malaysia (i18n) scaffolding.
 */
(function () {
  "use strict";

  const cfg = window.MGAS_CONFIG || {};

  // Compute root prefix based on explicit data-root attribute on <html>
  const rootPrefix = document.documentElement.getAttribute("data-root") || "./";

  function withRoot(path) {
    if (!path || /^(https?:|mailto:|tel:|#)/i.test(path)) return path;
    return rootPrefix + path.replace(/^\.?\//, "");
  }

  /* ------------------------------------------------------------------
   * Optional Google Analytics 4 (only loaded when configured)
   * ------------------------------------------------------------------ */
  const gaId = cfg.analytics && cfg.analytics.ga4MeasurementId;
  if (gaId && /^G-[A-Z0-9]+$/i.test(gaId)) {
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", gaId);
  }

  /* ------------------------------------------------------------------
   * Header Scroll State & Mobile Drawer
   * ------------------------------------------------------------------ */
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 18);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.toggle("open", open);
    mobileDrawer.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      setDrawerOpen(!mobileDrawer.classList.contains("open"));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileDrawer.classList.contains("open")) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
   * Reveal Animations on Scroll
   * ------------------------------------------------------------------ */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length > 0 && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* ------------------------------------------------------------------
   * WhatsApp URL Helpers
   * ------------------------------------------------------------------ */
  function buildWhatsAppUrl(number, message) {
    const clean = String(number || (cfg.contact && cfg.contact.whatsappNumber) || "60164321217").replace(/[^0-9]/g, "");
    const text = message || (cfg.contact && cfg.contact.whatsappDefaultMessage) || "";
    return "https://wa.me/" + clean + (text ? "?text=" + encodeURIComponent(text) : "");
  }
  window.MGASBuildWhatsAppUrl = buildWhatsAppUrl;

  document.querySelectorAll("[data-wa-link]").forEach((el) => {
    const customMsg = el.getAttribute("data-wa-message");
    el.setAttribute("href", buildWhatsAppUrl(null, customMsg || undefined));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
  });

  /* ------------------------------------------------------------------
   * Config-bound Contact & Social Hydration
   * ------------------------------------------------------------------ */
  document.querySelectorAll("[data-cfg-phone-text]").forEach((el) => {
    if (cfg.contact && cfg.contact.phoneDisplay) el.textContent = cfg.contact.phoneDisplay;
  });
  document.querySelectorAll("[data-cfg-phone-href]").forEach((el) => {
    if (cfg.contact && cfg.contact.phoneHref) el.setAttribute("href", cfg.contact.phoneHref);
  });
  document.querySelectorAll("[data-cfg-email]").forEach((el) => {
    if (cfg.contact && cfg.contact.email) {
      el.textContent = cfg.contact.email;
      if (el.tagName === "A") el.setAttribute("href", "mailto:" + cfg.contact.email);
    }
  });
  document.querySelectorAll("[data-cfg-maps]").forEach((el) => {
    if (cfg.contact && cfg.contact.googleMapsUrl) el.setAttribute("href", cfg.contact.googleMapsUrl);
  });
  document.querySelectorAll("[data-cfg-social]").forEach((el) => {
    const key = el.getAttribute("data-cfg-social");
    if (cfg.socials && cfg.socials[key]) el.setAttribute("href", cfg.socials[key]);
  });

  // Careers Admin contact hydration
  const careers = cfg.careers || {};
  document.querySelectorAll("[data-cfg-admin-name]").forEach((el) => {
    if (careers.adminName) el.textContent = careers.adminName;
  });
  document.querySelectorAll("[data-cfg-admin-role]").forEach((el) => {
    if (careers.adminRole) el.textContent = careers.adminRole;
  });
  document.querySelectorAll("[data-cfg-admin-phone-text]").forEach((el) => {
    if (careers.adminPhoneDisplay) el.textContent = careers.adminPhoneDisplay;
  });
  document.querySelectorAll("[data-cfg-admin-phone-href]").forEach((el) => {
    if (careers.adminPhoneHref) el.setAttribute("href", careers.adminPhoneHref);
  });
  document.querySelectorAll("[data-cfg-admin-email]").forEach((el) => {
    if (careers.adminEmail) {
      el.textContent = careers.adminEmail;
      if (el.tagName === "A") el.setAttribute("href", "mailto:" + careers.adminEmail);
    }
  });
  document.querySelectorAll("[data-wa-admin-link]").forEach((el) => {
    const adminNum = careers.adminWhatsappNumber || (cfg.contact && cfg.contact.whatsappNumber);
    const adminMsg = careers.adminWhatsappMessage || "Assalamualaikum / Hi MGAS Admin, I am interested in applying for the Takaful Advisor position.";
    el.setAttribute("href", buildWhatsAppUrl(adminNum, adminMsg));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
  });

  const yearEls = document.querySelectorAll("[data-current-year]");
  const year = String(new Date().getFullYear());
  yearEls.forEach((el) => { el.textContent = year; });

  /* ------------------------------------------------------------------
   * Dynamic Team Rendering (reads verified public fields from agents.json)
   * Explicitly excludes internal operational fields (e.g., chat_id)
   * ------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toTitleCase(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/\b([a-z])/g, (m) => m.toUpperCase());
  }

  function getUnitPrefix(code) {
    const m = String(code || "").match(/^[A-Z0-9]{3}/);
    return m ? m[0] + " Unit" : "MGAS Advisor";
  }

  function renderAgentCard(agent) {
    const fullName = toTitleCase([agent.name, agent.name2].filter(Boolean).join(" ").replace(/\s+/g, " ").trim());
    const role = toTitleCase(agent.title || "Wealth Planner");
    const rawImg = String(agent.image || "").replace(/^\.\.\//, "").replace(/^\.\//, "");
    const fallbackSrc = withRoot(rawImg);
    // Use "-1" portrait variant for agency leaders (e.g. Picture/N3M00001-1.jpg), keeping agents.json untouched
    const leaderImg = agent.lead === true ? rawImg.replace(/(\.[^./?#]+)$/, "-1$1") : rawImg;
    const imgSrc = withRoot(leaderImg);
    const quoteLink = withRoot("getquote/index.html") + "#" + encodeURIComponent(agent.code);
    const waLink = buildWhatsAppUrl(
      agent.whatsapp,
      "Hi " + fullName + ", I found your profile on mgasofficial.com and would like to enquire about Takaful protection."
    );

    const ig = agent.instagram
      ? `<a href="https://instagram.com/${encodeURIComponent(agent.instagram)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(fullName)} Instagram"><i class="fa-brands fa-instagram"></i></a>`
      : "";
    const fb = agent.facebook
      ? `<a href="https://facebook.com/${escapeHtml(agent.facebook)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(fullName)} Facebook"><i class="fa-brands fa-facebook-f"></i></a>`
      : "";
    const tt = agent.tiktok
      ? `<a href="https://www.tiktok.com/@${encodeURIComponent(agent.tiktok)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(fullName)} TikTok"><i class="fa-brands fa-tiktok"></i></a>`
      : "";

    return `
      <article class="team-card reveal in">
        <div class="team-photo">
          <img src="${escapeHtml(imgSrc)}" data-fallback="${escapeHtml(fallbackSrc)}" onerror="if(this.dataset.fallback && this.src!==this.dataset.fallback){const f=this.dataset.fallback;this.removeAttribute('data-fallback');this.src=f;}" alt="${escapeHtml(fullName)} — ${escapeHtml(role)}" loading="lazy" />
        </div>
        <div class="team-info">
          <div class="team-unit-tag">${escapeHtml(getUnitPrefix(agent.code))}</div>
          <h3 class="team-name">${escapeHtml(fullName)}</h3>
          <p class="team-title">${escapeHtml(role)}</p>
          <div class="team-actions">
            <a href="${escapeHtml(waLink)}" target="_blank" rel="noopener noreferrer" class="link-arrow">
              <i class="fa-brands fa-whatsapp"></i> WhatsApp
            </a>
            <div class="team-socials">
              ${ig}${fb}${tt}
              <a href="${escapeHtml(quoteLink)}" title="Request quote with ${escapeHtml(fullName)}" aria-label="Request quote with ${escapeHtml(fullName)}">
                <i class="fa-solid fa-file-signature"></i>
              </a>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  async function hydrateTeamGrids() {
    const grids = document.querySelectorAll("[data-team-grid]");
    if (grids.length === 0) return;

    try {
      const res = await fetch(withRoot("agents.json"));
      if (!res.ok) throw new Error("Could not load agency directory.");
      const agents = await res.json();
      if (!Array.isArray(agents)) throw new Error("Invalid directory format.");

      // Update any verified count placeholders
      const unitCount = new Set(agents.map((a) => String(a.code || "").slice(0, 3))).size;
      document.querySelectorAll("[data-agent-count]").forEach((el) => {
        el.textContent = agents.length + "+";
      });
      document.querySelectorAll("[data-unit-count]").forEach((el) => {
        el.textContent = String(unitCount);
      });

      grids.forEach((grid) => {
        const mode = grid.getAttribute("data-team-grid"); // "leaders" | "featured" | "all"
        let list = agents;
        if (mode === "leaders") {
          list = agents.filter((a) => a.lead === true);
        } else if (mode === "featured") {
          const leaders = agents.filter((a) => a.lead === true);
          list = leaders.slice(0, 4);
        }
        grid.innerHTML = list.map(renderAgentCard).join("");
      });
    } catch (err) {
      grids.forEach((grid) => {
        grid.innerHTML = `
          <div class="state-box">
            <p>Unable to load advisor profiles right now. You can still reach our team directly via
            <a href="${escapeHtml(buildWhatsAppUrl())}" target="_blank" rel="noopener noreferrer" class="gold-text">WhatsApp</a>
            or visit the <a href="${escapeHtml(withRoot("getquote/index.html"))}" class="gold-text">Get Quote</a> page.</p>
          </div>
        `;
      });
    }
  }
  hydrateTeamGrids();

  /* ------------------------------------------------------------------
   * FAQ Accordion & Category Filtering
   * ------------------------------------------------------------------ */
  const accordionTriggers = document.querySelectorAll(".accordion-trigger");
  accordionTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".accordion-item");
      const panel = item ? item.querySelector(".accordion-panel") : null;
      if (!item || !panel) return;
      const isOpen = item.classList.contains("open");

      // Close sibling items inside same accordion
      const parent = item.closest(".accordion");
      if (parent) {
        parent.querySelectorAll(".accordion-item.open").forEach((other) => {
          if (other !== item) {
            other.classList.remove("open");
            const ob = other.querySelector(".accordion-trigger");
            const op = other.querySelector(".accordion-panel");
            if (ob) ob.setAttribute("aria-expanded", "false");
            if (op) op.style.maxHeight = null;
          }
        });
      }

      if (isOpen) {
        item.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        panel.style.maxHeight = null;
      } else {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  const faqTabs = document.querySelectorAll(".faq-tab");
  if (faqTabs.length > 0) {
    faqTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const filter = tab.getAttribute("data-faq-filter");
        faqTabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");

        document.querySelectorAll(".accordion-item[data-category]").forEach((item) => {
          const cat = item.getAttribute("data-category");
          const show = filter === "all" || cat === filter;
          item.style.display = show ? "" : "none";
          if (!show && item.classList.contains("open")) {
            item.classList.remove("open");
            const op = item.querySelector(".accordion-panel");
            if (op) op.style.maxHeight = null;
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------
   * Bilingual EN / BM Language Switcher (persisted in localStorage)
   * ------------------------------------------------------------------ */
  const LANG_STORAGE_KEY = "mgas_lang";
  const dict = window.MGAS_TRANSLATIONS || { titles: {}, placeholders: {}, phrases: {}, htmlBlocks: {} };

  function normText(s) {
    return String(s || "")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\s+/g, " ")
      .trim();
  }

  // Build normalized lookup maps once
  const phraseMap = new Map();
  Object.keys(dict.phrases || {}).forEach((k) => {
    phraseMap.set(normText(k), dict.phrases[k]);
  });
  const htmlBlockMap = new Map();
  Object.keys(dict.htmlBlocks || {}).forEach((k) => {
    htmlBlockMap.set(normText(k), dict.htmlBlocks[k]);
  });
  const titleMap = new Map();
  Object.keys(dict.titles || {}).forEach((k) => {
    titleMap.set(normText(k), dict.titles[k]);
  });
  const placeholderMap = new Map();
  Object.keys(dict.placeholders || {}).forEach((k) => {
    placeholderMap.set(normText(k), dict.placeholders[k]);
  });

  const originalTitle = document.title;
  const savedEnHtml = new WeakMap();
  const savedEnNodes = new WeakMap();
  const savedEnPlaceholders = new WeakMap();

  function applyLanguage(lang) {
    const target = lang === "bm" ? "bm" : "en";
    document.documentElement.setAttribute("data-lang", target);
    document.documentElement.setAttribute("lang", target === "bm" ? "ms" : "en");

    try {
      localStorage.setItem(LANG_STORAGE_KEY, target);
    } catch (err) {
      // Ignore storage errors (e.g. private browsing restrictions)
    }

    // Update all toggle controls (desktop + mobile)
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(target === "bm"));
      btn.querySelectorAll("[data-lang-opt]").forEach((opt) => {
        opt.classList.toggle("active", opt.getAttribute("data-lang-opt") === target);
      });
    });

    // 1. Page title
    if (target === "bm") {
      const bmTitle = titleMap.get(normText(originalTitle));
      if (bmTitle) document.title = bmTitle;
    } else {
      document.title = originalTitle;
    }

    // 2. Rich inline-HTML blocks (disclaimers, hero H1, formatted prose, consent)
    const blockSelector = "h1, h2, h3, h4, p, li, th, td, label, div.footer-disclaimer";
    document.querySelectorAll(blockSelector).forEach((el) => {
      if (el.closest("[data-lang-toggle]") || el.querySelector("[data-lang-toggle]")) return;
      if (target === "bm") {
        const key = normText(el.textContent);
        const bmHtml = htmlBlockMap.get(key);
        if (bmHtml) {
          if (!savedEnHtml.has(el)) savedEnHtml.set(el, el.innerHTML);
          el.innerHTML = bmHtml;
          el.setAttribute("data-i18n-html", "1");
        }
      } else if (savedEnHtml.has(el)) {
        el.innerHTML = savedEnHtml.get(el);
        el.removeAttribute("data-i18n-html");
      }
    });

    // 3. Text nodes (preserves sibling icons, badges, links, counters cleanly)
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return NodeFilter.FILTER_REJECT;
        if (p.closest("[data-lang-toggle]") || p.closest("[data-i18n-html]")) return NodeFilter.FILTER_REJECT;
        return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((node) => {
      if (target === "bm") {
        const raw = node.nodeValue;
        const key = normText(raw);
        const translated = phraseMap.get(key);
        if (translated) {
          if (!savedEnNodes.has(node)) savedEnNodes.set(node, raw);
          const leading = (raw.match(/^\s*/) || [""])[0];
          const trailing = (raw.match(/\s*$/) || [""])[0];
          node.nodeValue = leading + translated + trailing;
        }
      } else if (savedEnNodes.has(node)) {
        node.nodeValue = savedEnNodes.get(node);
      }
    });

    // 4. Form placeholders
    document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
      if (target === "bm") {
        const orig = savedEnPlaceholders.has(el) ? savedEnPlaceholders.get(el) : el.getAttribute("placeholder");
        const bmPh = placeholderMap.get(normText(orig));
        if (bmPh) {
          if (!savedEnPlaceholders.has(el)) savedEnPlaceholders.set(el, orig);
          el.setAttribute("placeholder", bmPh);
        }
      } else if (savedEnPlaceholders.has(el)) {
        el.setAttribute("placeholder", savedEnPlaceholders.get(el));
      }
    });
  }

  // Wire up every language switcher button
  const langButtons = document.querySelectorAll("[data-lang-toggle], #langToggle");
  if (cfg.i18n && cfg.i18n.bmEnabled && langButtons.length > 0) {
    langButtons.forEach((btn) => {
      btn.hidden = false;
      btn.setAttribute("data-lang-toggle", "");
      if (!btn.querySelector("[data-lang-opt]")) {
        btn.innerHTML =
          '<span class="lang-opt active" data-lang-opt="en">EN</span>' +
          '<span class="lang-opt" data-lang-opt="bm">BM</span>';
      }
      btn.addEventListener("click", (e) => {
        const clickedOpt = e.target.closest("[data-lang-opt]");
        const current = document.documentElement.getAttribute("data-lang") || "en";
        const next = clickedOpt
          ? clickedOpt.getAttribute("data-lang-opt")
          : current === "en" ? "bm" : "en";
        applyLanguage(next);
      });
    });

    // Restore persisted language preference on load
    let initialLang = "en";
    try {
      initialLang = localStorage.getItem(LANG_STORAGE_KEY) || "en";
    } catch (err) {
      initialLang = "en";
    }
    if (initialLang === "bm") {
      applyLanguage("bm");
    } else {
      applyLanguage("en");
    }
  } else {
    langButtons.forEach((btn) => { btn.hidden = true; });
  }
})();

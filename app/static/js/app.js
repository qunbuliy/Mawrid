(() => {
  const THEME_KEY = "mawrid_theme";
  const LANG_KEY = "mawrid_lang";
  const RECENT_KEY = "mawrid_recent_terms";

  const I18N = {
    en: {
      dir: "ltr",
      nav_home: "Home",
      nav_categories: "Categories",
      nav_totd: "Term of the Day",
      nav_glossary: "Sample Terms",
      hero_kicker: "Modern Standard Arabic Terminology",
      hero_title: "Precision English-to-Arabic terminology for serious study.",
      hero_subtitle:
        "Curated lexical entries with full tashkeel, contextual examples, and regional usage notes across six specialized disciplines.",
      search_placeholder: "Search in English or Arabic (e.g., offside or تسلل)...",
      search_clear: "Clear",
      categories_heading: "Explore by discipline",
      categories_sub: "Six specialized glossaries grounded in Modern Standard Arabic.",
      totd_kicker: "Term of the Day",
      totd_def_en: "English Definition",
      totd_def_ar: "Arabic Definition",
      totd_ex: "Contextual Usage",
      totd_notes: "Usage & Dialect Notes",
      totd_idioms: "Natural Idioms",
      sample_heading: "Featured terminology",
      sample_sub: "Starter entries across all six disciplines. Select any term to inspect full details.",
      recent_heading: "Recently viewed",
      recent_sub: "Terms you open are recorded locally for quick review.",
      recent_empty: "No recently viewed terms yet. Select any entry above to start studying.",
      recent_clear: "Clear history",
      footer_note: "Bilingual terminology studio for Arabic language and studies.",
      footer_designed_by: "Designed by:",
      footer_email: "Email:",
      footer_phone: "Phone / WhatsApp:",
      terms_suffix: "terms",
    },
    ar: {
      dir: "rtl",
      nav_home: "الرئيسية",
      nav_categories: "التخصصات",
      nav_totd: "مصطلح اليوم",
      nav_glossary: "نماذج المصطلحات",
      hero_kicker: "معجم المصطلحات العربية المعاصرة",
      hero_title: "مصطلحات دقيقة من الإنجليزية إلى العربية للدراسة المتخصصة.",
      hero_subtitle:
        "مداخل معجمية مشكولة بالكامل مع أمثلة سياقية وملاحظات استخدام في الفصحى واللهجات عبر ستة مجالات.",
      search_placeholder: "ابحث بالإنجليزية أو العربية (مثال: offside أو تسلل)...",
      search_clear: "مسح",
      categories_heading: "استكشف حسب التخصص",
      categories_sub: "ستة مسارد متخصصة مبنية على العربية الفصحى المعاصرة.",
      totd_kicker: "مصطلح اليوم",
      totd_def_en: "التعريف بالإنجليزية",
      totd_def_ar: "التعريف بالعربية",
      totd_ex: "مثال سياقي",
      totd_notes: "ملاحظات الاستخدام واللهجات",
      totd_idioms: "تعبيرات اصطلاحية",
      sample_heading: "مصطلحات مختارة",
      sample_sub: "نماذج أولية عبر التخصصات الستة. اختر أي مصطلح لعرض تفاصيله الكاملة.",
      recent_heading: "شوهدت مؤخرًا",
      recent_sub: "تُحفظ المصطلحات التي تتصفحها محليًا للمراجعة السريعة.",
      recent_empty: "لم تتصفح أي مصطلح بعد. اختر أحد المصطلحات أعلاه لبدء المراجعة.",
      recent_clear: "مسح السجل",
      footer_note: "منصة ثنائية اللغة للمصطلحات والدراسات العربية.",
      footer_designed_by: "تصميم:",
      footer_email: "البريد الإلكتروني:",
      footer_phone: "الهاتف / واتساب:",
      terms_suffix: "مصطلح",
    },
    fr: {
      dir: "ltr",
      nav_home: "Accueil",
      nav_categories: "Catégories",
      nav_totd: "Terme du jour",
      nav_glossary: "Exemples",
      hero_kicker: "Terminologie arabe moderne",
      hero_title: "Terminologie précise anglais-arabe pour l’étude approfondie.",
      hero_subtitle:
        "Entrées lexicales entièrement vocalisées avec exemples contextuels et notes d’usage dans six disciplines.",
      search_placeholder: "Rechercher en anglais ou en arabe (ex. offside ou تسلل)...",
      search_clear: "Effacer",
      categories_heading: "Explorer par discipline",
      categories_sub: "Six glossaires spécialisés fondés sur l’arabe standard moderne.",
      totd_kicker: "Terme du jour",
      totd_def_en: "Définition anglaise",
      totd_def_ar: "Définition arabe",
      totd_ex: "Exemple en contexte",
      totd_notes: "Notes d’usage et dialectes",
      totd_idioms: "Expressions idiomatiques",
      sample_heading: "Terminologie en vedette",
      sample_sub: "Entrées initiales couvrant les six disciplines. Sélectionnez un terme pour l’examiner.",
      recent_heading: "Consultés récemment",
      recent_sub: "Les termes consultés sont enregistrés localement pour révision rapide.",
      recent_empty: "Aucun terme consulté pour le moment. Sélectionnez une fiche ci-dessus.",
      recent_clear: "Effacer",
      footer_note: "Studio terminologique bilingue pour la langue et les études arabes.",
      footer_designed_by: "Conçu par :",
      footer_email: "E-mail :",
      footer_phone: "Téléphone / WhatsApp :",
      terms_suffix: "termes",
    },
    es: {
      dir: "ltr",
      nav_home: "Inicio",
      nav_categories: "Categorías",
      nav_totd: "Término del día",
      nav_glossary: "Muestras",
      hero_kicker: "Terminología árabe contemporánea",
      hero_title: "Terminología precisa inglés-árabe para el estudio riguroso.",
      hero_subtitle:
        "Entradas léxicas con vocalización completa, ejemplos en contexto y notas de uso en seis disciplinas.",
      search_placeholder: "Buscar en inglés o árabe (ej. offside o تسلل)...",
      search_clear: "Limpiar",
      categories_heading: "Explorar por disciplina",
      categories_sub: "Six glosarios especializados basados en el árabe estándar moderno.",
      totd_kicker: "Término del día",
      totd_def_en: "Definición en inglés",
      totd_def_ar: "Definición en árabe",
      totd_ex: "Uso en contexto",
      totd_notes: "Notas de uso y dialectos",
      totd_idioms: "Modismos naturales",
      sample_heading: "Terminología destacada",
      sample_sub: "Entradas iniciales de las seis disciplinas. Selecciona cualquier término para ver sus detalles.",
      recent_heading: "Vistos recientemente",
      recent_sub: "Los términos consultados se guardan localmente para repaso rápido.",
      recent_empty: "Aún no hay términos vistos. Selecciona cualquiera arriba para comenzar.",
      recent_clear: "Borrar historial",
      footer_note: "Estudio terminológico bilingüe para lengua y estudios árabes.",
      footer_designed_by: "Diseñado por:",
      footer_email: "Correo:",
      footer_phone: "Teléfono / WhatsApp:",
      terms_suffix: "términos",
    },
  };

  function normalizeArabic(text) {
    if (!text) return "";
    return text
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .toLowerCase()
      .trim();
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-pressed", String(isDark));
      const sunIcon = toggleBtn.querySelector("[data-icon='sun']");
      const moonIcon = toggleBtn.querySelector("[data-icon='moon']");
      if (sunIcon && moonIcon) {
        sunIcon.classList.toggle("hidden", !isDark);
        moonIcon.classList.toggle("hidden", isDark);
      }
    }
  }

  function applyLanguage(lang) {
    const dict = I18N[lang] || I18N.en;
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", dict.dir);
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) {
        el.setAttribute("placeholder", dict[key]);
      }
    });
    const langSelect = document.getElementById("lang-select");
    if (langSelect && langSelect.value !== lang) {
      langSelect.value = lang;
    }
  }

  function getRecentTerms() {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveRecentTerm(term) {
    const current = getRecentTerms().filter((item) => item.slug !== term.slug);
    const updated = [
      {
        slug: term.slug,
        english_term: term.english_term,
        arabic_term: term.arabic_term,
        transliteration: term.transliteration,
        category: term.category,
      },
      ...current,
    ].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    renderRecentTerms();
  }

  function renderRecentTerms() {
    const listEl = document.getElementById("recent-terms-list");
    const emptyEl = document.getElementById("recent-terms-empty");
    const clearBtn = document.getElementById("clear-recent-btn");
    if (!listEl || !emptyEl) return;

    const recent = getRecentTerms();
    listEl.innerHTML = "";

    if (recent.length === 0) {
      emptyEl.classList.remove("hidden");
      if (clearBtn) clearBtn.classList.add("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    if (clearBtn) clearBtn.classList.remove("hidden");

    recent.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "surface-card rounded-xl p-4 text-start transition-transform duration-150 hover:-translate-y-0.5 flex flex-col justify-between gap-2 w-full";
      btn.innerHTML = `
        <span class="text-xs font-medium text-[var(--text-muted)]">${escapeHtml(item.category)}</span>
        <span class="font-arabic text-xl font-semibold text-[var(--accent-teal)]" dir="rtl">${escapeHtml(item.arabic_term)}</span>
        <span class="text-sm font-semibold text-[var(--text-primary)]">${escapeHtml(item.english_term)}</span>
      `;
      btn.addEventListener("click", () => {
        const terms = window.__MAWRID_SAMPLE_TERMS__ || [];
        const match = terms.find((t) => t.slug === item.slug);
        if (match) openTermModal(match);
      });
      listEl.appendChild(btn);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function openTermModal(term) {
    const modal = document.getElementById("term-detail-modal");
    if (!modal || !term) return;

    saveRecentTerm(term);

    document.getElementById("modal-meta").textContent = `${term.category} · ${term.part_of_speech} · ${term.review_label}`;
    document.getElementById("modal-arabic").textContent = term.arabic_term;
    document.getElementById("modal-english").textContent = term.english_term;
    document.getElementById("modal-translit").textContent = term.transliteration;
    document.getElementById("modal-def-en").textContent = term.definition_en;
    document.getElementById("modal-def-ar").textContent = term.definition_ar;
    document.getElementById("modal-ex-en").textContent = term.example_en;
    document.getElementById("modal-ex-ar").textContent = term.example_ar;

    const notesWrap = document.getElementById("modal-notes-wrap");
    const notesEl = document.getElementById("modal-notes");
    if (term.usage_notes) {
      notesEl.textContent = term.usage_notes;
      notesWrap.classList.remove("hidden");
    } else {
      notesWrap.classList.add("hidden");
    }

    const idiomsWrap = document.getElementById("modal-idioms-wrap");
    const idiomsList = document.getElementById("modal-idioms");
    idiomsList.innerHTML = "";
    if (term.idioms && term.idioms.length > 0) {
      term.idioms.forEach((idiom) => {
        const li = document.createElement("li");
        li.className = "surface-subtle rounded-lg p-3";
        li.innerHTML = `
          <div class="font-arabic text-lg font-medium text-[var(--accent-teal)]" dir="rtl">${escapeHtml(idiom.ar)}</div>
          <div class="text-sm text-[var(--text-primary)] mt-1">${escapeHtml(idiom.en)}</div>
          ${idiom.transliteration ? `<div class="text-xs italic text-[var(--text-muted)] mt-0.5">${escapeHtml(idiom.transliteration)}</div>` : ""}
        `;
        idiomsList.appendChild(li);
      });
      idiomsWrap.classList.remove("hidden");
    } else {
      idiomsWrap.classList.add("hidden");
    }

    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
    document.getElementById("modal-close-btn")?.focus();
  }

  function closeTermModal() {
    const modal = document.getElementById("term-detail-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const savedTheme =
      localStorage.getItem(THEME_KEY) ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(savedTheme);

    const savedLang = localStorage.getItem(LANG_KEY) || "en";
    applyLanguage(savedLang);

    document.getElementById("theme-toggle")?.addEventListener("click", () => {
      const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });

    document.getElementById("lang-select")?.addEventListener("change", (e) => {
      const lang = e.target.value;
      localStorage.setItem(LANG_KEY, lang);
      applyLanguage(lang);
    });

    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");
    mobileMenuBtn?.addEventListener("click", () => {
      const expanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      mobileMenuBtn.setAttribute("aria-expanded", String(!expanded));
      mobileMenu?.classList.toggle("hidden", expanded);
    });

    // Home page live sample search & category filter
    const searchInput = document.getElementById("home-search-input");
    const clearSearchBtn = document.getElementById("home-search-clear");
    const termCards = Array.from(document.querySelectorAll("[data-term-card]"));
    const searchEmpty = document.getElementById("sample-search-empty");
    let activeCategory = "";

    function filterCards() {
      const rawQuery = (searchInput?.value || "").trim();
      const qLatin = rawQuery.toLowerCase();
      const qArabic = normalizeArabic(rawQuery);
      let visibleCount = 0;

      if (clearSearchBtn) {
        clearSearchBtn.classList.toggle("hidden", rawQuery.length === 0 && !activeCategory);
      }

      termCards.forEach((card) => {
        const cat = card.getAttribute("data-category") || "";
        const en = (card.getAttribute("data-en") || "").toLowerCase();
        const arNorm = normalizeArabic(card.getAttribute("data-ar") || "");
        const translit = (card.getAttribute("data-translit") || "").toLowerCase();

        const matchesCategory = !activeCategory || cat === activeCategory;
        const matchesQuery =
          !rawQuery ||
          en.includes(qLatin) ||
          translit.includes(qLatin) ||
          (qArabic && arNorm.includes(qArabic));

        const show = matchesCategory && matchesQuery;
        card.classList.toggle("hidden", !show);
        if (show) visibleCount += 1;
      });

      if (searchEmpty) {
        searchEmpty.classList.toggle("hidden", visibleCount > 0);
      }
    }

    searchInput?.addEventListener("input", filterCards);
    clearSearchBtn?.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      activeCategory = "";
      document.querySelectorAll("[data-category-filter]").forEach((el) => {
        el.setAttribute("aria-pressed", "false");
      });
      filterCards();
    });

    document.querySelectorAll("[data-category-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.getAttribute("data-category-filter") || "";
        activeCategory = activeCategory === chosen ? "" : chosen;
        document.querySelectorAll("[data-category-filter]").forEach((el) => {
          el.setAttribute("aria-pressed", String(el.getAttribute("data-category-filter") === activeCategory));
        });
        filterCards();
        document.getElementById("sample-glossary")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    document.querySelectorAll("[data-open-term]").forEach((el) => {
      el.addEventListener("click", () => {
        const slug = el.getAttribute("data-open-term");
        const terms = window.__MAWRID_SAMPLE_TERMS__ || [];
        const match = terms.find((t) => t.slug === slug);
        if (match) openTermModal(match);
      });
    });

    document.getElementById("modal-close-btn")?.addEventListener("click", closeTermModal);
    document.getElementById("term-detail-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "term-detail-modal") closeTermModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeTermModal();
    });

    document.getElementById("clear-recent-btn")?.addEventListener("click", () => {
      localStorage.removeItem(RECENT_KEY);
      renderRecentTerms();
    });

    renderRecentTerms();
  });
})();

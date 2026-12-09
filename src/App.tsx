import { useEffect, useMemo, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { AdminPage } from './components/AdminPage.tsx';
import { AiTutorPanel } from './components/AiTutorPanel.tsx';
import { ArabicReadingTutorView } from './components/ArabicReadingTutorView.tsx';
import { CategoryPage } from './components/CategoryPage.tsx';
import { Footer } from './components/Footer.tsx';
import { GlossaryPage } from './components/GlossaryPage.tsx';
import { Header } from './components/Header.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { PersonalGlossaryDrawer } from './components/PersonalGlossaryDrawer.tsx';
import { StudyListDrawer } from './components/StudyListDrawer.tsx';
import { TermDetailPage } from './components/TermDetailPage.tsx';
import { SPECIALIZED_DISCIPLINES, SPECIALIZED_SEED_TERMS } from './data/disciplinesData.ts';
import { STARTER_TERMS } from './data/glossaryData.ts';
import { UI_STRINGS } from './data/i18n.ts';
import { ALL_SOURCE_EXPANDED_TERMS } from './data/sourceVocabulary.ts';
import { usePersistentState } from './hooks/usePersistentState.ts';
import { useSpeechAudio } from './hooks/useSpeechAudio.ts';
import { fetchAllTerms, fetchCategories, generateTermWithAi } from './services/api.ts';
import {
  CategoryName,
  CategoryRecord,
  InterfaceLang,
  PersonalGlossaryEntry,
  SearchLanguageScope,
  TermEntry,
  TermScope,
} from './types/glossary.ts';
import { normalizeArabic, normalizeTransliteration } from './utils/arabic.ts';
import {
  AppRouteView,
  AttributeFilter,
  GlossaryQueryState,
  parseCurrentRoute,
  pushRoute,
} from './utils/router.ts';

const THEME_KEY = 'mawrid_theme';
const LANG_KEY = 'mawrid_lang';
const STUDY_LIST_KEY = 'mawrid_study_list_v1';
const RECENT_KEY = 'mawrid_recent_terms_v1';
const PERSONAL_GLOSSARY_KEY = 'mawrid_personal_glossary_v1';
const PAGE_SIZE = 12;

export default function App() {
  const initialRoute = useMemo(() => parseCurrentRoute(), []);

  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [storedLang, setStoredLang] = usePersistentState<string>(LANG_KEY, 'en');
  const lang: InterfaceLang = storedLang in UI_STRINGS ? (storedLang as InterfaceLang) : 'en';
  const t = UI_STRINGS[lang];

  const [dbTerms, setDbTerms] = useState<TermEntry[]>(() => [
    ...SPECIALIZED_SEED_TERMS,
    ...STARTER_TERMS,
    ...ALL_SOURCE_EXPANDED_TERMS,
  ]);
  const [categories, setCategories] = useState<CategoryRecord[]>(SPECIALIZED_DISCIPLINES);
  const [loadingDb, setLoadingDb] = useState(false);

  const [savedIds, setSavedIds] = usePersistentState<string[]>(STUDY_LIST_KEY, []);
  const [recentIds, setRecentIds] = usePersistentState<string[]>(RECENT_KEY, []);
  const [personalGlossary, setPersonalGlossary] = usePersistentState<PersonalGlossaryEntry[]>(
    PERSONAL_GLOSSARY_KEY,
    []
  );

  // Route & glossary query state
  const [currentView, setCurrentView] = useState<AppRouteView>(initialRoute.view);
  const [selectedTermId, setSelectedTermId] = useState<string | null>(initialRoute.termId);
  const [categorySlug, setCategorySlug] = useState<string | null>(initialRoute.categorySlug);
  const [query, setQuery] = useState(initialRoute.glossaryState.q || '');
  const [activeCategory, setActiveCategory] = useState<CategoryName | ''>(
    initialRoute.glossaryState.category || initialRoute.glossaryState.discipline || ''
  );
  const [activeSubcategory, setActiveSubcategory] = useState<string>(
    initialRoute.glossaryState.subcategory || ''
  );
  const [languageScope, setLanguageScope] = useState<SearchLanguageScope>(
    initialRoute.glossaryState.language || 'all'
  );
  const [termScope, setTermScope] = useState<TermScope | 'all'>(
    initialRoute.glossaryState.termScope || 'all'
  );
  const [attributeFilter, setAttributeFilter] = useState<AttributeFilter>(
    initialRoute.glossaryState.filter || 'all'
  );
  const [page, setPage] = useState<number>(initialRoute.glossaryState.page || 1);

  // Admin session token held strictly in React memory (never persisted in localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Drawers & transient feedback UI state
  const [personalGlossaryOpen, setPersonalGlossaryOpen] = useState(false);
  const [studyOpen, setStudyOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const { speakingId, audioWarning, speak, clearAudioWarning } = useSpeechAudio(t.noArabicVoice);

  function syncGlossaryUrl(nextState: GlossaryQueryState, replace = false) {
    pushRoute('glossary', { glossaryState: nextState, replace });
  }

  function navigateToView(
    view: AppRouteView,
    options?: { term?: TermEntry; categorySlug?: string; glossaryState?: GlossaryQueryState }
  ) {
    setCurrentView(view);
    if (view === 'term-detail' && options?.term) {
      setSelectedTermId(options.term.id);
      setCategorySlug(null);
      pushRoute('term-detail', { termId: options.term.slug || options.term.id });
    } else if (view === 'categories') {
      setSelectedTermId(null);
      setCategorySlug(null);
      pushRoute('categories');
    } else if (view === 'category' && options?.categorySlug) {
      setSelectedTermId(null);
      setCategorySlug(options.categorySlug);
      pushRoute('category', { categorySlug: options.categorySlug });
    } else if (view === 'glossary') {
      setSelectedTermId(null);
      setCategorySlug(null);
      const nextGs: GlossaryQueryState = options?.glossaryState ?? {
        q: query,
        category: activeCategory,
        subcategory: activeSubcategory,
        language: languageScope,
        termScope,
        filter: attributeFilter,
        page,
      };
      pushRoute('glossary', { glossaryState: nextGs });
    } else if (view === 'reading-tutor') {
      setSelectedTermId(null);
      setCategorySlug(null);
      pushRoute('reading-tutor');
    } else if (view === 'admin') {
      setSelectedTermId(null);
      setCategorySlug(null);
      pushRoute('admin');
    } else {
      setSelectedTermId(null);
      setCategorySlug(null);
      pushRoute('landing');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  useEffect(() => {
    const onUrlChange = () => {
      const parsed = parseCurrentRoute();
      setCurrentView(parsed.view);
      setSelectedTermId(parsed.termId);
      setCategorySlug(parsed.categorySlug);
      if (parsed.view === 'glossary') {
        setQuery(parsed.glossaryState.q || '');
        setActiveCategory(parsed.glossaryState.category || parsed.glossaryState.discipline || '');
        setActiveSubcategory(parsed.glossaryState.subcategory || '');
        setLanguageScope(parsed.glossaryState.language || 'all');
        setTermScope(parsed.glossaryState.termScope || 'all');
        setAttributeFilter(parsed.glossaryState.filter || 'all');
        setPage(parsed.glossaryState.page || 1);
      }
    };
    window.addEventListener('hashchange', onUrlChange);
    window.addEventListener('popstate', onUrlChange);
    return () => {
      window.removeEventListener('hashchange', onUrlChange);
      window.removeEventListener('popstate', onUrlChange);
    };
  }, []);

  async function loadDatabaseTerms() {
    setLoadingDb(true);
    try {
      const [termsRes, catsRes] = await Promise.all([
        fetchAllTerms(10000),
        fetchCategories(true).catch(() => ({ categories: [] as CategoryRecord[] })),
      ]);
      if (Array.isArray(termsRes.terms) && termsRes.terms.length > 0) {
        setDbTerms(termsRes.terms);
      }
      if (Array.isArray(catsRes.categories) && catsRes.categories.length > 0) {
        setCategories(catsRes.categories);
      }
    } catch {
      // Keep starter dataset if backend unavailable
    } finally {
      setLoadingDb(false);
    }
  }

  useEffect(() => {
    void loadDatabaseTerms();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', t.dir);
  }, [lang, t.dir]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStudyOpen(false);
        setTutorOpen(false);
        setPersonalGlossaryOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const allTerms = dbTerms;

  const selectedTerm = useMemo(
    () =>
      selectedTermId
        ? allTerms.find((item) => item.id === selectedTermId || item.slug === selectedTermId) || null
        : null,
    [allTerms, selectedTermId]
  );

  const termOfDay = useMemo(
    () => allTerms.find((item) => item.is_term_of_day) ?? allTerms[0],
    [allTerms]
  );

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qTr = normalizeTransliteration(query);
    const qAr = normalizeArabic(query);

    return allTerms.filter((item) => {
      if (activeCategory && item.discipline !== activeCategory && item.category !== activeCategory) {
        return false;
      }
      if (activeSubcategory && item.subcategory !== activeSubcategory) return false;
      if (termScope !== 'all' && (item.term_scope || 'general') !== termScope) return false;

      if (languageScope === 'egyptian' && !item.egyptian_arabic) return false;
      if (languageScope === 'fr' && !item.multilingual_equivalents?.fr) return false;
      if (languageScope === 'es' && !item.multilingual_equivalents?.es) return false;

      if (attributeFilter === 'egyptian' && !item.egyptian_arabic) return false;
      if (attributeFilter === 'plural' && !item.plural) return false;
      if (attributeFilter === 'verb' && !item.verb_form) return false;
      if (attributeFilter === 'needs_review' && item.review_status === 'approved') return false;

      if (!q) return true;
      const trNorm = normalizeTransliteration(item.transliteration);
      const egTrNorm = normalizeTransliteration(item.egyptian_transliteration || '');
      const frMatch = Boolean(item.multilingual_equivalents?.fr?.toLowerCase().includes(q));
      const esMatch = Boolean(item.multilingual_equivalents?.es?.toLowerCase().includes(q));

      if (languageScope === 'fr') return frMatch;
      if (languageScope === 'es') return esMatch;
      if (languageScope === 'egyptian') {
        return (
          Boolean(item.egyptian_arabic && item.egyptian_arabic.includes(q)) ||
          (qAr.length > 0 && Boolean(item.egyptian_arabic && normalizeArabic(item.egyptian_arabic).includes(qAr))) ||
          Boolean(item.egyptian_transliteration && item.egyptian_transliteration.toLowerCase().includes(q)) ||
          (qTr.length > 0 && egTrNorm.includes(qTr))
        );
      }

      return (
        item.english_term.toLowerCase().includes(q) ||
        (item.english_meanings || []).some((m) => m.toLowerCase().includes(q)) ||
        frMatch ||
        esMatch ||
        item.transliteration.toLowerCase().includes(q) ||
        (qTr.length > 0 && (trNorm.includes(qTr) || egTrNorm.includes(qTr))) ||
        (item.egyptian_transliteration &&
          item.egyptian_transliteration.toLowerCase().includes(q)) ||
        item.definition_en.toLowerCase().includes(q) ||
        (item.subcategory && item.subcategory.toLowerCase().includes(q)) ||
        (item.egyptian_arabic && item.egyptian_arabic.includes(q)) ||
        (qAr.length > 0 &&
          (normalizeArabic(item.arabic_term).includes(qAr) ||
            (item.plural && normalizeArabic(item.plural).includes(qAr)) ||
            normalizeArabic(item.definition_ar).includes(qAr) ||
            (item.egyptian_arabic && normalizeArabic(item.egyptian_arabic).includes(qAr))))
      );
    });
  }, [allTerms, query, activeCategory, activeSubcategory, languageScope, termScope, attributeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTerms.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedTerms = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredTerms.slice(start, start + PAGE_SIZE);
  }, [filteredTerms, currentPage]);

  const savedTerms = useMemo(
    () =>
      savedIds
        .map((id) => allTerms.find((item) => item.id === id))
        .filter((item): item is TermEntry => Boolean(item)),
    [savedIds, allTerms]
  );

  const recentTerms = useMemo(
    () =>
      recentIds
        .map((id) => allTerms.find((item) => item.id === id))
        .filter((item): item is TermEntry => Boolean(item)),
    [recentIds, allTerms]
  );

  function handleInspectTerm(term: TermEntry) {
    clearAudioWarning();
    setRecentIds((prev) => [term.id, ...prev.filter((id) => id !== term.id)].slice(0, 6));
    navigateToView('term-detail', { term });
  }

  function handleSelectCategorySlug(slug: string) {
    setGenerateError(null);
    navigateToView('category', { categorySlug: slug });
  }

  function handleOpenDiscipline(disciplineName: string) {
    const matched = categories.find(
      (c) =>
        c.name_en.toLowerCase() === disciplineName.toLowerCase() ||
        c.slug.toLowerCase() === disciplineName.toLowerCase()
    );
    if (matched) {
      handleSelectCategorySlug(matched.slug);
      return;
    }
    setActiveCategory(disciplineName as CategoryName);
    setActiveSubcategory('');
    setPage(1);
    navigateToView('glossary', {
      glossaryState: {
        q: '',
        category: disciplineName as CategoryName,
        subcategory: '',
        language: languageScope,
        termScope,
        filter: attributeFilter,
        page: 1,
      },
    });
  }

  function handleSubmitSearch(searchQuery: string) {
    setQuery(searchQuery);
    setPage(1);
    setGenerateError(null);
    navigateToView('glossary', {
      glossaryState: {
        q: searchQuery,
        category: activeCategory,
        subcategory: activeSubcategory,
        language: languageScope,
        termScope,
        filter: attributeFilter,
        page: 1,
      },
    });
  }

  function handleBackFromDetail() {
    if (query.trim() || activeCategory || activeSubcategory || attributeFilter !== 'all') {
      navigateToView('glossary');
    } else {
      navigateToView('landing');
    }
  }

  function handleToggleSave(term: TermEntry) {
    setSavedIds((prev) => {
      const exists = prev.includes(term.id);
      if (exists) {
        setToast(t.toastRemoved);
        return prev.filter((id) => id !== term.id);
      }
      setToast(t.toastSaved);
      return [term.id, ...prev];
    });
  }

  function handleSaveToPersonalGlossary(
    entry: Omit<PersonalGlossaryEntry, 'id' | 'created_at'>
  ) {
    const newEntry: PersonalGlossaryEntry = {
      ...entry,
      id: `pg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      created_at: new Date().toISOString(),
    };
    setPersonalGlossary((prev) => [newEntry, ...prev]);
    setToast(t.savedToPersonalGlossary || 'Saved to Personal Arabic Glossary');
  }

  function handleRemoveFromPersonalGlossary(id: string) {
    setPersonalGlossary((prev) => prev.filter((item) => item.id !== id));
    setToast(t.toastRemoved);
  }

  function handleUpdatePersonalGlossaryNotes(id: string, notes: string) {
    setPersonalGlossary((prev) =>
      prev.map((item) => (item.id === id ? { ...item, personal_notes: notes } : item))
    );
  }

  async function handleGenerateTerm(searchQuery: string) {
    const cleaned = searchQuery.trim();
    if (!cleaned || generating) return;

    const existing = allTerms.find(
      (item) =>
        item.english_term.toLowerCase() === cleaned.toLowerCase() ||
        normalizeArabic(item.arabic_term) === normalizeArabic(cleaned)
    );
    if (existing) {
      handleInspectTerm(existing);
      return;
    }

    setGenerating(true);
    setGenerateError(null);
    try {
      const data = await generateTermWithAi(cleaned, activeCategory || undefined);
      setDbTerms((prev) => [data.term, ...prev]);
      setToast(t.toastGenerated);
      handleInspectTerm(data.term);
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'Unable to generate term right now.'
      );
    } finally {
      setGenerating(false);
    }
  }

  // Hidden Admin Dashboard Route (/admin)
  if (currentView === 'admin') {
    return (
      <AdminPage
        t={t}
        adminToken={adminToken}
        onAuthTokenChange={setAdminToken}
        onBackToPublic={() => navigateToView('landing')}
        onDataChanged={() => void loadDatabaseTerms()}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFE] dark:bg-[#0D1622] text-[#263445] dark:text-[#F1F5F9]">
      <Header
        t={t}
        lang={lang}
        dark={dark}
        currentView={currentView}
        personalGlossaryCount={personalGlossary.length}
        studyCount={savedIds.length}
        mobileMenuOpen={mobileMenuOpen}
        onSetLang={(nextLang) => setStoredLang(nextLang)}
        onToggleDark={() => setDark((d) => !d)}
        onToggleMobileMenu={() => setMobileMenuOpen((o) => !o)}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
        onNavigateHome={() => navigateToView('landing')}
        onNavigateGlossary={() => navigateToView('glossary')}
        onNavigateCategories={() => navigateToView('categories')}
        onNavigateReadingTutor={() => navigateToView('reading-tutor')}
        onOpenPersonalGlossary={() => setPersonalGlossaryOpen(true)}
        onOpenStudyList={() => setStudyOpen(true)}
        onOpenAiTutor={() => setTutorOpen(true)}
      />

      <main id="top" className="flex-1">
        {currentView === 'reading-tutor' ? (
          <ArabicReadingTutorView
            onBackToGlossaries={() => navigateToView('glossary')}
            onOpenPersonalGlossary={() => setPersonalGlossaryOpen(true)}
            personalGlossaryCount={personalGlossary.length}
            onSaveToPersonalGlossary={handleSaveToPersonalGlossary}
          />
        ) : currentView === 'categories' || currentView === 'category' ? (
          <CategoryPage
            t={t}
            lang={lang}
            categorySlug={currentView === 'category' ? categorySlug : null}
            categories={categories}
            savedIds={savedIds}
            speakingId={speakingId}
            onSelectCategorySlug={handleSelectCategorySlug}
            onBackHome={() => navigateToView('landing')}
            onNavigateCategories={() => navigateToView('categories')}
            onToggleSave={handleToggleSave}
            onSpeak={speak}
            onInspectTerm={handleInspectTerm}
          />
        ) : currentView === 'term-detail' && selectedTermId ? (
          <TermDetailPage
            termId={selectedTermId}
            initialTerm={selectedTerm}
            allTerms={allTerms}
            t={t}
            isSaved={selectedTerm ? savedIds.includes(selectedTerm.id) : savedIds.includes(selectedTermId)}
            speakingId={speakingId}
            audioWarning={audioWarning}
            hasActiveSearch={Boolean(
              query.trim() || activeCategory || activeSubcategory || attributeFilter !== 'all'
            )}
            onBack={handleBackFromDetail}
            onOpenDiscipline={handleOpenDiscipline}
            onSelectRelated={handleInspectTerm}
            onToggleSave={handleToggleSave}
            onSpeak={speak}
          />
        ) : currentView === 'glossary' ? (
          <GlossaryPage
            t={t}
            allTerms={allTerms}
            categories={categories}
            filteredTerms={filteredTerms}
            paginatedTerms={paginatedTerms}
            query={query}
            activeCategory={activeCategory}
            activeSubcategory={activeSubcategory}
            languageScope={languageScope}
            termScope={termScope}
            attributeFilter={attributeFilter}
            currentPage={currentPage}
            totalPages={totalPages}
            savedIds={savedIds}
            speakingId={speakingId}
            generating={generating}
            generateError={generateError}
            loadingDb={loadingDb}
            onBackHome={() => navigateToView('landing')}
            onQueryChange={(nextQ) => {
              setQuery(nextQ);
              syncGlossaryUrl(
                {
                  q: nextQ,
                  category: activeCategory,
                  subcategory: activeSubcategory,
                  language: languageScope,
                  termScope,
                  filter: attributeFilter,
                  page: 1,
                },
                true
              );
            }}
            onSelectCategory={(cat) => {
              const nextCat = activeCategory === cat ? '' : cat;
              setActiveCategory(nextCat);
              setActiveSubcategory('');
              setPage(1);
              syncGlossaryUrl({
                q: query,
                category: nextCat,
                subcategory: '',
                language: languageScope,
                termScope,
                filter: attributeFilter,
                page: 1,
              });
            }}
            onSelectSubcategory={(sub) => {
              setActiveSubcategory(sub);
              setPage(1);
              syncGlossaryUrl({
                q: query,
                category: activeCategory,
                subcategory: sub,
                language: languageScope,
                termScope,
                filter: attributeFilter,
                page: 1,
              });
            }}
            onSetLanguageScope={(nextLangScope) => {
              setLanguageScope(nextLangScope);
              setPage(1);
              syncGlossaryUrl({
                q: query,
                category: activeCategory,
                subcategory: activeSubcategory,
                language: nextLangScope,
                termScope,
                filter: attributeFilter,
                page: 1,
              });
            }}
            onSetTermScope={(nextScope) => {
              setTermScope(nextScope);
              setPage(1);
              syncGlossaryUrl({
                q: query,
                category: activeCategory,
                subcategory: activeSubcategory,
                language: languageScope,
                termScope: nextScope,
                filter: attributeFilter,
                page: 1,
              });
            }}
            onSetAttributeFilter={(f) => {
              setAttributeFilter(f);
              setPage(1);
              syncGlossaryUrl({
                q: query,
                category: activeCategory,
                subcategory: activeSubcategory,
                language: languageScope,
                termScope,
                filter: f,
                page: 1,
              });
            }}
            onSetPage={(nextP) => {
              setPage(nextP);
              syncGlossaryUrl({
                q: query,
                category: activeCategory,
                subcategory: activeSubcategory,
                language: languageScope,
                termScope,
                filter: attributeFilter,
                page: nextP,
              });
            }}
            onToggleSave={handleToggleSave}
            onSpeak={speak}
            onInspectTerm={handleInspectTerm}
            onGenerateTerm={(q) => void handleGenerateTerm(q)}
          />
        ) : (
          <LandingPage
            t={t}
            lang={lang}
            query={query}
            allTerms={allTerms}
            categories={categories}
            termOfDay={termOfDay}
            recentTerms={recentTerms}
            savedIds={savedIds}
            speakingId={speakingId}
            audioWarning={audioWarning}
            generating={generating}
            onQueryChange={(nextQ) => setQuery(nextQ)}
            onSelectTerm={handleInspectTerm}
            onSubmitSearch={handleSubmitSearch}
            onSelectCategorySlug={handleSelectCategorySlug}
            onNavigateCategories={() => navigateToView('categories')}
            onBrowseAll={() => navigateToView('glossary')}
            onOpenReadingTutor={() => navigateToView('reading-tutor')}
            onGenerateWithAi={(q) => void handleGenerateTerm(q)}
            onToggleSave={handleToggleSave}
            onSpeak={speak}
            onClearRecent={() => setRecentIds([])}
          />
        )}
      </main>

      <Footer
        t={t}
        personalGlossaryCount={personalGlossary.length}
        onNavigateHome={() => navigateToView('landing')}
        onNavigateGlossary={() => navigateToView('glossary')}
        onNavigateCategories={() => navigateToView('categories')}
        onNavigateReadingTutor={() => navigateToView('reading-tutor')}
        onOpenPersonalGlossary={() => setPersonalGlossaryOpen(true)}
        onOpenStudyList={() => setStudyOpen(true)}
        onOpenAiTutor={() => setTutorOpen(true)}
      />

      {/* Floating AI Tutor Trigger */}
      <button
        type="button"
        onClick={() => setTutorOpen(true)}
        aria-label={t.tutorTitle}
        className="fixed bottom-5 end-5 z-40 h-12 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white shadow-lg inline-flex items-center gap-2 text-sm font-semibold transition-transform hover:-translate-y-0.5 whitespace-nowrap"
      >
        <MessageSquare className="w-4 h-4" />
        <span>{t.navTutor}</span>
      </button>

      {/* Drawers & Panels */}
      <StudyListDrawer
        open={studyOpen}
        t={t}
        savedTerms={savedTerms}
        speakingId={speakingId}
        onClose={() => setStudyOpen(false)}
        onRemove={handleToggleSave}
        onSpeak={speak}
        onInspect={(term) => {
          setStudyOpen(false);
          handleInspectTerm(term);
        }}
      />

      <PersonalGlossaryDrawer
        open={personalGlossaryOpen}
        entries={personalGlossary}
        onClose={() => setPersonalGlossaryOpen(false)}
        onRemove={handleRemoveFromPersonalGlossary}
        onUpdateNotes={handleUpdatePersonalGlossaryNotes}
      />

      <AiTutorPanel
        open={tutorOpen}
        t={t}
        lang={lang}
        allTerms={allTerms}
        onClose={() => setTutorOpen(false)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 end-5 z-50 px-4 py-2.5 rounded-lg bg-[#123B5D] dark:bg-[#F1F5F9] text-white dark:text-[#0D1622] text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

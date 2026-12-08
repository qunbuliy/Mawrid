import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookMarked,
  BookOpen,
  Briefcase,
  Car,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Filter,
  Loader2,
  Menu,
  MessageSquare,
  Moon,
  Scale,
  Search,
  Shield,
  Shirt,
  Sparkles,
  Square,
  Sun,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import { AdminPage } from './components/AdminPage.tsx';
import { AiTutorPanel } from './components/AiTutorPanel.tsx';
import { ArabicReadingTutorView } from './components/ArabicReadingTutorView.tsx';
import { PersonalGlossaryDrawer } from './components/PersonalGlossaryDrawer.tsx';
import { StudyListDrawer } from './components/StudyListDrawer.tsx';
import { TermCard } from './components/TermCard.tsx';
import { TermDetailPage } from './components/TermDetailPage.tsx';
import { CATEGORY_LIST, STARTER_TERMS } from './data/glossaryData.ts';
import { ALL_SOURCE_EXPANDED_TERMS } from './data/sourceVocabulary.ts';
import { UI_STRINGS } from './data/i18n.ts';
import {
  CategoryName,
  InterfaceLang,
  PersonalGlossaryEntry,
  TermEntry,
} from './types/glossary.ts';
import { normalizeArabic } from './utils/arabic.ts';
import { speakArabic, stopArabicSpeech } from './utils/speech.ts';

const THEME_KEY = 'mawrid_theme';
const LANG_KEY = 'mawrid_lang';
const STUDY_LIST_KEY = 'mawrid_study_list_v1';
const RECENT_KEY = 'mawrid_recent_terms_v1';
const PERSONAL_GLOSSARY_KEY = 'mawrid_personal_glossary_v1';
const PAGE_SIZE = 12;

type AppRouteView = 'glossaries' | 'reading-tutor' | 'term-detail' | 'admin';

const CATEGORY_ICONS: Record<CategoryName, typeof Trophy> = {
  'City and Transportation': Car,
  'Basic Verbs': Zap,
  Clothing: Shirt,
  'Crime and Punishment': Scale,
  Religion: BookOpen,
  'Sports and Hobbies': Trophy,
  Technology: Cpu,
  War: Shield,
  'Work and Money': Briefcase,
};

function loadStoredList<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function parseInitialRoute(): { view: AppRouteView; termId: string | null } {
  if (typeof window === 'undefined') return { view: 'glossaries', termId: null };
  const hash = window.location.hash.replace(/^#/, '');
  const pathname = window.location.pathname;

  if (hash === '/admin' || pathname === '/admin') {
    return { view: 'admin', termId: null };
  }
  if (hash === '/reading-tutor' || pathname === '/reading-tutor') {
    return { view: 'reading-tutor', termId: null };
  }
  const termMatch = hash.match(/^\/term\/(.+)$/) || pathname.match(/^\/term\/(.+)$/);
  if (termMatch && termMatch[1]) {
    return { view: 'term-detail', termId: decodeURIComponent(termMatch[1]) };
  }
  return { view: 'glossaries', termId: null };
}

function highlightMatch(text: string, query: string) {
  const q = query.trim();
  if (!q || !text) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);
  return (
    <Fragment>
      {before}
      <mark className="bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#1769AA] dark:text-[#38BDF8] font-semibold rounded-xs px-0.5">
        {match}
      </mark>
      {after}
    </Fragment>
  );
}

export default function App() {
  const initialRoute = useMemo(() => parseInitialRoute(), []);

  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [lang, setLang] = useState<InterfaceLang>(() => {
    const saved = loadStoredList<string>(LANG_KEY, 'en') as InterfaceLang;
    return saved in UI_STRINGS ? saved : 'en';
  });

  const [dbTerms, setDbTerms] = useState<TermEntry[]>(() => [
    ...STARTER_TERMS,
    ...ALL_SOURCE_EXPANDED_TERMS,
  ]);
  const [loadingDb, setLoadingDb] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadStoredList<string[]>(STUDY_LIST_KEY, [])
  );

  const [recentIds, setRecentIds] = useState<string[]>(() =>
    loadStoredList<string[]>(RECENT_KEY, [])
  );

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryName | ''>('');
  const [activeSubcategory, setActiveSubcategory] = useState<string>('');
  const [attributeFilter, setAttributeFilter] = useState<
    'all' | 'egyptian' | 'plural' | 'verb' | 'needs_review'
  >('all');
  const [page, setPage] = useState(1);

  const [currentView, setCurrentView] = useState<AppRouteView>(initialRoute.view);
  const [selectedTermId, setSelectedTermId] = useState<string | null>(initialRoute.termId);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Search dropdown state
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const [personalGlossary, setPersonalGlossary] = useState<PersonalGlossaryEntry[]>(() =>
    loadStoredList<PersonalGlossaryEntry[]>(PERSONAL_GLOSSARY_KEY, [])
  );
  const [personalGlossaryOpen, setPersonalGlossaryOpen] = useState(false);
  const [studyOpen, setStudyOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioWarning, setAudioWarning] = useState<string | null>(null);

  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const t = UI_STRINGS[lang];

  function navigateToView(view: AppRouteView, term?: TermEntry) {
    setCurrentView(view);
    if (view === 'term-detail' && term) {
      setSelectedTermId(term.id);
      window.location.hash = `#/term/${encodeURIComponent(term.id)}`;
    } else if (view === 'reading-tutor') {
      setSelectedTermId(null);
      window.location.hash = '#/reading-tutor';
    } else if (view === 'admin') {
      setSelectedTermId(null);
      window.location.hash = '#/admin';
    } else {
      setSelectedTermId(null);
      if (window.location.hash) {
        window.history.pushState(null, '', '/');
      } else if (window.location.pathname !== '/') {
        window.history.pushState(null, '', '/');
      }
    }
  }

  useEffect(() => {
    const syncFromUrl = () => {
      const parsed = parseInitialRoute();
      setCurrentView(parsed.view);
      setSelectedTermId(parsed.termId);
    };
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  async function loadDatabaseTerms() {
    setLoadingDb(true);
    try {
      const res = await fetch('/api/terms?limit=10000');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.terms) && data.terms.length > 0) {
          setDbTerms(data.terms);
        }
      }
    } catch {
      // Keep starter terms if offline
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
    try {
      localStorage.setItem(LANG_KEY, JSON.stringify(lang));
    } catch {
      // ignore
    }
  }, [lang, t.dir]);

  useEffect(() => {
    try {
      localStorage.setItem(STUDY_LIST_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentIds));
    } catch {
      // ignore
    }
  }, [recentIds]);

  useEffect(() => {
    try {
      localStorage.setItem(PERSONAL_GLOSSARY_KEY, JSON.stringify(personalGlossary));
    } catch {
      // ignore
    }
  }, [personalGlossary]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
        setActiveSuggestionIdx(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setActiveSuggestionIdx(-1);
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
    () => (selectedTermId ? allTerms.find((item) => item.id === selectedTermId) || null : null),
    [allTerms, selectedTermId]
  );

  const termOfDay = useMemo(
    () => allTerms.find((item) => item.is_term_of_day) ?? allTerms[0],
    [allTerms]
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const term of allTerms) {
      map[term.category] = (map[term.category] || 0) + 1;
    }
    return map;
  }, [allTerms]);

  const currentCatMeta = useMemo(
    () => CATEGORY_LIST.find((c) => c.name === activeCategory),
    [activeCategory]
  );

  // Instant search suggestions for floating dropdown
  const searchSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qAr = normalizeArabic(query);
    if (!q && !qAr) return [];

    const scored: Array<{ term: TermEntry; score: number }> = [];

    for (const item of allTerms) {
      const enLower = item.english_term.toLowerCase();
      const trLower = item.transliteration.toLowerCase();
      const egTrLower = (item.egyptian_transliteration || '').toLowerCase();
      const arNorm = normalizeArabic(item.arabic_term);
      const egNorm = item.egyptian_arabic ? normalizeArabic(item.egyptian_arabic) : '';
      const plNorm = item.plural ? normalizeArabic(item.plural) : '';
      const meaningsMatch = (item.english_meanings || []).some((m) =>
        m.toLowerCase().includes(q)
      );

      let score = 0;
      if (enLower === q || (qAr && arNorm === qAr)) score = 100;
      else if (enLower.startsWith(q) || trLower.startsWith(q) || (qAr && arNorm.startsWith(qAr)))
        score = 80;
      else if (
        enLower.includes(q) ||
        trLower.includes(q) ||
        egTrLower.includes(q) ||
        meaningsMatch
      )
        score = 60;
      else if (
        (item.egyptian_arabic && item.egyptian_arabic.includes(query.trim())) ||
        (qAr && (arNorm.includes(qAr) || egNorm.includes(qAr) || plNorm.includes(qAr)))
      )
        score = 50;

      if (score > 0) {
        scored.push({ term: item, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 10).map((s) => s.term);
  }, [allTerms, query]);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qAr = normalizeArabic(query);

    return allTerms.filter((item) => {
      if (activeCategory && item.category !== activeCategory) return false;
      if (activeSubcategory && item.subcategory !== activeSubcategory) return false;

      if (attributeFilter === 'egyptian' && !item.egyptian_arabic) return false;
      if (attributeFilter === 'plural' && !item.plural) return false;
      if (attributeFilter === 'verb' && !item.verb_form) return false;
      if (attributeFilter === 'needs_review' && item.review_status === 'approved') return false;

      if (!q) return true;
      return (
        item.english_term.toLowerCase().includes(q) ||
        (item.english_meanings || []).some((m) => m.toLowerCase().includes(q)) ||
        item.transliteration.toLowerCase().includes(q) ||
        (item.egyptian_transliteration && item.egyptian_transliteration.toLowerCase().includes(q)) ||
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
  }, [allTerms, query, activeCategory, activeSubcategory, attributeFilter]);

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

  function handleSelectCategory(cat: CategoryName | '') {
    setActiveCategory((prev) => (prev === cat ? '' : cat));
    setActiveSubcategory('');
    setPage(1);
    setGenerateError(null);
  }

  function handleInspectTerm(term: TermEntry) {
    setSearchOpen(false);
    setActiveSuggestionIdx(-1);
    setAudioWarning(null);
    setRecentIds((prev) => [term.id, ...prev.filter((id) => id !== term.id)].slice(0, 6));
    navigateToView('term-detail', term);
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

  function handleSpeak(text: string, id: string) {
    if (speakingId === id) {
      stopArabicSpeech();
      setSpeakingId(null);
      return;
    }
    setAudioWarning(null);
    const result = speakArabic(text, {
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId(null),
      onError: () => {
        setSpeakingId(null);
        setAudioWarning(t.noArabicVoice);
      },
    });
    if (!result.started) {
      setSpeakingId(null);
      setAudioWarning(t.noArabicVoice);
    }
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
    setSearchOpen(false);

    try {
      const res = await fetch('/api/generate-term', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: cleaned,
          category: activeCategory || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate term.');
      }

      const newTerm = data.term as TermEntry;
      setDbTerms((prev) => [newTerm, ...prev]);
      setToast(t.toastGenerated);
      handleInspectTerm(newTerm);
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'Unable to generate term right now.'
      );
    } finally {
      setGenerating(false);
    }
  }

  // Hidden Dedicated Admin Page Route
  if (currentView === 'admin') {
    return (
      <AdminPage
        t={t}
        adminToken={adminToken}
        onAuthTokenChange={setAdminToken}
        onBackToPublic={() => navigateToView('glossaries')}
        onDataChanged={() => void loadDatabaseTerms()}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFE] dark:bg-[#0D1622] text-[#263445] dark:text-[#F1F5F9]">
      {/* Sticky Public Header (No Admin Link) */}
      <header className="sticky top-0 z-40 border-b border-[#D6E4F0] dark:border-[#233852] bg-white/95 dark:bg-[#132030]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => navigateToView('glossaries')}
            className="flex items-baseline gap-2.5 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity text-start"
          >
            <span className="text-xl font-bold tracking-tight text-[#123B5D] dark:text-white">
              Mawrid
            </span>
            <span
              className="font-arabic text-lg font-semibold text-[#1769AA] dark:text-[#38BDF8]"
              dir="rtl"
            >
              مَوْرِد
            </span>
          </button>

          {/* Primary Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#435568] dark:text-[#CBD5E1]"
          >
            <button
              type="button"
              onClick={() => navigateToView('glossaries')}
              className={`hover:text-[#123B5D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
                currentView === 'glossaries' || currentView === 'term-detail'
                  ? 'text-[#1769AA] dark:text-[#38BDF8] font-semibold border-b-2 border-[#1769AA] dark:border-[#38BDF8]'
                  : ''
              }`}
            >
              {t.navBrowse}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('reading-tutor')}
              className={`hover:text-[#123B5D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 pb-0.5 ${
                currentView === 'reading-tutor'
                  ? 'text-[#1769AA] dark:text-[#38BDF8] font-semibold border-b-2 border-[#1769AA] dark:border-[#38BDF8]'
                  : ''
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
              <span>{t.navReader}</span>
            </button>
            <button
              type="button"
              onClick={() => setPersonalGlossaryOpen(true)}
              className="hover:text-[#123B5D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <BookMarked className="w-3.5 h-3.5 text-[#1769AA] dark:text-[#38BDF8]" />
              <span>{t.navPersonalGlossary}</span>
              <span className="tabular-nums text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8]">
                ({personalGlossary.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setStudyOpen(true)}
              className="hover:text-[#123B5D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <span>{t.navStudyList}</span>
              <span className="tabular-nums text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                ({savedIds.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              className="hover:text-[#123B5D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navTutor}
            </button>
          </nav>

          {/* Language & Theme Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="lang-select" className="sr-only">
              Interface language
            </label>
            <select
              id="lang-select"
              aria-label="Interface language"
              value={lang}
              onChange={(e) => setLang(e.target.value as InterfaceLang)}
              className="h-10 px-2.5 text-sm font-medium rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="ar">العربية</option>
              <option value="fr">FR</option>
              <option value="es">ES</option>
            </select>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle dark mode"
              aria-pressed={dark}
              className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] hover:border-[#1769AA] transition-colors"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer (No Admin Link) */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile"
            className="md:hidden border-t border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] px-4 py-3 space-y-1"
          >
            <button
              type="button"
              onClick={() => {
                navigateToView('glossaries');
                setMobileMenuOpen(false);
              }}
              className="w-full text-start block px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]"
            >
              {t.navBrowse}
            </button>
            <button
              type="button"
              onClick={() => {
                navigateToView('reading-tutor');
                setMobileMenuOpen(false);
              }}
              className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40] inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
              <span>{t.navReader}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setPersonalGlossaryOpen(true);
              }}
              className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40] inline-flex items-center gap-2"
            >
              <BookMarked className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
              <span>
                {t.navPersonalGlossary} ({personalGlossary.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setStudyOpen(true);
              }}
              className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]"
            >
              {t.navStudyList} ({savedIds.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setTutorOpen(true);
              }}
              className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]"
            >
              {t.navTutor}
            </button>
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {currentView === 'reading-tutor' ? (
          <ArabicReadingTutorView
            onBackToGlossaries={() => navigateToView('glossaries')}
            onOpenPersonalGlossary={() => setPersonalGlossaryOpen(true)}
            personalGlossaryCount={personalGlossary.length}
            onSaveToPersonalGlossary={handleSaveToPersonalGlossary}
          />
        ) : currentView === 'term-detail' && selectedTerm ? (
          <TermDetailPage
            term={selectedTerm}
            allTerms={allTerms}
            t={t}
            isSaved={savedIds.includes(selectedTerm.id)}
            speakingId={speakingId}
            audioWarning={audioWarning}
            hasActiveSearch={Boolean(query.trim() || activeCategory || activeSubcategory)}
            onBack={() => navigateToView('glossaries')}
            onSelectRelated={handleInspectTerm}
            onToggleSave={handleToggleSave}
            onSpeak={handleSpeak}
          />
        ) : (
          <>
            {/* Reading Tutor Banner */}
            <div className="bg-[#EAF4FF] dark:bg-[#1A2B40] border-b border-[#D6E4F0] dark:border-[#233852]">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-[#123B5D] dark:text-[#CBD5E1] font-medium">
                  <Sparkles className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8] shrink-0" />
                  <span>
                    <strong>AI Arabic Reading Tutor:</strong> Upload Arabic PDFs, DOCX, or book pages and get clear English breakdowns & pronunciation coaching.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigateToView('reading-tutor')}
                  className="shrink-0 h-9 px-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Launch Reading Tutor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Hero Section */}
            <section className="border-b border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
                <div className="max-w-3xl space-y-5">
                  <p className="text-sm font-semibold text-[#1769AA] dark:text-[#38BDF8]">
                    {t.heroKicker}
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#123B5D] dark:text-white text-balance leading-[1.15]">
                    {t.heroTitle}
                  </h1>
                  <p className="text-base sm:text-lg text-[#435568] dark:text-[#CBD5E1] leading-relaxed max-w-2xl">
                    {t.heroSubtitle}
                  </p>

                  {/* Search Bar with Floating Instant Suggestions Dropdown */}
                  <div className="pt-2 space-y-3">
                    <div ref={searchContainerRef} className="relative">
                      <div className="relative flex items-center">
                        <Search className="pointer-events-none absolute start-4 w-5 h-5 text-[#1769AA] dark:text-[#38BDF8]" />
                        <input
                          type="search"
                          role="combobox"
                          aria-expanded={searchOpen && query.trim().length > 0}
                          aria-autocomplete="list"
                          value={query}
                          onFocus={() => {
                            if (query.trim().length > 0) setSearchOpen(true);
                          }}
                          onChange={(e) => {
                            const val = e.target.value;
                            setQuery(val);
                            setPage(1);
                            setGenerateError(null);
                            setActiveSuggestionIdx(-1);
                            setSearchOpen(val.trim().length > 0);
                          }}
                          onKeyDown={(e) => {
                            if (!searchOpen || searchSuggestions.length === 0) {
                              if (e.key === 'Escape') setSearchOpen(false);
                              return;
                            }
                            if (e.key === 'ArrowDown') {
                              e.preventDefault();
                              setActiveSuggestionIdx((prev) =>
                                prev < searchSuggestions.length - 1 ? prev + 1 : 0
                              );
                            } else if (e.key === 'ArrowUp') {
                              e.preventDefault();
                              setActiveSuggestionIdx((prev) =>
                                prev > 0 ? prev - 1 : searchSuggestions.length - 1
                              );
                            } else if (e.key === 'Enter' && activeSuggestionIdx >= 0) {
                              e.preventDefault();
                              const picked = searchSuggestions[activeSuggestionIdx];
                              if (picked) handleInspectTerm(picked);
                            } else if (e.key === 'Escape') {
                              setSearchOpen(false);
                              setActiveSuggestionIdx(-1);
                            }
                          }}
                          placeholder={t.searchPlaceholder}
                          aria-label={t.searchPlaceholder}
                          className="w-full h-14 ps-12 pe-24 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-base placeholder:text-[#526377] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20 shadow-xs"
                        />
                        {(query || activeCategory || activeSubcategory) && (
                          <button
                            type="button"
                            onClick={() => {
                              setQuery('');
                              setActiveCategory('');
                              setActiveSubcategory('');
                              setAttributeFilter('all');
                              setPage(1);
                              setSearchOpen(false);
                            }}
                            className="absolute end-3 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#123B5D] dark:text-[#CBD5E1] border border-[#D6E4F0] dark:border-[#233852]"
                          >
                            {t.clear}
                          </button>
                        )}
                      </div>

                      {/* Floating Suggestions Panel (Does not shift layout) */}
                      {searchOpen && query.trim().length > 0 && (
                        <div
                          role="listbox"
                          className="absolute top-full start-0 end-0 mt-2 z-50 max-h-[420px] overflow-y-auto rounded-xl bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] shadow-2xl divide-y divide-[#D6E4F0] dark:divide-[#233852]"
                        >
                          {searchSuggestions.length > 0 ? (
                            <>
                              {searchSuggestions.map((item, idx) => {
                                const isActive = idx === activeSuggestionIdx;
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    role="option"
                                    aria-selected={isActive}
                                    onClick={() => handleInspectTerm(item)}
                                    className={`w-full text-start px-4 py-3 flex items-center justify-between gap-4 transition-colors ${
                                      isActive
                                        ? 'bg-[#EAF4FF] dark:bg-[#1A2B40]'
                                        : 'hover:bg-[#F7FAFE] dark:hover:bg-[#0D1622]'
                                    }`}
                                  >
                                    <div className="min-w-0 space-y-0.5">
                                      <div className="flex flex-wrap items-baseline gap-2">
                                        <span className="text-sm font-semibold text-[#123B5D] dark:text-white">
                                          {highlightMatch(item.english_term, query)}
                                        </span>
                                        {item.transliteration && (
                                          <span className="text-xs italic text-[#526377] dark:text-[#94A3B8]">
                                            {highlightMatch(item.transliteration, query)}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[11px] text-[#526377] dark:text-[#94A3B8] truncate">
                                        {item.category}
                                        {item.subcategory ? ` · ${item.subcategory}` : ''}
                                        {item.egyptian_arabic ? ` · Egyptian: ${item.egyptian_arabic}` : ''}
                                      </div>
                                    </div>

                                    <div className="text-end shrink-0">
                                      <span
                                        className="font-arabic text-lg font-bold text-[#1769AA] dark:text-[#38BDF8] block"
                                        dir="rtl"
                                      >
                                        {item.arabic_term}
                                      </span>
                                    </div>
                                  </button>
                                );
                              })}
                              <div className="px-4 py-2.5 bg-[#F7FAFE] dark:bg-[#0D1622] flex items-center justify-between text-xs text-[#526377] dark:text-[#94A3B8]">
                                <span>
                                  Showing top {searchSuggestions.length} matches for “{query.trim()}”
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSearchOpen(false);
                                    document
                                      .getElementById('glossary')
                                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                  }}
                                  className="font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline"
                                >
                                  View all {filteredTerms.length} results
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                              <span className="text-[#526377] dark:text-[#94A3B8]">
                                No exact dictionary matches found for “{query.trim()}”.
                              </span>
                              <button
                                type="button"
                                disabled={generating}
                                onClick={() => void handleGenerateTerm(query)}
                                className="h-9 px-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold inline-flex items-center gap-1.5 shrink-0"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>{generating ? t.generatingAi : t.generateAiCta}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {audioWarning && (
                      <div
                        role="status"
                        className="rounded-lg p-3 text-xs bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300"
                      >
                        {audioWarning}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* 9 Core Discipline Cards */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[#123B5D] dark:text-white">
                    {t.categoriesHeading}
                  </h2>
                  <p className="text-xs text-[#526377] dark:text-[#94A3B8] mt-0.5">
                    Select any discipline to filter the terminology database
                  </p>
                </div>
                <span className="text-sm font-semibold text-[#1769AA] dark:text-[#38BDF8] tabular-nums">
                  {loadingDb ? '...' : allTerms.length} {t.termsUnit}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {CATEGORY_LIST.map((cat) => {
                  const Icon = CATEGORY_ICONS[cat.name] || BookOpen;
                  const count = categoryCounts[cat.name] || 0;
                  const isSelected = activeCategory === cat.name;
                  const catLabel =
                    lang === 'ar'
                      ? cat.name_ar
                      : lang === 'fr'
                      ? cat.name_fr
                      : lang === 'es'
                      ? cat.name_es
                      : cat.name;

                  return (
                    <button
                      key={cat.name}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        handleSelectCategory(cat.name);
                        document
                          .getElementById('glossary')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className={`group rounded-xl p-5 text-start transition-all duration-150 hover:-translate-y-0.5 flex flex-col justify-between gap-4 w-full bg-white dark:bg-[#132030] border ${
                        isSelected
                          ? 'border-[#1769AA] dark:border-[#38BDF8] ring-1 ring-[#1769AA] dark:ring-[#38BDF8]'
                          : 'border-[#D6E4F0] dark:border-[#233852] hover:border-[#1769AA] dark:hover:border-[#38BDF8]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 w-full">
                        <div className="w-10 h-10 rounded-lg bg-[#EAF4FF] dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] flex items-center justify-center text-[#1769AA] dark:text-[#38BDF8] shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span
                          className="font-arabic text-lg font-semibold text-[#1769AA] dark:text-[#38BDF8]"
                          dir="rtl"
                        >
                          {cat.name_ar}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-semibold text-[#123B5D] dark:text-white group-hover:text-[#1769AA] dark:group-hover:text-[#38BDF8] transition-colors">
                          {catLabel}
                        </h3>
                        <p className="mt-1 text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed line-clamp-2">
                          {cat.description[lang]}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between text-xs font-medium text-[#526377] dark:text-[#94A3B8] w-full">
                        <span className="tabular-nums font-semibold">
                          {count} {t.termsUnit}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#1769AA] dark:text-[#38BDF8]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Term of the Day */}
            {termOfDay && !query && !activeCategory && (
              <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
                <div className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#D6E4F0] dark:border-[#233852]">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#1769AA] dark:text-[#38BDF8]">
                      <BookOpen className="w-4 h-4" />
                      <span>{t.totdLabel}</span>
                    </div>
                    <div className="text-xs font-medium text-[#526377] dark:text-[#94A3B8]">
                      {termOfDay.category} · {termOfDay.subcategory || 'General'} ·{' '}
                      {termOfDay.part_of_speech}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
                    <div className="lg:col-span-5 space-y-3">
                      <button
                        type="button"
                        onClick={() => handleInspectTerm(termOfDay)}
                        className="text-start group space-y-1"
                      >
                        <p
                          className="font-arabic text-3xl sm:text-4xl font-bold text-[#1769AA] dark:text-[#38BDF8] leading-snug group-hover:underline"
                          dir="rtl"
                        >
                          {termOfDay.arabic_term}
                        </p>
                        <h3 className="text-2xl font-bold text-[#123B5D] dark:text-white">
                          {termOfDay.english_term}
                        </h3>
                        <p className="text-sm italic text-[#526377] dark:text-[#94A3B8]">
                          {termOfDay.transliteration}
                        </p>
                      </button>

                      {termOfDay.egyptian_arabic && (
                        <p className="text-xs text-[#1769AA] dark:text-[#38BDF8] font-medium">
                          Egyptian: <span className="font-arabic font-bold">{termOfDay.egyptian_arabic}</span>{' '}
                          {termOfDay.egyptian_transliteration ? `(${termOfDay.egyptian_transliteration})` : ''}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => handleSpeak(termOfDay.arabic_term, `totd-${termOfDay.id}`)}
                          className="h-9 px-3 rounded-lg text-xs font-semibold bg-[#1769AA] hover:bg-[#123B5D] text-white inline-flex items-center gap-1.5"
                        >
                          {speakingId === `totd-${termOfDay.id}` ? (
                            <Square className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {speakingId === `totd-${termOfDay.id}` ? t.stopAudio : t.listenTerm}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSave(termOfDay)}
                          className={`h-9 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            savedIds.includes(termOfDay.id)
                              ? 'border border-[#16A34A]/50 bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#16A34A] dark:text-[#4ADE80]'
                              : 'bg-[#16A34A] hover:bg-[#15803D] text-white'
                          }`}
                        >
                          {savedIds.includes(termOfDay.id) ? (
                            <BookmarkCheck className="w-3.5 h-3.5" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {savedIds.includes(termOfDay.id) ? t.savedTerm : t.saveTerm}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] mb-1">
                            {t.defEn}
                          </h4>
                          <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
                            {termOfDay.definition_en}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] mb-1">
                            {t.defAr}
                          </h4>
                          <p className="font-arabic text-base text-[#123B5D] dark:text-white" dir="rtl">
                            {termOfDay.definition_ar}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl p-4 space-y-1.5 bg-[#EAF4FF]/60 dark:bg-[#1A2B40]/60 border border-[#D6E4F0] dark:border-[#233852]">
                        <p className="font-arabic text-lg text-[#123B5D] dark:text-white" dir="rtl">
                          {termOfDay.example_ar}
                        </p>
                        <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                          {termOfDay.example_en}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Categorized Glossary Section */}
            <section id="glossary" className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[#123B5D] dark:text-white">
                    {t.glossaryHeading}
                  </h2>
                  <p className="text-sm text-[#526377] dark:text-[#94A3B8] tabular-nums mt-0.5">
                    {filteredTerms.length} {t.showingCount}
                    {activeCategory ? ` · ${activeCategory}` : ''}
                    {activeSubcategory ? ` · ${activeSubcategory}` : ''}
                  </p>
                </div>

                {/* Quick Feature Filter Controls */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setAttributeFilter('all')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                      attributeFilter === 'all'
                        ? 'bg-[#1769AA] text-white'
                        : 'bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {t.filterAll}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAttributeFilter((prev) => (prev === 'egyptian' ? 'all' : 'egyptian'))
                    }
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                      attributeFilter === 'egyptian'
                        ? 'bg-[#1769AA] text-white'
                        : 'bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {t.filterHasEgyptian}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAttributeFilter((prev) => (prev === 'plural' ? 'all' : 'plural'))
                    }
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                      attributeFilter === 'plural'
                        ? 'bg-[#1769AA] text-white'
                        : 'bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {t.filterHasPlural}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAttributeFilter((prev) => (prev === 'verb' ? 'all' : 'verb'))
                    }
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                      attributeFilter === 'verb'
                        ? 'bg-[#1769AA] text-white'
                        : 'bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {t.filterHasVerb}
                  </button>
                </div>
              </div>

              {/* 9 Discipline Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#D6E4F0] dark:border-[#233852]">
                <button
                  type="button"
                  onClick={() => handleSelectCategory('')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeCategory === ''
                      ? 'bg-[#1769AA] text-white shadow-xs'
                      : 'bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
                  }`}
                >
                  {t.allCategories}
                </button>
                {CATEGORY_LIST.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => handleSelectCategory(cat.name)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      activeCategory === cat.name
                        ? 'bg-[#1769AA] text-white shadow-xs'
                        : 'bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Subcategory Filter Buttons */}
              {currentCatMeta && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] inline-flex items-center gap-1">
                    <Filter className="w-3.5 h-3.5" />
                    <span>{t.subcategoryFilter}:</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setActiveSubcategory('')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      activeSubcategory === ''
                        ? 'bg-[#123B5D] text-white dark:bg-[#38BDF8] dark:text-[#0D1622]'
                        : 'bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#435568] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {t.allSubcategories}
                  </button>

                  {currentCatMeta.subcategories.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setActiveSubcategory((prev) => (prev === sub ? '' : sub))}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                        activeSubcategory === sub
                          ? 'bg-[#123B5D] text-white dark:bg-[#38BDF8] dark:text-[#0D1622]'
                          : 'bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#435568] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              )}

              {paginatedTerms.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {paginatedTerms.map((term) => (
                      <TermCard
                        key={term.id}
                        term={term}
                        t={t}
                        isSaved={savedIds.includes(term.id)}
                        speakingId={speakingId}
                        onToggleSave={handleToggleSave}
                        onSpeak={handleSpeak}
                        onInspect={handleInspectTerm}
                      />
                    ))}
                  </div>

                  {query.trim().length >= 2 && (
                    <div className="mt-6 rounded-xl p-4 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                        Need a comprehensive vocalized entry for “
                        <span className="font-semibold text-[#123B5D] dark:text-white">
                          {query.trim()}
                        </span>
                        ”?
                      </p>
                      <button
                        type="button"
                        disabled={generating}
                        onClick={() => void handleGenerateTerm(query)}
                        className="h-10 px-4 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
                      >
                        {generating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        <span>{generating ? t.generatingAi : t.generateAiCta}</span>
                      </button>
                    </div>
                  )}

                  {totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-3">
                      <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="h-10 px-3.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] disabled:opacity-40 inline-flex items-center gap-1 text-sm font-medium"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-sm font-medium tabular-nums text-[#435568] dark:text-[#CBD5E1]">
                        {currentPage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={currentPage >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="h-10 px-3.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] disabled:opacity-40 inline-flex items-center gap-1 text-sm font-medium"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-2xl p-8 sm:p-10 text-center bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-4">
                  <h3 className="text-lg font-bold text-[#123B5D] dark:text-white">
                    {t.noResultsTitle}
                  </h3>
                  <p className="text-sm text-[#435568] dark:text-[#CBD5E1] max-w-md mx-auto">
                    {t.noResultsDesc}
                  </p>

                  {generateError && (
                    <div
                      role="alert"
                      className="max-w-md mx-auto rounded-lg p-3 text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300"
                    >
                      {generateError}
                    </div>
                  )}

                  {query.trim() && (
                    <div className="pt-1">
                      <button
                        type="button"
                        disabled={generating}
                        onClick={() => void handleGenerateTerm(query)}
                        className="h-11 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                      >
                        {generating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        <span>
                          {generating ? t.generatingAi : `${t.generateAiCta}: "${query.trim()}"`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Recently Viewed */}
            {recentTerms.length > 0 && (
              <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
                <div className="flex items-end justify-between gap-4 mb-5">
                  <h2 className="text-xl font-bold tracking-tight text-[#123B5D] dark:text-white">
                    {t.recentHeading}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setRecentIds([])}
                    className="text-xs font-medium text-[#526377] dark:text-[#94A3B8] hover:text-[#1769AA] underline"
                  >
                    {t.clearHistory}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recentTerms.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleInspectTerm(item)}
                      className="rounded-xl p-4 text-start bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] hover:border-[#1769AA] hover:-translate-y-0.5 transition-all flex flex-col gap-1"
                    >
                      <span className="text-xs text-[#526377] dark:text-[#94A3B8]">
                        {item.category} {item.subcategory ? `· ${item.subcategory}` : ''}
                      </span>
                      <span
                        className="font-arabic text-xl font-semibold text-[#1769AA] dark:text-[#38BDF8]"
                        dir="rtl"
                      >
                        {item.arabic_term}
                      </span>
                      <span className="text-sm font-semibold text-[#123B5D] dark:text-white">
                        {item.english_term}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Footer Preserving Creator Attribution (No Admin Link) */}
      <footer className="mt-auto border-t border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-base font-bold text-[#123B5D] dark:text-white">Mawrid</span>
                <span
                  className="font-arabic text-base font-semibold text-[#1769AA] dark:text-[#38BDF8]"
                  dir="rtl"
                >
                  مَوْرِد
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#526377] dark:text-[#94A3B8]">
                {t.footerTagline}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#435568] dark:text-[#CBD5E1]">
              <button
                type="button"
                onClick={() => navigateToView('glossaries')}
                className="hover:text-[#1769AA] dark:hover:text-[#38BDF8]"
              >
                {t.navBrowse}
              </button>
              <button
                type="button"
                onClick={() => navigateToView('reading-tutor')}
                className="hover:text-[#1769AA] dark:hover:text-[#38BDF8] inline-flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
                <span>{t.navReader}</span>
              </button>
              <button
                type="button"
                onClick={() => setPersonalGlossaryOpen(true)}
                className="hover:text-[#1769AA] dark:hover:text-[#38BDF8]"
              >
                {t.navPersonalGlossary} ({personalGlossary.length})
              </button>
              <button
                type="button"
                onClick={() => setStudyOpen(true)}
                className="hover:text-[#1769AA] dark:hover:text-[#38BDF8]"
              >
                {t.navStudyList}
              </button>
              <button
                type="button"
                onClick={() => setTutorOpen(true)}
                className="hover:text-[#1769AA] dark:hover:text-[#38BDF8]"
              >
                {t.navTutor}
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-[#D6E4F0] dark:border-[#233852] flex flex-col sm:flex-row flex-wrap items-start sm:items-center justify-between gap-x-8 gap-y-2 text-xs sm:text-sm text-[#526377] dark:text-[#94A3B8]">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-[#435568] dark:text-[#CBD5E1]">
                {t.footerDesignedBy}
              </span>
              <span className="font-semibold text-[#123B5D] dark:text-white">
                Adekola Abdullahi Alabi
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-[#435568] dark:text-[#CBD5E1]">
                  {t.footerEmail}
                </span>
                <a
                  href="mailto:adekolaabdullah56@gmail.com"
                  dir="ltr"
                  className="text-[#1769AA] dark:text-[#38BDF8] hover:underline"
                >
                  adekolaabdullah56@gmail.com
                </a>
              </div>

              <span
                aria-hidden="true"
                className="hidden sm:inline text-[#D6E4F0] dark:text-[#233852]"
              >
                ·
              </span>

              <div className="flex items-center gap-1.5">
                <span className="font-medium text-[#435568] dark:text-[#CBD5E1]">
                  {t.footerPhone}
                </span>
                <a
                  href="tel:07016514971"
                  dir="ltr"
                  className="tabular-nums text-[#1769AA] dark:text-[#38BDF8] hover:underline"
                >
                  07016514971
                </a>
                <span aria-hidden="true">/</span>
                <a
                  href="https://wa.me/2347016514971"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#16A34A] dark:text-[#4ADE80] hover:underline font-medium"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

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
        onSpeak={handleSpeak}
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

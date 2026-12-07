import { useEffect, useMemo, useState } from 'react';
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
  Database,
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
import { AdminDashboardModal } from './components/AdminDashboardModal.tsx';
import { AiTutorPanel } from './components/AiTutorPanel.tsx';
import { ArabicReadingTutorView } from './components/ArabicReadingTutorView.tsx';
import { PersonalGlossaryDrawer } from './components/PersonalGlossaryDrawer.tsx';
import { StudyListDrawer } from './components/StudyListDrawer.tsx';
import { TermCard } from './components/TermCard.tsx';
import { TermDetailModal } from './components/TermDetailModal.tsx';
import { CATEGORY_LIST, STARTER_TERMS } from './data/glossaryData.ts';
import { ALL_SOURCE_EXPANDED_TERMS } from './data/sourceVocabulary.ts';
import { UI_STRINGS } from './data/i18n.ts';
import { CategoryName, InterfaceLang, PersonalGlossaryEntry, TermEntry } from './types/glossary.ts';
import { normalizeArabic } from './utils/arabic.ts';
import { speakArabic, stopArabicSpeech } from './utils/speech.ts';

const THEME_KEY = 'mawrid_theme';
const LANG_KEY = 'mawrid_lang';
const STUDY_LIST_KEY = 'mawrid_study_list_v1';
const RECENT_KEY = 'mawrid_recent_terms_v1';
const PERSONAL_GLOSSARY_KEY = 'mawrid_personal_glossary_v1';
const PAGE_SIZE = 12;

const CATEGORY_ICONS: Record<CategoryName, typeof Trophy> = {
  'City and Transportation': Car,
  'Basic Verbs': Zap,
  'Clothing': Shirt,
  'Crime and Punishment': Scale,
  'Religion': BookOpen,
  'Sports and Hobbies': Trophy,
  'Technology': Cpu,
  'War': Shield,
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

export default function App() {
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

  // Database terms fetched from SQLite backend (with fallback to starter and source terms)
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

  const [selectedTerm, setSelectedTerm] = useState<TermEntry | null>(null);
  const [currentView, setCurrentView] = useState<'glossaries' | 'reading-tutor'>('glossaries');
  const [personalGlossary, setPersonalGlossary] = useState<PersonalGlossaryEntry[]>(() =>
    loadStoredList<PersonalGlossaryEntry[]>(PERSONAL_GLOSSARY_KEY, [])
  );
  const [personalGlossaryOpen, setPersonalGlossaryOpen] = useState(false);
  const [studyOpen, setStudyOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioWarning, setAudioWarning] = useState<string | null>(null);

  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const t = UI_STRINGS[lang];

  // Fetch full terms collection from SQLite backend
  async function loadDatabaseTerms() {
    setLoadingDb(true);
    try {
      const res = await fetch('/api/terms?limit=3000');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.terms) && data.terms.length > 0) {
          setDbTerms(data.terms);
        }
      }
    } catch {
      // Keep STARTER_TERMS on fetch failure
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTerm(null);
        setStudyOpen(false);
        setTutorOpen(false);
        setAdminOpen(false);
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

  // Current category metadata for subcategories
  const currentCatMeta = useMemo(
    () => CATEGORY_LIST.find((c) => c.name === activeCategory),
    [activeCategory]
  );

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qAr = normalizeArabic(query);

    return allTerms.filter((item) => {
      // Discipline filter
      if (activeCategory && item.category !== activeCategory) return false;

      // Subcategory filter
      if (activeSubcategory && item.subcategory !== activeSubcategory) return false;

      // Attribute filters
      if (attributeFilter === 'egyptian' && !item.egyptian_arabic) return false;
      if (attributeFilter === 'plural' && !item.plural) return false;
      if (attributeFilter === 'verb' && !item.verb_form) return false;
      if (attributeFilter === 'needs_review' && item.review_status === 'approved') return false;

      // Text query match
      if (!q) return true;
      return (
        item.english_term.toLowerCase().includes(q) ||
        item.transliteration.toLowerCase().includes(q) ||
        item.definition_en.toLowerCase().includes(q) ||
        (item.subcategory && item.subcategory.toLowerCase().includes(q)) ||
        (item.egyptian_arabic && item.egyptian_arabic.includes(q)) ||
        (qAr.length > 0 &&
          (normalizeArabic(item.arabic_term).includes(qAr) ||
            (item.plural && normalizeArabic(item.plural).includes(qAr)) ||
            normalizeArabic(item.definition_ar).includes(qAr) ||
            (item.egyptian_arabic &&
              normalizeArabic(item.egyptian_arabic).includes(qAr))))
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
    setSelectedTerm(term);
    setAudioWarning(null);
    setRecentIds((prev) => [term.id, ...prev.filter((id) => id !== term.id)].slice(0, 6));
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

  function handleSaveToPersonalGlossary(entry: Omit<PersonalGlossaryEntry, 'id' | 'created_at'>) {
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

    // Prevent duplicates before calling API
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

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#121517] text-[#141B1D] dark:text-[#F3F4F6]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6]/95 dark:bg-[#121517]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => setCurrentView('glossaries')}
            className="flex items-baseline gap-2.5 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity text-start"
          >
            <span className="text-xl font-bold tracking-tight">Mawrid</span>
            <span
              className="font-arabic text-lg font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]"
              dir="rtl"
            >
              مَوْرِد
            </span>
          </button>

          {/* Primary Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A5558] dark:text-[#C2C8CC]"
          >
            <button
              type="button"
              onClick={() => setCurrentView('glossaries')}
              className={`hover:text-[#141B1D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
                currentView === 'glossaries'
                  ? 'text-[#0F4C5C] dark:text-[#2DD4BF] font-semibold border-b-2 border-[#0F4C5C] dark:border-[#2DD4BF]'
                  : ''
              }`}
            >
              {t.navBrowse}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('reading-tutor')}
              className={`hover:text-[#141B1D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 pb-0.5 ${
                currentView === 'reading-tutor'
                  ? 'text-[#0F4C5C] dark:text-[#2DD4BF] font-semibold border-b-2 border-[#0F4C5C] dark:border-[#2DD4BF]'
                  : ''
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#0F4C5C] dark:text-[#2DD4BF]" />
              <span>{t.navReader}</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 text-[#0F4C5C] dark:text-[#2DD4BF]">
                AI
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPersonalGlossaryOpen(true)}
              className="hover:text-[#141B1D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>{t.navPersonalGlossary}</span>
              <span className="tabular-nums text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                ({personalGlossary.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setStudyOpen(true)}
              className="hover:text-[#141B1D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <span>{t.navStudyList}</span>
              <span className="tabular-nums text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                ({savedIds.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              className="hover:text-[#141B1D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navTutor}
            </button>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="hover:text-[#141B1D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{t.navAdmin}</span>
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
              className="h-10 px-2.5 text-sm font-medium rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] cursor-pointer"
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
              className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B] transition-colors"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21]"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile"
            className="md:hidden border-t border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] px-4 py-3 space-y-1"
          >
            <button
              type="button"
              onClick={() => {
                setCurrentView('glossaries');
                setMobileMenuOpen(false);
              }}
              className="w-full text-start block px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]"
            >
              {t.navBrowse}
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentView('reading-tutor');
                setMobileMenuOpen(false);
              }}
              className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#F3F2EE] dark:hover:bg-[#22272B] inline-flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0F4C5C] dark:text-[#2DD4BF]" />
                <span>{t.navReader}</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 text-[#0F4C5C] dark:text-[#2DD4BF]">
                AI
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setPersonalGlossaryOpen(true);
              }}
              className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#F3F2EE] dark:hover:bg-[#22272B] inline-flex items-center gap-2"
            >
              <BookMarked className="w-4 h-4 text-[#0F4C5C] dark:text-[#2DD4BF]" />
              <span>{t.navPersonalGlossary} ({personalGlossary.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setStudyOpen(true);
              }}
              className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]"
            >
              {t.navStudyList} ({savedIds.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setTutorOpen(true);
              }}
              className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]"
            >
              {t.navTutor}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setAdminOpen(true);
              }}
              className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#F3F2EE] dark:hover:bg-[#22272B] inline-flex items-center gap-2"
            >
              <Database className="w-4 h-4 text-[#0F4C5C] dark:text-[#2DD4BF]" />
              <span>{t.navAdmin}</span>
            </button>
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {currentView === 'reading-tutor' ? (
          <ArabicReadingTutorView
            onBackToGlossaries={() => setCurrentView('glossaries')}
            onOpenPersonalGlossary={() => setPersonalGlossaryOpen(true)}
            personalGlossaryCount={personalGlossary.length}
            onSaveToPersonalGlossary={handleSaveToPersonalGlossary}
          />
        ) : (
          <>
            {/* AI Arabic Reading Tutor Feature Banner */}
            <div className="bg-gradient-to-r from-[#0F4C5C]/10 via-[#2DD4BF]/10 to-transparent border-b border-[#E5E3DC] dark:border-[#2C3338]">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-[#0F4C5C] dark:text-[#2DD4BF] font-medium">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>
                    <strong>New AI Arabic Reading Tutor:</strong> Read classical manuscripts, upload PDFs/DOCX/images with OCR, and ask AI for 11-dimension linguistic breakdowns.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentView('reading-tutor')}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-[#0F4C5C] hover:bg-[#0B3A47] text-white font-semibold text-xs transition-colors inline-flex items-center gap-1.5"
                >
                  <span>Launch Reading Tutor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Hero Section */}
            <section className="border-b border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
            <div className="max-w-3xl space-y-5">
              <p className="text-sm font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                {t.heroKicker}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-balance leading-[1.15]">
                {t.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed max-w-2xl">
                {t.heroSubtitle}
              </p>

              {/* Search Bar with Harakat Normalization */}
              <div className="pt-2 space-y-3">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute start-4 w-5 h-5 text-[#687377] dark:text-[#939CA3]" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(1);
                      setGenerateError(null);
                    }}
                    placeholder={t.searchPlaceholder}
                    aria-label={t.searchPlaceholder}
                    className="w-full h-14 ps-12 pe-24 rounded-xl border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-base placeholder:text-[#687377] dark:placeholder:text-[#939CA3] shadow-xs"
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
                      }}
                      className="absolute end-3 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F3F2EE] dark:bg-[#22272B] border border-[#E5E3DC] dark:border-[#2C3338]"
                    >
                      {t.clear}
                    </button>
                  )}
                </div>

                {audioWarning && (
                  <div
                    role="status"
                    className="rounded-lg p-3 text-xs bg-[#9A7209]/10 dark:bg-[#EAB308]/10 border border-[#9A7209]/30 dark:border-[#EAB308]/30 text-[#7A5905] dark:text-[#FDE047]"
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
              <h2 className="text-2xl font-bold tracking-tight">{t.categoriesHeading}</h2>
              <p className="text-xs text-[#687377] dark:text-[#939CA3] mt-0.5">
                Click any discipline to filter the terminology database
              </p>
            </div>
            <span className="text-sm font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] tabular-nums">
              {allTerms.length} {t.termsUnit} in SQLite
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
                  className={`group rounded-xl p-5 text-start transition-all duration-150 hover:-translate-y-0.5 flex flex-col justify-between gap-4 w-full bg-white dark:bg-[#1A1E21] border ${
                    isSelected
                      ? 'border-[#0F4C5C] dark:border-[#2DD4BF] ring-1 ring-[#0F4C5C] dark:ring-[#2DD4BF]'
                      : 'border-[#E5E3DC] dark:border-[#2C3338] hover:border-[#0F4C5C] dark:hover:border-[#2DD4BF]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 w-full">
                    <div className="w-10 h-10 rounded-lg bg-[#F3F2EE] dark:bg-[#22272B] border border-[#E5E3DC] dark:border-[#2C3338] flex items-center justify-center text-[#0F4C5C] dark:text-[#2DD4BF] shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className="font-arabic text-lg font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]"
                      dir="rtl"
                    >
                      {cat.name_ar}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold group-hover:text-[#0F4C5C] dark:group-hover:text-[#2DD4BF] transition-colors">
                      {catLabel}
                    </h3>
                    <p className="mt-1 text-sm text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed line-clamp-2">
                      {cat.description[lang]}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E5E3DC] dark:border-[#2C3338] flex items-center justify-between text-xs font-medium text-[#687377] dark:text-[#939CA3] w-full">
                    <span className="tabular-nums font-semibold">
                      {count} {t.termsUnit}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#0F4C5C] dark:text-[#2DD4BF]" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Term of the Day */}
        {termOfDay && !query && !activeCategory && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
            <div className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E5E3DC] dark:border-[#2C3338]">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                  <BookOpen className="w-4 h-4" />
                  <span>{t.totdLabel}</span>
                </div>
                <div className="text-xs font-medium text-[#687377] dark:text-[#939CA3]">
                  {termOfDay.category} · {termOfDay.subcategory || 'General'} ·{' '}
                  {termOfDay.part_of_speech}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
                <div className="lg:col-span-5 space-y-3">
                  <p
                    className="font-arabic text-3xl sm:text-4xl font-bold text-[#0F4C5C] dark:text-[#2DD4BF] leading-snug"
                    dir="rtl"
                  >
                    {termOfDay.arabic_term}
                  </p>
                  <div>
                    <h3 className="text-2xl font-bold">{termOfDay.english_term}</h3>
                    <p className="text-sm italic text-[#687377] dark:text-[#939CA3]">
                      {termOfDay.transliteration}
                    </p>
                  </div>

                  {termOfDay.egyptian_arabic && (
                    <p className="text-xs text-[#0F4C5C] dark:text-[#2DD4BF] font-medium">
                      🇪🇬 Egyptian: <span className="font-arabic font-bold">{termOfDay.egyptian_arabic}</span> ({termOfDay.egyptian_transliteration || ''})
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSpeak(termOfDay.arabic_term, `totd-${termOfDay.id}`)}
                      className="h-9 px-3 rounded-lg text-xs font-medium bg-[#0F4C5C] hover:bg-[#0B3A47] text-white inline-flex items-center gap-1.5"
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
                      className="h-9 px-3 rounded-lg text-xs font-medium border border-[#E5E3DC] dark:border-[#2C3338] inline-flex items-center gap-1.5"
                    >
                      {savedIds.includes(termOfDay.id) ? (
                        <BookmarkCheck className="w-3.5 h-3.5 text-[#0F4C5C] dark:text-[#2DD4BF]" />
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
                      <h4 className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] mb-1">
                        {t.defEn}
                      </h4>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed">
                        {termOfDay.definition_en}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] mb-1">
                        {t.defAr}
                      </h4>
                      <p className="font-arabic text-base" dir="rtl">
                        {termOfDay.definition_ar}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl p-4 space-y-1.5 bg-[#F3F2EE] dark:bg-[#22272B] border border-[#E5E3DC] dark:border-[#2C3338]">
                    <p className="font-arabic text-lg" dir="rtl">
                      {termOfDay.example_ar}
                    </p>
                    <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">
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
              <h2 className="text-2xl font-bold tracking-tight">{t.glossaryHeading}</h2>
              <p className="text-sm text-[#687377] dark:text-[#939CA3] tabular-nums mt-0.5">
                {filteredTerms.length} {t.showingCount}
                {activeCategory ? ` · ${activeCategory}` : ''}
                {activeSubcategory ? ` · ${activeSubcategory}` : ''}
              </p>
            </div>

            {/* Quick Feature Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setAttributeFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  attributeFilter === 'all'
                    ? 'bg-[#0F4C5C] text-white'
                    : 'bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] text-[#4A5558] dark:text-[#C2C8CC]'
                }`}
              >
                {t.filterAll}
              </button>
              <button
                type="button"
                onClick={() =>
                  setAttributeFilter((prev) => (prev === 'egyptian' ? 'all' : 'egyptian'))
                }
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  attributeFilter === 'egyptian'
                    ? 'bg-[#0F4C5C] text-white'
                    : 'bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] text-[#4A5558] dark:text-[#C2C8CC]'
                }`}
              >
                🇪🇬 {t.filterHasEgyptian}
              </button>
              <button
                type="button"
                onClick={() =>
                  setAttributeFilter((prev) => (prev === 'plural' ? 'all' : 'plural'))
                }
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  attributeFilter === 'plural'
                    ? 'bg-[#0F4C5C] text-white'
                    : 'bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] text-[#4A5558] dark:text-[#C2C8CC]'
                }`}
              >
                {t.filterHasPlural}
              </button>
              <button
                type="button"
                onClick={() =>
                  setAttributeFilter((prev) => (prev === 'verb' ? 'all' : 'verb'))
                }
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  attributeFilter === 'verb'
                    ? 'bg-[#0F4C5C] text-white'
                    : 'bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] text-[#4A5558] dark:text-[#C2C8CC]'
                }`}
              >
                {t.filterHasVerb}
              </button>
            </div>
          </div>

          {/* 9 Discipline Tabs / Segmented Controls */}
          <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#E5E3DC] dark:border-[#2C3338]">
            <button
              type="button"
              onClick={() => handleSelectCategory('')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeCategory === ''
                  ? 'bg-[#0F4C5C] text-white shadow-xs'
                  : 'bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] text-[#4A5558] dark:text-[#C2C8CC]'
              }`}
            >
              {t.allCategories}
            </button>
            {CATEGORY_LIST.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => handleSelectCategory(cat.name)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  activeCategory === cat.name
                    ? 'bg-[#0F4C5C] text-white shadow-xs'
                    : 'bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] text-[#4A5558] dark:text-[#C2C8CC]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Subcategory Pills (when a category is selected) */}
          {currentCatMeta && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] inline-flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" />
                <span>{t.subcategoryFilter}:</span>
              </span>

              <button
                type="button"
                onClick={() => setActiveSubcategory('')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  activeSubcategory === ''
                    ? 'bg-[#141B1D] text-white dark:bg-white dark:text-[#141B1D]'
                    : 'bg-[#F3F2EE] dark:bg-[#22272B] text-[#4A5558] dark:text-[#C2C8CC]'
                }`}
              >
                {t.allSubcategories}
              </button>

              {currentCatMeta.subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() =>
                    setActiveSubcategory((prev) => (prev === sub ? '' : sub))
                  }
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    activeSubcategory === sub
                      ? 'bg-[#141B1D] text-white dark:bg-white dark:text-[#141B1D]'
                      : 'bg-[#F3F2EE] dark:bg-[#22272B] text-[#4A5558] dark:text-[#C2C8CC]'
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

              {/* Generate extra entry prompt if partial match */}
              {query.trim().length >= 2 && (
                <div className="mt-6 rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">
                    Need a comprehensive vocalized entry for “
                    <span className="font-semibold text-[#141B1D] dark:text-white">
                      {query.trim()}
                    </span>
                    ”?
                  </p>
                  <button
                    type="button"
                    disabled={generating}
                    onClick={() => void handleGenerateTerm(query)}
                    className="h-10 px-4 rounded-lg bg-[#0F4C5C] hover:bg-[#0B3A47] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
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

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="h-10 px-3.5 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] disabled:opacity-40 inline-flex items-center gap-1 text-sm font-medium"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-medium tabular-nums text-[#4A5558] dark:text-[#C2C8CC]">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="h-10 px-3.5 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] disabled:opacity-40 inline-flex items-center gap-1 text-sm font-medium"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Empty State with AI Fallback */
            <div className="rounded-2xl p-8 sm:p-10 text-center bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-4">
              <h3 className="text-lg font-bold">{t.noResultsTitle}</h3>
              <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC] max-w-md mx-auto">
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
                    className="h-11 px-5 rounded-xl bg-[#0F4C5C] hover:bg-[#0B3A47] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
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
              <h2 className="text-xl font-bold tracking-tight">{t.recentHeading}</h2>
              <button
                type="button"
                onClick={() => setRecentIds([])}
                className="text-xs font-medium text-[#687377] dark:text-[#939CA3] hover:text-[#141B1D] dark:hover:text-white underline"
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
                  className="rounded-xl p-4 text-start bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] hover:-translate-y-0.5 transition-transform flex flex-col gap-1"
                >
                  <span className="text-xs text-[#687377] dark:text-[#939CA3]">
                    {item.category} {item.subcategory ? `· ${item.subcategory}` : ''}
                  </span>
                  <span
                    className="font-arabic text-xl font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]"
                    dir="rtl"
                  >
                    {item.arabic_term}
                  </span>
                  <span className="text-sm font-semibold">{item.english_term}</span>
                </button>
              ))}
            </div>
          </section>
        )}
          </>
        )}
      </main>

      {/* Footer Preserving Creator Credentials & Responsive WhatsApp */}
      <footer className="mt-auto border-t border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-base font-bold">Mawrid</span>
                <span
                  className="font-arabic text-base font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]"
                  dir="rtl"
                >
                  مَوْرِد
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#687377] dark:text-[#939CA3]">
                {t.footerTagline}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#4A5558] dark:text-[#C2C8CC]">
              <button
                type="button"
                onClick={() => setCurrentView('glossaries')}
                className="hover:text-[#141B1D] dark:hover:text-white"
              >
                {t.navBrowse}
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('reading-tutor')}
                className="hover:text-[#141B1D] dark:hover:text-white inline-flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#0F4C5C] dark:text-[#2DD4BF]" />
                <span>{t.navReader}</span>
              </button>
              <button
                type="button"
                onClick={() => setPersonalGlossaryOpen(true)}
                className="hover:text-[#141B1D] dark:hover:text-white"
              >
                {t.navPersonalGlossary} ({personalGlossary.length})
              </button>
              <button
                type="button"
                onClick={() => setStudyOpen(true)}
                className="hover:text-[#141B1D] dark:hover:text-white"
              >
                {t.navStudyList}
              </button>
              <button
                type="button"
                onClick={() => setTutorOpen(true)}
                className="hover:text-[#141B1D] dark:hover:text-white"
              >
                {t.navTutor}
              </button>
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="hover:text-[#141B1D] dark:hover:text-white"
              >
                {t.navAdmin}
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E5E3DC] dark:border-[#2C3338] flex flex-col sm:flex-row flex-wrap items-start sm:items-center justify-between gap-x-8 gap-y-2 text-xs sm:text-sm text-[#687377] dark:text-[#939CA3]">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-[#4A5558] dark:text-[#C2C8CC]">
                {t.footerDesignedBy}
              </span>
              <span className="font-semibold text-[#141B1D] dark:text-[#F3F4F6]">
                Adekola Abdullahi Alabi
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-[#4A5558] dark:text-[#C2C8CC]">
                  {t.footerEmail}
                </span>
                <a
                  href="mailto:adekolaabdullah56@gmail.com"
                  dir="ltr"
                  className="text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline"
                >
                  adekolaabdullah56@gmail.com
                </a>
              </div>

              <span
                aria-hidden="true"
                className="hidden sm:inline text-[#E5E3DC] dark:text-[#2C3338]"
              >
                ·
              </span>

              <div className="flex items-center gap-1.5">
                <span className="font-medium text-[#4A5558] dark:text-[#C2C8CC]">
                  {t.footerPhone}
                </span>
                <a
                  href="tel:07016514971"
                  dir="ltr"
                  className="tabular-nums text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline"
                >
                  07016514971
                </a>
                <span aria-hidden="true">/</span>
                <a
                  href="https://wa.me/2347016514971"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline font-medium"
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
        className="fixed bottom-5 end-5 z-40 h-12 px-4 rounded-xl bg-[#0F4C5C] hover:bg-[#0B3A47] text-white shadow-lg inline-flex items-center gap-2 text-sm font-semibold transition-transform hover:-translate-y-0.5"
      >
        <MessageSquare className="w-4 h-4" />
        <span>{t.navTutor}</span>
      </button>

      {/* Modals & Drawers */}
      <TermDetailModal
        term={selectedTerm}
        t={t}
        isSaved={selectedTerm ? savedIds.includes(selectedTerm.id) : false}
        speakingId={speakingId}
        audioWarning={audioWarning}
        onClose={() => setSelectedTerm(null)}
        onToggleSave={handleToggleSave}
        onSpeak={handleSpeak}
      />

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

      <AdminDashboardModal
        open={adminOpen}
        t={t}
        onClose={() => setAdminOpen(false)}
        onDataChanged={loadDatabaseTerms}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 end-5 z-50 px-4 py-2.5 rounded-lg bg-[#141B1D] dark:bg-[#F3F4F6] text-white dark:text-[#141B1D] text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

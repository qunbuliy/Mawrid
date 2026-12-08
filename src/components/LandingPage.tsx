import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Briefcase,
  Car,
  Cpu,
  MessageSquare,
  Scale,
  Shield,
  Shirt,
  Sparkles,
  Square,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import { CATEGORY_LIST } from '../data/glossaryData.ts';
import { UIStrings } from '../data/i18n.ts';
import { CategoryName, InterfaceLang, TermEntry } from '../types/glossary.ts';
import { SearchOverlayBar } from './SearchOverlayBar.tsx';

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

interface LandingPageProps {
  t: UIStrings;
  lang: InterfaceLang;
  query: string;
  allTerms: TermEntry[];
  termOfDay: TermEntry | undefined;
  recentTerms: TermEntry[];
  savedIds: string[];
  speakingId: string | null;
  audioWarning: string | null;
  generating: boolean;
  onQueryChange: (q: string) => void;
  onSelectTerm: (term: TermEntry) => void;
  onSubmitSearch: (q: string) => void;
  onSelectCategory: (cat: CategoryName) => void;
  onBrowseAll: () => void;
  onOpenReadingTutor: () => void;
  onOpenAiTutor: () => void;
  onOpenStudyList: () => void;
  onGenerateWithAi: (q: string) => void;
  onToggleSave: (term: TermEntry) => void;
  onSpeak: (text: string, id: string) => void;
  onClearRecent: () => void;
}

export function LandingPage({
  t,
  lang,
  query,
  allTerms,
  termOfDay,
  recentTerms,
  savedIds,
  speakingId,
  audioWarning,
  generating,
  onQueryChange,
  onSelectTerm,
  onSubmitSearch,
  onSelectCategory,
  onBrowseAll,
  onOpenReadingTutor,
  onOpenAiTutor,
  onOpenStudyList,
  onGenerateWithAi,
  onToggleSave,
  onSpeak,
  onClearRecent,
}: LandingPageProps) {
  return (
    <div>
      {/* Focused Hero with Prominent Central Search Bar */}
      <section className="border-b border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-3xl space-y-5">
            <p className="text-sm font-semibold text-[#1769AA] dark:text-[#38BDF8]">
              {t.heroKicker}
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#123B5D] dark:text-white text-balance leading-[1.12]">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#435568] dark:text-[#CBD5E1] leading-relaxed max-w-2xl">
              {t.heroSubtitle}
            </p>

            {/* Central Autocomplete Search */}
            <div className="pt-3 space-y-2.5">
              <SearchOverlayBar
                query={query}
                allTerms={allTerms}
                t={t}
                generating={generating}
                size="hero"
                onQueryChange={onQueryChange}
                onSelectTerm={onSelectTerm}
                onSubmitSearch={onSubmitSearch}
                onGenerateWithAi={onGenerateWithAi}
              />
              <p className="text-xs text-[#526377] dark:text-[#94A3B8]">
                Try searching for{' '}
                {['subway', 'كَتَبَ', 'kobri', 'hospital'].map((sample, idx) => (
                  <span key={sample}>
                    {idx > 0 && ' · '}
                    <button
                      type="button"
                      onClick={() => onSubmitSearch(sample)}
                      className="font-medium text-[#1769AA] dark:text-[#38BDF8] hover:underline"
                    >
                      {sample}
                    </button>
                  </span>
                ))}
              </p>
            </div>

            {/* Direct Navigation to Educational Features */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenReadingTutor}
                className="h-10 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Arabic Reading Tutor</span>
              </button>
              <button
                type="button"
                onClick={onBrowseAll}
                className="h-10 px-4 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-[#EAF4FF]/70 dark:bg-[#1A2B40] text-[#123B5D] dark:text-white hover:border-[#1769AA] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
                <span>{t.navBrowse}</span>
              </button>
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
      </section>

      {/* Vocabulary Categories (Clean educational focus without distracting counters) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#123B5D] dark:text-white">
              {t.categoriesHeading}
            </h2>
            <p className="text-sm text-[#526377] dark:text-[#94A3B8] mt-1">
              Choose a domain to browse curated English, Standard Arabic, transliteration, and Egyptian expressions.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseAll}
            className="text-sm font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1 self-start sm:self-auto shrink-0"
          >
            <span>Open full glossary</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {CATEGORY_LIST.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.name] || BookOpen;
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
                onClick={() => onSelectCategory(cat.name)}
                className="group rounded-xl p-5 text-start transition-all duration-150 hover:-translate-y-0.5 flex flex-col justify-between gap-4 w-full bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] hover:border-[#1769AA] dark:hover:border-[#38BDF8]"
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

                <div className="pt-3 border-t border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] w-full">
                  <span>Explore vocabulary</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Learning Features */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl p-5 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#1769AA] dark:text-[#38BDF8] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#123B5D] dark:text-white">
                AI Arabic Reading Companion
              </h3>
              <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
                Read classical & modern texts or upload Arabic PDFs and scanned pages with English grammar breakdowns and pronunciation coaching.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenReadingTutor}
              className="text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80] hover:underline inline-flex items-center gap-1 self-start"
            >
              <span>Open Reading Tutor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-xl p-5 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#1769AA] dark:text-[#38BDF8] flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#123B5D] dark:text-white">
                Standard vs. Egyptian Comparison
              </h3>
              <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
                Understand where formal Standard Arabic (Fusha) diverges from everyday Egyptian speech, with roots, plurals, and verb patterns.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAiTutor}
              className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1 self-start"
            >
              <span>Ask the Study Tutor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-xl p-5 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#1769AA] dark:text-[#38BDF8] flex items-center justify-center">
                <Bookmark className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#123B5D] dark:text-white">
                Personal Study Collection
              </h3>
              <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
                Bookmark difficult vocabulary as you study, listen to Arabic pronunciation aloud, and build your personal review list.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenStudyList}
              className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1 self-start"
            >
              <span>View Study List</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Featured Word of the Day Spotlight */}
      {termOfDay && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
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
                  onClick={() => onSelectTerm(termOfDay)}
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
                  <p className="text-sm italic text-[#526377] dark:text-[#94A3B8]" dir="ltr">
                    {termOfDay.transliteration}
                  </p>
                </button>

                {termOfDay.egyptian_arabic && (
                  <p className="text-xs text-[#1769AA] dark:text-[#38BDF8] font-medium">
                    Egyptian:{' '}
                    <span className="font-arabic font-bold" dir="rtl">
                      {termOfDay.egyptian_arabic}
                    </span>{' '}
                    {termOfDay.egyptian_transliteration
                      ? `(${termOfDay.egyptian_transliteration})`
                      : ''}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onSpeak(termOfDay.arabic_term, `totd-${termOfDay.id}`)}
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
                    onClick={() => onToggleSave(termOfDay)}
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
                  <button
                    type="button"
                    onClick={() => onSelectTerm(termOfDay)}
                    className="h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:border-[#1769AA] inline-flex items-center gap-1"
                  >
                    <span>{t.inspectDetails}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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

      {/* Recently Viewed (if any) */}
      {recentTerms.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
          <div className="flex items-end justify-between gap-4 mb-5">
            <h2 className="text-xl font-bold tracking-tight text-[#123B5D] dark:text-white">
              {t.recentHeading}
            </h2>
            <button
              type="button"
              onClick={onClearRecent}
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
                onClick={() => onSelectTerm(item)}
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
    </div>
  );
}

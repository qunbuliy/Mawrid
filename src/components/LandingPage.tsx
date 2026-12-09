import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Globe,
  Layers,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { SPECIALIZED_DISCIPLINES, SPECIALIZED_SEED_TERMS } from '../data/disciplinesData.ts';
import { UIStrings } from '../data/i18n.ts';
import { CategoryRecord, InterfaceLang, TermEntry } from '../types/glossary.ts';
import { getDisciplineIcon } from '../utils/icons.ts';
import { SearchOverlayBar } from './SearchOverlayBar.tsx';

interface LandingPageProps {
  t: UIStrings;
  lang: InterfaceLang;
  query: string;
  allTerms: TermEntry[];
  categories: CategoryRecord[];
  termOfDay: TermEntry | undefined;
  recentTerms: TermEntry[];
  savedIds: string[];
  speakingId: string | null;
  audioWarning: string | null;
  generating: boolean;
  onQueryChange: (q: string) => void;
  onSelectTerm: (term: TermEntry) => void;
  onSubmitSearch: (q: string) => void;
  onSelectCategorySlug: (slug: string) => void;
  onNavigateCategories: () => void;
  onBrowseAll: () => void;
  onOpenReadingTutor: () => void;
  onGenerateWithAi: (q: string) => void;
  onToggleSave: (term: TermEntry) => void;
  onSpeak: (text: string, id: string) => void;
  onClearRecent: () => void;
}

const FEATURED_TERM_IDS = new Set([
  'spec-med-1',
  'spec-hlth-1',
  'spec-tech-1',
  'spec-law-1',
  'spec-eco-1',
  'spec-pol-1',
  'spec-edu-1',
  'spec-eng-1',
  'spec-isl-1',
]);

export function LandingPage({
  t,
  lang,
  query,
  allTerms,
  categories,
  termOfDay,
  recentTerms,
  savedIds,
  speakingId,
  audioWarning,
  generating,
  onQueryChange,
  onSelectTerm,
  onSubmitSearch,
  onSelectCategorySlug,
  onNavigateCategories,
  onBrowseAll,
  onOpenReadingTutor,
  onGenerateWithAi,
  onToggleSave,
  onSpeak,
  onClearRecent,
}: LandingPageProps) {
  const displayCategories = categories.length > 0 ? categories : SPECIALIZED_DISCIPLINES;

  const popularSpecializedTerms = (() => {
    const fromDb = allTerms.filter((item) => FEATURED_TERM_IDS.has(item.id));
    if (fromDb.length >= 6) return fromDb.slice(0, 6);
    return SPECIALIZED_SEED_TERMS.filter((item) => FEATURED_TERM_IDS.has(item.id)).slice(0, 6);
  })();

  return (
    <div>
      {/* Academic Hero with Prominent Central Search */}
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

            {/* Central Search Bar */}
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
                Example terminology queries:{' '}
                {['Epidemiology', 'التشفير', 'Thermodynamique', 'Fiscal policy'].map((sample, idx) => (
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

            {/* Clean Primary Navigation CTAs */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onNavigateCategories}
                className="h-10 px-4 rounded-xl bg-[#1769AA] hover:bg-[#123B5D] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Layers className="w-4 h-4" />
                <span>{t.navDisciplines}</span>
              </button>
              <button
                type="button"
                onClick={onBrowseAll}
                className="h-10 px-4 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-[#EAF4FF]/70 dark:bg-[#1A2B40] text-[#123B5D] dark:text-white hover:border-[#1769AA] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
                <span>{t.navBrowse}</span>
              </button>
              <button
                type="button"
                onClick={onOpenReadingTutor}
                className="h-10 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t.navReader}</span>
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

      {/* Brief Academic Value Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl p-5 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#123B5D] dark:text-white">
              <Layers className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
              <span>{t.whyMawridPoint1Title}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
              {t.whyMawridPoint1Desc}
            </p>
          </div>
          <div className="rounded-xl p-5 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#123B5D] dark:text-white">
              <Globe className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
              <span>{t.whyMawridPoint2Title}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
              {t.whyMawridPoint2Desc}
            </p>
          </div>
          <div className="rounded-xl p-5 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#123B5D] dark:text-white">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
              <span>{t.whyMawridPoint3Title}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
              {t.whyMawridPoint3Desc}
            </p>
          </div>
        </div>
      </section>

      {/* Featured Terminology Categories (10 Academic Disciplines) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#123B5D] dark:text-white">
              {t.categoriesHeading}
            </h2>
            <p className="text-sm text-[#526377] dark:text-[#94A3B8] mt-1">
              Explore subject-classified terminology across specialised fields of scholarship and practice.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateCategories}
            className="text-sm font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1 self-start sm:self-auto shrink-0"
          >
            <span>{t.viewAllDisciplines}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {displayCategories.map((cat) => {
            const Icon = getDisciplineIcon(cat.icon);
            const catTitle =
              lang === 'ar'
                ? cat.name_ar
                : lang === 'fr' && cat.name_fr
                ? cat.name_fr
                : lang === 'es' && cat.name_es
                ? cat.name_es
                : cat.name_en;
            const catDesc = lang === 'ar' ? cat.description_ar : cat.description_en;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategorySlug(cat.slug)}
                className="group rounded-xl p-5 text-start transition-all duration-150 hover:-translate-y-0.5 flex flex-col justify-between gap-4 w-full bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] hover:border-[#1769AA] dark:hover:border-[#38BDF8]"
              >
                <div className="flex items-start justify-between gap-3 w-full">
                  <div className="w-10 h-10 rounded-lg bg-[#EAF4FF] dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] flex items-center justify-center text-[#1769AA] dark:text-[#38BDF8] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className="font-arabic text-base font-semibold text-[#1769AA] dark:text-[#38BDF8] text-end"
                    dir="rtl"
                  >
                    {cat.name_ar}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-[#123B5D] dark:text-white group-hover:text-[#1769AA] dark:group-hover:text-[#38BDF8] transition-colors">
                    {catTitle}
                  </h3>
                  <p className="mt-1 text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed line-clamp-2">
                    {catDesc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] w-full">
                  <span>Explore discipline</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular Specialised Terminology */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#123B5D] dark:text-white">
              {t.popularTermsHeading}
            </h2>
            <p className="text-sm text-[#526377] dark:text-[#94A3B8] mt-1">
              Verified cross-lingual academic concepts with definitions, usage examples, and citations.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseAll}
            className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>{t.navBrowse}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {popularSpecializedTerms.map((term) => (
            <button
              key={term.id}
              type="button"
              onClick={() => onSelectTerm(term)}
              className="group rounded-xl p-5 text-start bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] hover:border-[#1769AA] dark:hover:border-[#38BDF8] transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[#526377] dark:text-[#94A3B8]">
                  {term.discipline || term.category} · {term.subcategory}
                </div>
                <p
                  className="font-arabic text-2xl font-bold text-[#1769AA] dark:text-[#38BDF8] leading-snug"
                  dir="rtl"
                >
                  {term.arabic_term}
                </p>
                <h3 className="text-base font-bold text-[#123B5D] dark:text-white group-hover:text-[#1769AA] dark:group-hover:text-[#38BDF8] transition-colors">
                  {term.english_term}
                </h3>
                {term.multilingual_equivalents && (
                  <p className="text-xs text-[#526377] dark:text-[#94A3B8]" dir="ltr">
                    {[
                      term.multilingual_equivalents.fr ? `FR: ${term.multilingual_equivalents.fr}` : '',
                      term.multilingual_equivalents.es ? `ES: ${term.multilingual_equivalents.es}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
                <p className="text-xs sm:text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed line-clamp-2 pt-1">
                  {term.definition_en}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                <span>{t.inspectDetails}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Term of the Day Spotlight */}
      {termOfDay && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
          <div className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#D6E4F0] dark:border-[#233852]">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1769AA] dark:text-[#38BDF8]">
                <BookOpen className="w-4 h-4" />
                <span>{t.totdLabel}</span>
              </div>
              <div className="text-xs font-medium text-[#526377] dark:text-[#94A3B8]">
                {termOfDay.discipline || termOfDay.category} · {termOfDay.subcategory || 'General'} ·{' '}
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

      {/* Recently Viewed */}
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
                  {item.discipline || item.category}
                  {item.subcategory ? ` · ${item.subcategory}` : ''}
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

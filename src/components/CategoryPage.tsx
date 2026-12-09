import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Filter, Loader2, Search } from 'lucide-react';
import { SPECIALIZED_DISCIPLINES } from '../data/disciplinesData.ts';
import { UIStrings } from '../data/i18n.ts';
import { fetchCategoryBySlug, fetchTermsFiltered, searchTermsTiered } from '../services/api.ts';
import {
  CategoryRecord,
  InterfaceLang,
  SearchLanguageScope,
  TermEntry,
  TieredSearchResult,
} from '../types/glossary.ts';
import { getDisciplineIcon } from '../utils/icons.ts';
import { TermCard } from './TermCard.tsx';

interface CategoryPageProps {
  t: UIStrings;
  lang: InterfaceLang;
  categorySlug: string | null;
  categories: CategoryRecord[];
  savedIds: string[];
  speakingId: string | null;
  onSelectCategorySlug: (slug: string) => void;
  onBackHome: () => void;
  onNavigateCategories: () => void;
  onToggleSave: (term: TermEntry) => void;
  onSpeak: (text: string, id: string) => void;
  onInspectTerm: (term: TermEntry) => void;
}

const ITEMS_PER_PAGE = 24;

export function CategoryPage({
  t,
  lang,
  categorySlug,
  categories,
  savedIds,
  speakingId,
  onSelectCategorySlug,
  onBackHome,
  onNavigateCategories,
  onToggleSave,
  onSpeak,
  onInspectTerm,
}: CategoryPageProps) {
  const displayCategories = categories.length > 0 ? categories : SPECIALIZED_DISCIPLINES;

  const [categoryMeta, setCategoryMeta] = useState<CategoryRecord | null>(null);
  const [loadingCat, setLoadingCat] = useState(false);
  const [notFoundCat, setNotFoundCat] = useState(false);

  const [subfilter, setSubfilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [languageScope, setLanguageScope] = useState<SearchLanguageScope>('all');
  const [page, setPage] = useState(1);

  const [terms, setTerms] = useState<TermEntry[]>([]);
  const [totalTerms, setTotalTerms] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [tieredResult, setTieredResult] = useState<TieredSearchResult | null>(null);
  const [loadingTerms, setLoadingTerms] = useState(false);

  // Resolve category metadata whenever categorySlug changes
  useEffect(() => {
    setSubfilter('');
    setSearchQuery('');
    setPage(1);
    setTieredResult(null);

    if (!categorySlug) {
      setCategoryMeta(null);
      setNotFoundCat(false);
      return;
    }

    const cached = displayCategories.find(
      (c) => c.slug === categorySlug || c.id === categorySlug
    );
    if (cached) {
      setCategoryMeta(cached);
      setNotFoundCat(false);
    }

    let cancelled = false;
    setLoadingCat(!cached);
    fetchCategoryBySlug(categorySlug)
      .then((res) => {
        if (!cancelled) {
          setCategoryMeta(res.category);
          setNotFoundCat(false);
        }
      })
      .catch(() => {
        if (!cancelled && !cached) {
          setNotFoundCat(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingCat(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categorySlug]);

  // Fetch terms for this specialized discipline (paginated or 3-tier search)
  useEffect(() => {
    if (!categoryMeta) return;
    let cancelled = false;
    setLoadingTerms(true);

    const trimmedQ = searchQuery.trim();
    if (trimmedQ) {
      const timer = window.setTimeout(() => {
        searchTermsTiered({
          q: trimmedQ,
          discipline: categoryMeta.name_en,
          subcategory: subfilter || undefined,
          language: languageScope,
          termScope: 'specialized',
          limit: 24,
        })
          .then((res) => {
            if (!cancelled) setTieredResult(res);
          })
          .finally(() => {
            if (!cancelled) setLoadingTerms(false);
          });
      }, 150);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    setTieredResult(null);
    fetchTermsFiltered({
      discipline: categoryMeta.name_en,
      subcategory: subfilter || undefined,
      termScope: 'specialized',
      page,
      limit: ITEMS_PER_PAGE,
      sortBy: 'english',
      sortOrder: 'asc',
    })
      .then((res) => {
        if (!cancelled) {
          setTerms(res.terms);
          setTotalTerms(res.total);
          setTotalPages(res.totalPages);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingTerms(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoryMeta, subfilter, searchQuery, languageScope, page]);

  // View 1: All Disciplines Directory (/categories)
  if (!categorySlug) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="h-9 px-3.5 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] hover:border-[#1769AA] text-xs font-semibold text-[#123B5D] dark:text-[#60A5FA] inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
        </div>

        <div className="space-y-2 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-[#123B5D] dark:text-white">
            {t.categoriesHeading}
          </h1>
          <p className="text-sm sm:text-base text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
            Browse verified multilingual terminology organized by academic and professional field.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {displayCategories.map((cat) => {
            const Icon = getDisciplineIcon(cat.icon);
            const title =
              lang === 'ar'
                ? cat.name_ar
                : lang === 'fr' && cat.name_fr
                ? cat.name_fr
                : lang === 'es' && cat.name_es
                ? cat.name_es
                : cat.name_en;
            const desc = lang === 'ar' ? cat.description_ar : cat.description_en;

            return (
              <div
                key={cat.id}
                className="rounded-2xl p-6 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] flex flex-col justify-between gap-4 hover:border-[#1769AA] dark:hover:border-[#38BDF8] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#EAF4FF] dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] flex items-center justify-center text-[#1769AA] dark:text-[#38BDF8] shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className="font-arabic text-xl font-bold text-[#1769AA] dark:text-[#38BDF8]"
                      dir="rtl"
                    >
                      {cat.name_ar}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#123B5D] dark:text-white">{title}</h2>
                    {(cat.name_fr || cat.name_es) && (
                      <p className="text-xs text-[#526377] dark:text-[#94A3B8] mt-0.5">
                        {[cat.name_fr, cat.name_es].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed mt-2">
                      {desc}
                    </p>
                  </div>

                  {cat.subcategories.length > 0 && (
                    <p className="text-xs text-[#526377] dark:text-[#94A3B8]">
                      {cat.subcategories.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onSelectCategorySlug(cat.slug)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline"
                  >
                    <span>Explore {cat.name_en}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (loadingCat && !categoryMeta) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center justify-center gap-3 text-sm text-[#526377] dark:text-[#94A3B8]">
        <Loader2 className="w-7 h-7 animate-spin text-[#1769AA] dark:text-[#38BDF8]" />
        <span>Loading discipline terminology...</span>
      </div>
    );
  }

  if (notFoundCat || !categoryMeta) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <div className="rounded-2xl p-8 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-4">
          <h1 className="text-xl font-bold text-[#123B5D] dark:text-white">
            Discipline not found
          </h1>
          <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
            The requested subject area could not be found. Browse all specialised disciplines below.
          </p>
          <button
            type="button"
            onClick={onNavigateCategories}
            className="h-10 px-5 rounded-xl bg-[#1769AA] hover:bg-[#123B5D] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backToDisciplines}</span>
          </button>
        </div>
      </div>
    );
  }

  const Icon = getDisciplineIcon(categoryMeta.icon);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#526377] dark:text-[#94A3B8]">
          <button
            type="button"
            onClick={onNavigateCategories}
            className="h-9 px-3.5 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] hover:border-[#1769AA] font-semibold text-[#123B5D] dark:text-[#60A5FA] inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.backToDisciplines}</span>
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#123B5D] dark:text-white">{categoryMeta.name_en}</span>
        </div>
      </div>

      {/* Discipline Banner */}
      <div className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#EAF4FF] dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] flex items-center justify-center text-[#1769AA] dark:text-[#38BDF8] shrink-0">
              <Icon className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p
                className="font-arabic text-2xl sm:text-3xl font-bold text-[#1769AA] dark:text-[#38BDF8]"
                dir="rtl"
              >
                {categoryMeta.name_ar}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#123B5D] dark:text-white">
                {categoryMeta.name_en}
              </h1>
              {(categoryMeta.name_fr || categoryMeta.name_es) && (
                <p className="text-xs sm:text-sm text-[#526377] dark:text-[#94A3B8]">
                  {[categoryMeta.name_fr, categoryMeta.name_es].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
            {categoryMeta.description_en}
          </p>
          <p className="font-arabic text-base text-[#123B5D] dark:text-white leading-relaxed" dir="rtl">
            {categoryMeta.description_ar}
          </p>
        </div>

        {/* Discipline Search & Language Filter */}
        <div className="pt-3 border-t border-[#D6E4F0] dark:border-[#233852] flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder={`Search within ${categoryMeta.name_en}...`}
              className="w-full h-10 ps-10 pe-4 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-sm focus:outline-none focus:border-[#1769AA]"
            />
          </div>
          <select
            aria-label={t.languageFilterLabel}
            value={languageScope}
            onChange={(e) => setLanguageScope(e.target.value as SearchLanguageScope)}
            className="h-10 px-3 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-xs font-medium"
          >
            <option value="all">{t.langAll}</option>
            <option value="en">{t.langEnglish}</option>
            <option value="ar">{t.langArabic}</option>
            <option value="fr">{t.langFrench}</option>
            <option value="es">{t.langSpanish}</option>
          </select>
        </div>

        {/* Subcategory Filter Buttons */}
        {categoryMeta.subcategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] inline-flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>{t.subcategoryFilter}:</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setSubfilter('');
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                subfilter === ''
                  ? 'bg-[#123B5D] text-white dark:bg-[#38BDF8] dark:text-[#0D1622]'
                  : 'bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#435568] dark:text-[#CBD5E1]'
              }`}
            >
              {t.allSubcategories}
            </button>
            {categoryMeta.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => {
                  setSubfilter(subfilter === sub ? '' : sub);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  subfilter === sub
                    ? 'bg-[#123B5D] text-white dark:bg-[#38BDF8] dark:text-[#0D1622]'
                    : 'bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#435568] dark:text-[#CBD5E1]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Area */}
      {loadingTerms ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#526377] dark:text-[#94A3B8]">
          <Loader2 className="w-5 h-5 animate-spin text-[#1769AA]" />
          <span>Loading terminology...</span>
        </div>
      ) : tieredResult ? (
        <div className="space-y-6">
          {tieredResult.noExactMatch && (
            <div className="rounded-xl p-4 bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900 text-sm text-amber-900 dark:text-amber-200">
              {t.noExactMatchMsg}
            </div>
          )}

          {tieredResult.exactMatches.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#123B5D] dark:text-white">
                {t.exactMatchesHeading}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {tieredResult.exactMatches.map((term) => (
                  <TermCard
                    key={term.id}
                    term={term}
                    t={t}
                    isSaved={savedIds.includes(term.id)}
                    speakingId={speakingId}
                    onToggleSave={onToggleSave}
                    onSpeak={onSpeak}
                    onInspect={onInspectTerm}
                  />
                ))}
              </div>
            </section>
          )}

          {tieredResult.relatedTerms.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#123B5D] dark:text-white">
                {t.relatedTermsHeading}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {tieredResult.relatedTerms.map((term) => (
                  <TermCard
                    key={term.id}
                    term={term}
                    t={t}
                    isSaved={savedIds.includes(term.id)}
                    speakingId={speakingId}
                    onToggleSave={onToggleSave}
                    onSpeak={onSpeak}
                    onInspect={onInspectTerm}
                  />
                ))}
              </div>
            </section>
          )}

          {tieredResult.suggestedTerms.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#123B5D] dark:text-white">
                {t.suggestedTermsHeading}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {tieredResult.suggestedTerms.map((term) => (
                  <TermCard
                    key={term.id}
                    term={term}
                    t={t}
                    isSaved={savedIds.includes(term.id)}
                    speakingId={speakingId}
                    onToggleSave={onToggleSave}
                    onSpeak={onSpeak}
                    onInspect={onInspectTerm}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : terms.length > 0 ? (
        <>
          <div className="flex items-center justify-between text-xs text-[#526377] dark:text-[#94A3B8]">
            <span>
              {totalTerms} specialised {t.showingCount}
              {subfilter ? ` in ${subfilter}` : ''}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {terms.map((term) => (
              <TermCard
                key={term.id}
                term={term}
                t={t}
                isSaved={savedIds.includes(term.id)}
                speakingId={speakingId}
                onToggleSave={onToggleSave}
                onSpeak={onSpeak}
                onInspect={onInspectTerm}
              />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label="Previous page"
                className="h-10 px-3.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] disabled:opacity-40 inline-flex items-center gap-1 text-sm font-medium"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm font-medium tabular-nums text-[#435568] dark:text-[#CBD5E1]">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label="Next page"
                className="h-10 px-3.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] disabled:opacity-40 inline-flex items-center gap-1 text-sm font-medium"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl p-8 text-center bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-2">
          <p className="text-base font-bold text-[#123B5D] dark:text-white">
            No specialised terms found in this filter
          </p>
          <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
            Try clearing the subcategory filter or searching across all subject areas.
          </p>
        </div>
      )}
    </div>
  );
}

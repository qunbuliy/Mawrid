import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { SPECIALIZED_DISCIPLINES } from '../data/disciplinesData.ts';
import { UIStrings } from '../data/i18n.ts';
import { searchTermsTiered } from '../services/api.ts';
import {
  CategoryName,
  CategoryRecord,
  SearchLanguageScope,
  TermEntry,
  TermScope,
  TieredSearchResult,
} from '../types/glossary.ts';
import { AttributeFilter } from '../utils/router.ts';
import { SearchOverlayBar } from './SearchOverlayBar.tsx';
import { TermCard } from './TermCard.tsx';

interface GlossaryPageProps {
  t: UIStrings;
  allTerms: TermEntry[];
  categories: CategoryRecord[];
  filteredTerms: TermEntry[];
  paginatedTerms: TermEntry[];
  query: string;
  activeCategory: CategoryName | '';
  activeSubcategory: string;
  languageScope: SearchLanguageScope;
  termScope: TermScope | 'all';
  attributeFilter: AttributeFilter;
  currentPage: number;
  totalPages: number;
  savedIds: string[];
  speakingId: string | null;
  generating: boolean;
  generateError: string | null;
  loadingDb: boolean;
  onBackHome: () => void;
  onQueryChange: (q: string) => void;
  onSelectCategory: (cat: CategoryName | '') => void;
  onSelectSubcategory: (sub: string) => void;
  onSetLanguageScope: (lang: SearchLanguageScope) => void;
  onSetTermScope: (scope: TermScope | 'all') => void;
  onSetAttributeFilter: (f: AttributeFilter) => void;
  onSetPage: (page: number) => void;
  onToggleSave: (term: TermEntry) => void;
  onSpeak: (text: string, id: string) => void;
  onInspectTerm: (term: TermEntry) => void;
  onGenerateTerm: (query: string) => void;
}

export function GlossaryPage({
  t,
  allTerms,
  categories,
  filteredTerms,
  paginatedTerms,
  query,
  activeCategory,
  activeSubcategory,
  languageScope,
  termScope,
  attributeFilter,
  currentPage,
  totalPages,
  savedIds,
  speakingId,
  generating,
  generateError,
  loadingDb,
  onBackHome,
  onQueryChange,
  onSelectCategory,
  onSelectSubcategory,
  onSetLanguageScope,
  onSetTermScope,
  onSetAttributeFilter,
  onSetPage,
  onToggleSave,
  onSpeak,
  onInspectTerm,
  onGenerateTerm,
}: GlossaryPageProps) {
  const disciplineList = categories.length > 0 ? categories : SPECIALIZED_DISCIPLINES;
  const currentCatMeta = disciplineList.find((c) => c.name_en === activeCategory);

  const [tieredResult, setTieredResult] = useState<TieredSearchResult | null>(null);
  const [loadingSearch, setLoadingSearch] = useState(false);

  const hasActiveSearchQuery = query.trim().length > 0;

  // Execute server 3-tier search whenever a search query is entered
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setTieredResult(null);
      setLoadingSearch(false);
      return;
    }

    let cancelled = false;
    setLoadingSearch(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await searchTermsTiered({
          q,
          discipline: activeCategory || undefined,
          subcategory: activeSubcategory || undefined,
          language: languageScope,
          termScope,
          limit: 24,
        });
        if (!cancelled) {
          setTieredResult(res);
        }
      } catch {
        if (!cancelled) {
          setTieredResult(null);
        }
      } finally {
        if (!cancelled) setLoadingSearch(false);
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, activeCategory, activeSubcategory, languageScope, termScope]);

  const anyFilterActive = Boolean(
    query.trim() ||
      activeCategory ||
      activeSubcategory ||
      attributeFilter !== 'all' ||
      languageScope !== 'all' ||
      termScope !== 'all'
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header & Central Search Controls */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="h-9 px-3.5 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] hover:border-[#1769AA] text-xs font-semibold text-[#123B5D] dark:text-[#60A5FA] inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          {anyFilterActive && (
            <button
              type="button"
              onClick={() => {
                onQueryChange('');
                onSelectCategory('');
                onSelectSubcategory('');
                onSetLanguageScope('all');
                onSetTermScope('all');
                onSetAttributeFilter('all');
                onSetPage(1);
              }}
              className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#123B5D] dark:text-white">
              {activeCategory || t.glossaryHeading}
            </h1>
            <p className="text-sm text-[#526377] dark:text-[#94A3B8] mt-1">
              {activeSubcategory ? `${activeSubcategory} · ` : ''}
              {hasActiveSearchQuery
                ? `Searching “${query.trim()}” across ${
                    languageScope === 'all' ? 'all languages' : languageScope.toUpperCase()
                  }`
                : loadingDb && filteredTerms.length === 0
                ? 'Loading terminology database...'
                : `${filteredTerms.length} ${t.showingCount}`}
            </p>
          </div>

          <div className="w-full lg:max-w-lg space-y-2">
            <SearchOverlayBar
              query={query}
              allTerms={allTerms}
              t={t}
              language={languageScope}
              discipline={activeCategory || undefined}
              generating={generating}
              size="compact"
              onQueryChange={(nextQ) => {
                onQueryChange(nextQ);
                onSetPage(1);
              }}
              onSelectTerm={onInspectTerm}
              onSubmitSearch={(nextQ) => {
                onQueryChange(nextQ);
                onSetPage(1);
              }}
              onGenerateWithAi={onGenerateTerm}
            />
          </div>
        </div>
      </div>

      {/* Subject Area, Language Scope & Scope Filter Bar */}
      <div className="rounded-xl p-4 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="glossary-lang-scope"
              className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8]"
            >
              {t.languageFilterLabel}:
            </label>
            <select
              id="glossary-lang-scope"
              value={languageScope}
              onChange={(e) => {
                onSetLanguageScope(e.target.value as SearchLanguageScope);
                onSetPage(1);
              }}
              className="h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-xs font-medium"
            >
              <option value="all">{t.langAll}</option>
              <option value="en">{t.langEnglish}</option>
              <option value="ar">{t.langArabic}</option>
              <option value="fr">{t.langFrench}</option>
              <option value="es">{t.langSpanish}</option>
              <option value="egyptian">{t.langEgyptian}</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => {
                onSetTermScope('all');
                onSetPage(1);
              }}
              className={`h-9 px-3 rounded-lg font-medium transition-colors ${
                termScope === 'all'
                  ? 'bg-[#1769AA] text-white'
                  : 'bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
              }`}
            >
              {t.scopeFilterAll}
            </button>
            <button
              type="button"
              onClick={() => {
                onSetTermScope('specialized');
                onSetPage(1);
              }}
              className={`h-9 px-3 rounded-lg font-medium transition-colors ${
                termScope === 'specialized'
                  ? 'bg-[#1769AA] text-white'
                  : 'bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
              }`}
            >
              {t.scopeFilterSpecialized}
            </button>
          </div>

          {!hasActiveSearchQuery && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs ms-auto">
              {(
                [
                  { id: 'all', label: t.filterAll },
                  { id: 'egyptian', label: t.filterHasEgyptian },
                  { id: 'plural', label: t.filterHasPlural },
                  { id: 'verb', label: t.filterHasVerb },
                  { id: 'needs_review', label: t.filterNeedsReview },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    onSetAttributeFilter(
                      f.id === 'all' ? 'all' : attributeFilter === f.id ? 'all' : f.id
                    );
                    onSetPage(1);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                    attributeFilter === f.id
                      ? 'bg-[#123B5D] text-white dark:bg-[#38BDF8] dark:text-[#0D1622]'
                      : 'bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Academic Discipline Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#D6E4F0] dark:border-[#233852]">
          <button
            type="button"
            onClick={() => onSelectCategory('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeCategory === ''
                ? 'bg-[#1769AA] text-white shadow-xs'
                : 'bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
            }`}
          >
            {t.allCategories}
          </button>
          {disciplineList.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.name_en)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                activeCategory === cat.name_en
                  ? 'bg-[#1769AA] text-white shadow-xs'
                  : 'bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
              }`}
            >
              {cat.name_en}
            </button>
          ))}
        </div>

        {/* Subcategory Filter Buttons */}
        {currentCatMeta && currentCatMeta.subcategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] inline-flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>{t.subcategoryFilter}:</span>
            </span>
            <button
              type="button"
              onClick={() => {
                onSelectSubcategory('');
                onSetPage(1);
              }}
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
                onClick={() => {
                  onSelectSubcategory(activeSubcategory === sub ? '' : sub);
                  onSetPage(1);
                }}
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
      </div>

      {/* Mode 1: Strict 3-Tier Search Results (when user entered a query) */}
      {hasActiveSearchQuery ? (
        loadingSearch && !tieredResult ? (
          <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#526377] dark:text-[#94A3B8]">
            <Loader2 className="w-5 h-5 animate-spin text-[#1769AA]" />
            <span>Searching Mawrid terminology database...</span>
          </div>
        ) : tieredResult ? (
          <div className="space-y-8">
            {/* Explicit Notice if no exact match was found (e.g. searching "Woman" -> Businesswoman in Related Terms) */}
            {tieredResult.noExactMatch ? (
              <div
                role="status"
                className="rounded-xl p-4 sm:p-5 bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900 flex items-start gap-3 text-sm text-amber-950 dark:text-amber-200"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <div className="space-y-1">
                  <p className="font-semibold">{t.noExactMatchMsg}</p>
                  {tieredResult.relatedTerms.length === 0 && tieredResult.suggestedTerms.length === 0 && (
                    <p className="text-xs text-amber-800 dark:text-amber-300">
                      Try searching in another language, removing subject filters, or generating a new scholarly entry below.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] dark:text-[#4ADE80]" />
                  <h2 className="text-xl font-bold text-[#123B5D] dark:text-white">
                    {t.exactMatchesHeading} ({tieredResult.exactMatches.length})
                  </h2>
                </div>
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

            {/* Tier 2: Related Terms */}
            {tieredResult.relatedTerms.length > 0 && (
              <section className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#123B5D] dark:text-white">
                    {t.relatedTermsHeading}
                  </h2>
                  <p className="text-xs text-[#526377] dark:text-[#94A3B8] mt-0.5">
                    Compound expressions, partial matches, or related concepts associated with “{tieredResult.query}”.
                  </p>
                </div>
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

            {/* Tier 3: Suggested Terminology */}
            {tieredResult.suggestedTerms.length > 0 && (
              <section className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#123B5D] dark:text-white">
                    {t.suggestedTermsHeading}
                  </h2>
                  <p className="text-xs text-[#526377] dark:text-[#94A3B8] mt-0.5">
                    Closely spelled or domain-adjacent terminology you may find relevant.
                  </p>
                </div>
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

            {/* Optional AI Entry Creation CTA */}
            {generateError && (
              <div
                role="alert"
                className="rounded-lg p-3 text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300"
              >
                {generateError}
              </div>
            )}

            <div className="rounded-xl p-4 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                Need a verified scholarly entry created specifically for “
                <span className="font-semibold text-[#123B5D] dark:text-white">
                  {query.trim()}
                </span>
                ”?
              </p>
              <button
                type="button"
                disabled={generating}
                onClick={() => onGenerateTerm(query)}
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
          </div>
        ) : null
      ) : paginatedTerms.length > 0 ? (
        /* Mode 2: Browse Directory Pagination (when query box is empty) */
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedTerms.map((term) => (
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
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => {
                  onSetPage(Math.max(1, currentPage - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label="Previous page"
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
                onClick={() => {
                  onSetPage(Math.min(totalPages, currentPage + 1));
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
        <div className="rounded-2xl p-8 sm:p-10 text-center bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-4">
          <h2 className="text-lg font-bold text-[#123B5D] dark:text-white">
            {t.noResultsTitle}
          </h2>
          <p className="text-sm text-[#435568] dark:text-[#CBD5E1] max-w-md mx-auto">
            {t.noResultsDesc}
          </p>
        </div>
      )}
    </div>
  );
}

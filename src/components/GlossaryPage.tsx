import { ArrowLeft, ChevronLeft, ChevronRight, Filter, Loader2, Sparkles } from 'lucide-react';
import { CATEGORY_LIST } from '../data/glossaryData.ts';
import { UIStrings } from '../data/i18n.ts';
import { CategoryName, TermEntry } from '../types/glossary.ts';
import { AttributeFilter } from '../utils/router.ts';
import { SearchOverlayBar } from './SearchOverlayBar.tsx';
import { TermCard } from './TermCard.tsx';

interface GlossaryPageProps {
  t: UIStrings;
  allTerms: TermEntry[];
  filteredTerms: TermEntry[];
  paginatedTerms: TermEntry[];
  query: string;
  activeCategory: CategoryName | '';
  activeSubcategory: string;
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
  filteredTerms,
  paginatedTerms,
  query,
  activeCategory,
  activeSubcategory,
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
  onSetAttributeFilter,
  onSetPage,
  onToggleSave,
  onSpeak,
  onInspectTerm,
  onGenerateTerm,
}: GlossaryPageProps) {
  const currentCatMeta = CATEGORY_LIST.find((c) => c.name === activeCategory);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header & Search Bar */}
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

          {(query.trim() || activeCategory || activeSubcategory || attributeFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                onQueryChange('');
                onSelectCategory('');
                onSelectSubcategory('');
                onSetAttributeFilter('all');
                onSetPage(1);
              }}
              className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#123B5D] dark:text-white">
              {activeCategory || t.glossaryHeading}
            </h1>
            <p className="text-sm text-[#526377] dark:text-[#94A3B8] mt-1">
              {activeSubcategory ? `${activeSubcategory} · ` : ''}
              {loadingDb && filteredTerms.length === 0
                ? 'Loading glossary...'
                : `${filteredTerms.length} ${t.showingCount}`}
            </p>
          </div>

          <div className="w-full md:max-w-md">
            <SearchOverlayBar
              query={query}
              allTerms={allTerms}
              t={t}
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

      {/* Attribute Filters */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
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
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
              attributeFilter === f.id
                ? 'bg-[#1769AA] text-white'
                : 'bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1] hover:border-[#1769AA]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 9 Discipline Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-[#D6E4F0] dark:border-[#233852]">
        <button
          type="button"
          onClick={() => onSelectCategory('')}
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
            onClick={() => onSelectCategory(cat.name)}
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
        <div className="flex flex-wrap items-center gap-2">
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

      {/* Results Grid */}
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
                onToggleSave={onToggleSave}
                onSpeak={onSpeak}
                onInspect={onInspectTerm}
              />
            ))}
          </div>

          {query.trim().length >= 2 && (
            <div className="mt-6 rounded-xl p-4 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                Need a new vocalized glossary entry for “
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
          )}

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
                onClick={() => onGenerateTerm(query)}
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
    </div>
  );
}

import { FormEvent, Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, Loader2, Search, Sparkles, X } from 'lucide-react';
import { UIStrings } from '../data/i18n.ts';
import { searchTermsTiered } from '../services/api.ts';
import { SearchLanguageScope, TermEntry, TieredSearchResult } from '../types/glossary.ts';
import { normalizeArabic, normalizeTransliteration } from '../utils/arabic.ts';

interface SearchOverlayBarProps {
  query: string;
  allTerms: TermEntry[];
  t: UIStrings;
  generating?: boolean;
  size?: 'hero' | 'compact';
  language?: SearchLanguageScope;
  discipline?: string;
  onQueryChange: (nextQuery: string) => void;
  onSelectTerm: (term: TermEntry) => void;
  onSubmitSearch: (searchQuery: string) => void;
  onGenerateWithAi?: (searchQuery: string) => void;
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

function splitClean(str?: string): string[] {
  if (!str) return [];
  return str
    .split(/[/,;؛،|]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function SearchOverlayBar({
  query,
  allTerms,
  t,
  generating = false,
  size = 'hero',
  language = 'all',
  discipline,
  onQueryChange,
  onSelectTerm,
  onSubmitSearch,
  onGenerateWithAi,
}: SearchOverlayBarProps) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [remoteResult, setRemoteResult] = useState<TieredSearchResult | null>(null);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveIdx(-1);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Strict client-side fallback while server tiered query is loading
  const localTiered = useMemo((): TieredSearchResult => {
    const q = query.trim().toLowerCase();
    const qTr = normalizeTransliteration(query);
    const qAr = normalizeArabic(query);
    if (!q && !qAr && !qTr) {
      return {
        query: '',
        language,
        noExactMatch: false,
        exactMatches: [],
        relatedTerms: [],
        suggestedTerms: [],
        totalRelated: 0,
      };
    }

    const exact: TermEntry[] = [];
    const related: Array<{ term: TermEntry; score: number }> = [];

    for (const item of allTerms) {
      if (discipline && item.discipline !== discipline && item.category !== discipline) {
        continue;
      }
      const enLower = item.english_term.trim().toLowerCase();
      const enSegs = splitClean(enLower);
      const arNorm = normalizeArabic(item.arabic_term);
      const arSegs = splitClean(item.arabic_term).map(normalizeArabic);
      const trNorm = normalizeTransliteration(item.transliteration);
      const frLower = (item.multilingual_equivalents?.fr || '').trim().toLowerCase();
      const esLower = (item.multilingual_equivalents?.es || '').trim().toLowerCase();

      const isExact =
        (q && (enLower === q || enSegs.includes(q) || frLower === q || esLower === q)) ||
        (qAr && (arNorm === qAr || arSegs.includes(qAr))) ||
        (qTr && trNorm === qTr);

      if (isExact) {
        exact.push(item);
      } else {
        let score = 0;
        if (q && enLower.includes(q)) score = 80;
        else if (q && (frLower.includes(q) || esLower.includes(q))) score = 72;
        else if (qTr && trNorm.includes(qTr)) score = 65;
        else if (qAr && arNorm.includes(qAr)) score = 75;
        else if (item.egyptian_arabic && item.egyptian_arabic.includes(query.trim())) score = 60;
        if (score > 0) {
          if (item.term_scope === 'specialized') score += 5;
          related.push({ term: item, score });
        }
      }
    }

    related.sort((a, b) => b.score - a.score);
    return {
      query: query.trim(),
      language,
      noExactMatch: exact.length === 0,
      exactMatches: exact.slice(0, 5),
      relatedTerms: related.slice(0, 6).map((r) => r.term),
      suggestedTerms: [],
      totalRelated: related.length,
    };
  }, [allTerms, discipline, language, query]);

  useEffect(() => {
    const cleaned = query.trim();
    if (!cleaned) {
      setRemoteResult(null);
      setLoadingRemote(false);
      return;
    }

    let cancelled = false;
    setLoadingRemote(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await searchTermsTiered({
          q: cleaned,
          discipline,
          language,
          limit: 6,
        });
        if (!cancelled) {
          setRemoteResult(res);
        }
      } catch {
        if (!cancelled) {
          setRemoteResult(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingRemote(false);
        }
      }
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [discipline, language, query]);

  const tiered = remoteResult && remoteResult.query.toLowerCase() === query.trim().toLowerCase()
    ? remoteResult
    : localTiered;

  const flatSelectable = useMemo(
    () => [
      ...tiered.exactMatches,
      ...tiered.relatedTerms,
      ...tiered.suggestedTerms,
    ],
    [tiered]
  );

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (activeIdx >= 0 && flatSelectable[activeIdx]) {
      setOpen(false);
      onSelectTerm(flatSelectable[activeIdx]);
      return;
    }
    if (query.trim()) {
      setOpen(false);
      onSubmitSearch(query.trim());
    }
  }

  const inputHeight = size === 'hero' ? 'h-14 text-base' : 'h-12 text-sm';

  function renderOptionRow(item: TermEntry, flatIndex: number) {
    const isActive = flatIndex === activeIdx;
    const discName = item.discipline || item.category;
    return (
      <button
        key={`${item.id}-${flatIndex}`}
        type="button"
        role="option"
        aria-selected={isActive}
        onClick={() => {
          setOpen(false);
          onSelectTerm(item);
        }}
        className={`w-full text-start px-4 py-3 grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4 transition-colors ${
          isActive
            ? 'bg-[#EAF4FF] dark:bg-[#1A2B40]'
            : 'hover:bg-[#F7FAFE] dark:hover:bg-[#0D1622]'
        }`}
      >
        <div className="sm:col-span-6 min-w-0 space-y-0.5">
          <div className="text-sm font-semibold text-[#123B5D] dark:text-white truncate">
            {highlightMatch(item.english_term, query)}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#526377] dark:text-[#94A3B8]">
            {item.transliteration && (
              <span dir="ltr" className="italic">
                {highlightMatch(item.transliteration, query)}
              </span>
            )}
            <span className="text-[11px] text-[#526377]/85 dark:text-[#94A3B8]/85">
              · {discName}
            </span>
          </div>
        </div>

        <div className="sm:col-span-6 flex flex-col sm:items-end justify-center gap-0.5">
          <span
            className="font-arabic text-lg font-bold text-[#1769AA] dark:text-[#38BDF8] leading-snug"
            dir="rtl"
          >
            {item.arabic_term}
          </span>
          {item.multilingual_equivalents?.fr || item.multilingual_equivalents?.es ? (
            <span className="text-[11px] text-[#526377] dark:text-[#94A3B8]" dir="ltr">
              {[
                item.multilingual_equivalents.fr ? `FR: ${item.multilingual_equivalents.fr}` : '',
                item.multilingual_equivalents.es ? `ES: ${item.multilingual_equivalents.es}` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
          ) : item.egyptian_arabic ? (
            <span className="text-[11px] text-[#435568] dark:text-[#CBD5E1]">
              Egyptian:{' '}
              <span className="font-arabic font-semibold" dir="rtl">
                {item.egyptian_arabic}
              </span>
            </span>
          ) : (
            <span className="text-[11px] text-[#526377] dark:text-[#94A3B8]">
              {item.subcategory || discName}
            </span>
          )}
        </div>
      </button>
    );
  }

  let runningIndex = 0;

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleFormSubmit} className="relative flex items-center">
        <Search className="pointer-events-none absolute start-4 w-5 h-5 text-[#1769AA] dark:text-[#38BDF8]" />
        <input
          type="search"
          role="combobox"
          aria-expanded={open && query.trim().length > 0}
          aria-autocomplete="list"
          value={query}
          onFocus={() => {
            if (query.trim().length > 0) setOpen(true);
          }}
          onChange={(e) => {
            const val = e.target.value;
            onQueryChange(val);
            setActiveIdx(-1);
            setOpen(val.trim().length > 0);
          }}
          onKeyDown={(e) => {
            if (!open || flatSelectable.length === 0) {
              if (e.key === 'Escape') setOpen(false);
              return;
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIdx((prev) => (prev < flatSelectable.length - 1 ? prev + 1 : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIdx((prev) => (prev > 0 ? prev - 1 : flatSelectable.length - 1));
            } else if (e.key === 'Escape') {
              setOpen(false);
              setActiveIdx(-1);
            }
          }}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className={`w-full ${inputHeight} ps-12 pe-28 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#0D1622] placeholder:text-[#526377] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20 shadow-sm`}
        />

        <div className="absolute end-2 flex items-center gap-1.5">
          {query && (
            <button
              type="button"
              onClick={() => {
                onQueryChange('');
                setOpen(false);
                setActiveIdx(-1);
              }}
              aria-label={t.clear}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#526377] hover:text-[#123B5D] dark:text-[#94A3B8] dark:hover:text-white hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={!query.trim()}
            className="h-9 px-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-45 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {t.searchBtn}
          </button>
        </div>
      </form>

      {/* Tiered Overlay Dropdown */}
      {open && query.trim().length > 0 && (
        <div
          role="listbox"
          className="absolute top-full start-0 end-0 mt-2 z-50 max-h-[460px] overflow-y-auto rounded-xl bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] shadow-2xl divide-y divide-[#D6E4F0] dark:divide-[#233852]"
        >
          {tiered.noExactMatch && !loadingRemote && (
            <div className="px-4 py-2.5 bg-amber-50/70 dark:bg-amber-950/25 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>{t.noExactMatchMsg}</span>
            </div>
          )}

          {tiered.exactMatches.length > 0 && (
            <div>
              <div className="px-4 py-1.5 bg-[#EAF4FF]/70 dark:bg-[#1A2B40] text-[11px] font-bold uppercase tracking-wider text-[#1769AA] dark:text-[#38BDF8]">
                {t.exactMatchesHeading}
              </div>
              <div className="divide-y divide-[#D6E4F0]/60 dark:divide-[#233852]/60">
                {tiered.exactMatches.map((item) => {
                  const idx = runningIndex++;
                  return renderOptionRow(item, idx);
                })}
              </div>
            </div>
          )}

          {tiered.relatedTerms.length > 0 && (
            <div>
              <div className="px-4 py-1.5 bg-[#F7FAFE] dark:bg-[#0D1622] text-[11px] font-bold uppercase tracking-wider text-[#526377] dark:text-[#94A3B8]">
                {t.relatedTermsHeading}
              </div>
              <div className="divide-y divide-[#D6E4F0]/60 dark:divide-[#233852]/60">
                {tiered.relatedTerms.map((item) => {
                  const idx = runningIndex++;
                  return renderOptionRow(item, idx);
                })}
              </div>
            </div>
          )}

          {tiered.suggestedTerms.length > 0 && (
            <div>
              <div className="px-4 py-1.5 bg-[#F7FAFE] dark:bg-[#0D1622] text-[11px] font-bold uppercase tracking-wider text-[#526377] dark:text-[#94A3B8]">
                {t.suggestedTermsHeading}
              </div>
              <div className="divide-y divide-[#D6E4F0]/60 dark:divide-[#233852]/60">
                {tiered.suggestedTerms.map((item) => {
                  const idx = runningIndex++;
                  return renderOptionRow(item, idx);
                })}
              </div>
            </div>
          )}

          {flatSelectable.length > 0 ? (
            <div className="px-4 py-2.5 bg-[#F7FAFE] dark:bg-[#0D1622] flex items-center justify-between gap-3 text-xs text-[#526377] dark:text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                {loadingRemote && <Loader2 className="w-3 h-3 animate-spin text-[#1769AA]" />}
                <span>Search results for “{query.trim()}”</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSubmitSearch(query.trim());
                }}
                className="font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>Open full search results</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="text-[#526377] dark:text-[#94A3B8] inline-flex items-center gap-2">
                {loadingRemote && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1769AA]" />}
                <span>
                  {loadingRemote ? 'Searching terminology database...' : t.noExactMatchMsg}
                </span>
              </span>
              {!loadingRemote && onGenerateWithAi && (
                <button
                  type="button"
                  disabled={generating}
                  onClick={() => {
                    setOpen(false);
                    onGenerateWithAi(query.trim());
                  }}
                  className="h-9 px-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{generating ? t.generatingAi : t.generateAiCta}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

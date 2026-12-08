import { FormEvent, Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Loader2, Search, Sparkles, X } from 'lucide-react';
import { UIStrings } from '../data/i18n.ts';
import { fetchTermSuggestions } from '../services/api.ts';
import { TermEntry } from '../types/glossary.ts';
import { normalizeArabic, normalizeTransliteration } from '../utils/arabic.ts';

interface SearchOverlayBarProps {
  query: string;
  allTerms: TermEntry[];
  t: UIStrings;
  generating?: boolean;
  size?: 'hero' | 'compact';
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

export function SearchOverlayBar({
  query,
  allTerms,
  t,
  generating = false,
  size = 'hero',
  onQueryChange,
  onSelectTerm,
  onSubmitSearch,
  onGenerateWithAi,
}: SearchOverlayBarProps) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [remoteSuggestions, setRemoteSuggestions] = useState<TermEntry[] | null>(null);
  const [remoteTotal, setRemoteTotal] = useState<number>(0);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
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

  // Fast client ranked suggestions
  const localSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qTr = normalizeTransliteration(query);
    const qAr = normalizeArabic(query);
    if (!q && !qAr && !qTr) return [];

    const scored: Array<{ term: TermEntry; score: number }> = [];
    for (const item of allTerms) {
      const enLower = item.english_term.toLowerCase();
      const trNorm = normalizeTransliteration(item.transliteration);
      const egTrNorm = normalizeTransliteration(item.egyptian_transliteration || '');
      const arNorm = normalizeArabic(item.arabic_term);
      const egNorm = item.egyptian_arabic ? normalizeArabic(item.egyptian_arabic) : '';
      const plNorm = item.plural ? normalizeArabic(item.plural) : '';
      const meaningsMatch = (item.english_meanings || []).some((m) =>
        m.toLowerCase().includes(q)
      );

      let score = 0;
      if (enLower === q || (qTr && trNorm === qTr) || (qAr && arNorm === qAr)) score = 100;
      else if (
        enLower.startsWith(q) ||
        (qTr && (trNorm.startsWith(qTr) || egTrNorm.startsWith(qTr))) ||
        (qAr && arNorm.startsWith(qAr))
      )
        score = 85;
      else if (
        enLower.includes(q) ||
        (qTr && (trNorm.includes(qTr) || egTrNorm.includes(qTr))) ||
        meaningsMatch
      )
        score = 65;
      else if (
        (item.egyptian_arabic && item.egyptian_arabic.includes(query.trim())) ||
        (qAr && (arNorm.includes(qAr) || egNorm.includes(qAr) || plNorm.includes(qAr)))
      )
        score = 55;

      if (score > 0) scored.push({ term: item, score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 8).map((s) => s.term);
  }, [allTerms, query]);

  // Debounced server-ranked search (ensures newly imported/updated SQLite entries appear immediately)
  useEffect(() => {
    const cleaned = query.trim();
    if (!cleaned) {
      setRemoteSuggestions(null);
      setRemoteTotal(0);
      setLoadingRemote(false);
      return;
    }

    let cancelled = false;
    setLoadingRemote(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetchTermSuggestions(cleaned, 8);
        if (!cancelled) {
          setRemoteSuggestions(res.suggestions);
          setRemoteTotal(res.totalMatches);
        }
      } catch {
        if (!cancelled) {
          setRemoteSuggestions(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingRemote(false);
        }
      }
    }, 140);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const suggestions =
    remoteSuggestions && remoteSuggestions.length > 0 ? remoteSuggestions : localSuggestions;

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (activeIdx >= 0 && suggestions[activeIdx]) {
      setOpen(false);
      onSelectTerm(suggestions[activeIdx]);
      return;
    }
    if (query.trim()) {
      setOpen(false);
      onSubmitSearch(query.trim());
    }
  }

  const inputHeight = size === 'hero' ? 'h-14 text-base' : 'h-12 text-sm';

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
            if (!open || suggestions.length === 0) {
              if (e.key === 'Escape') setOpen(false);
              return;
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIdx((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIdx((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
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
            Search
          </button>
        </div>
      </form>

      {/* Floating Overlay Dropdown (Overlays content cleanly without pushing layout down) */}
      {open && query.trim().length > 0 && (
        <div
          role="listbox"
          className="absolute top-full start-0 end-0 mt-2 z-50 max-h-[440px] overflow-y-auto rounded-xl bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] shadow-2xl divide-y divide-[#D6E4F0] dark:divide-[#233852]"
        >
          {suggestions.length > 0 ? (
            <>
              {suggestions.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={item.id}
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
                    {/* English & Transliteration */}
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
                        <span className="text-[11px] text-[#526377]/80 dark:text-[#94A3B8]/80">
                          · {item.category}
                        </span>
                      </div>
                    </div>

                    {/* Standard Arabic & Egyptian Arabic */}
                    <div className="sm:col-span-6 flex flex-col sm:items-end justify-center gap-0.5">
                      <span
                        className="font-arabic text-lg font-bold text-[#1769AA] dark:text-[#38BDF8] leading-snug"
                        dir="rtl"
                      >
                        {item.arabic_term}
                      </span>
                      {item.egyptian_arabic ? (
                        <div className="flex items-center gap-1.5 text-xs text-[#435568] dark:text-[#CBD5E1]">
                          <span className="text-[11px] text-[#526377] dark:text-[#94A3B8]">
                            Egyptian:
                          </span>
                          <span className="font-arabic font-semibold" dir="rtl">
                            {item.egyptian_arabic}
                          </span>
                          {item.egyptian_transliteration && (
                            <span dir="ltr" className="italic text-[11px] text-[#526377] dark:text-[#94A3B8]">
                              ({item.egyptian_transliteration})
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#526377] dark:text-[#94A3B8]">
                          Standard Arabic
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}

              <div className="px-4 py-2.5 bg-[#F7FAFE] dark:bg-[#0D1622] flex items-center justify-between gap-3 text-xs text-[#526377] dark:text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5">
                  {loadingRemote && <Loader2 className="w-3 h-3 animate-spin text-[#1769AA]" />}
                  <span>
                    Showing top matches for “{query.trim()}”
                    {remoteTotal > suggestions.length ? ` (and more in glossary)` : ''}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSubmitSearch(query.trim());
                  }}
                  className="font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <span>Browse all matching entries</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="text-[#526377] dark:text-[#94A3B8]">
                {loadingRemote
                  ? 'Searching Mawrid vocabulary database...'
                  : `No exact dictionary match found for “${query.trim()}”.`}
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

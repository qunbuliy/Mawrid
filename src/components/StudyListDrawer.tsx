import { useMemo, useState } from 'react';
import { Bookmark, MessageCircle, Search, Square, Trash2, Volume2, X } from 'lucide-react';
import { CATEGORY_LIST } from '../data/glossaryData.ts';
import { UIStrings } from '../data/i18n.ts';
import { CategoryName, TermEntry } from '../types/glossary.ts';
import { normalizeArabic } from '../utils/arabic.ts';

interface StudyListDrawerProps {
  open: boolean;
  t: UIStrings;
  savedTerms: TermEntry[];
  speakingId: string | null;
  onClose: () => void;
  onRemove: (term: TermEntry) => void;
  onSpeak: (text: string, id: string) => void;
  onInspect: (term: TermEntry) => void;
}

export function StudyListDrawer({
  open,
  t,
  savedTerms,
  speakingId,
  onClose,
  onRemove,
  onSpeak,
  onInspect,
}: StudyListDrawerProps) {
  const [filterCat, setFilterCat] = useState<CategoryName | ''>('');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qAr = normalizeArabic(query);
    return savedTerms.filter((item) => {
      if (filterCat && item.category !== filterCat) return false;
      if (!q) return true;
      return (
        item.english_term.toLowerCase().includes(q) ||
        item.transliteration.toLowerCase().includes(q) ||
        (qAr.length > 0 && normalizeArabic(item.arabic_term).includes(qAr))
      );
    });
  }, [savedTerms, filterCat, query]);

  const listWhatsappUrl = useMemo(() => {
    if (savedTerms.length === 0) return '#';
    const lines = [`*Mawrid Personal Study List (${savedTerms.length} terms)*`, ''];
    filtered.slice(0, 20).forEach((item, idx) => {
      let line = `${idx + 1}. *${item.arabic_term}* (${item.transliteration}) — ${item.english_term}`;
      if (item.egyptian_arabic) {
        line += ` [Egyptian: ${item.egyptian_arabic}]`;
      }
      lines.push(line);
    });
    if (filtered.length > 20) {
      lines.push(`... and ${filtered.length - 20} more terms.`);
    }
    lines.push('');
    lines.push('Study with Mawrid Arabic Terminology Studio');
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [savedTerms.length, filtered]);

  function getSingleWhatsappUrl(term: TermEntry) {
    const lines = [
      `*Mawrid Arabic: ${term.english_term}*`,
      `*${term.arabic_term}* (${term.transliteration})`,
      `${term.category} · ${term.subcategory || 'General'}`,
      term.egyptian_arabic ? `Egyptian: ${term.egyptian_arabic}` : '',
      term.example_ar,
      `"${term.example_en}"`,
    ].filter(Boolean);

    return `https://api.whatsapp.com/send?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.studyListHeading}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
    >
      <div className="w-full max-w-lg h-full bg-[#F7FAFE] dark:bg-[#0D1622] border-s border-[#D6E4F0] dark:border-[#233852] flex flex-col shadow-2xl">
        <div className="p-5 sm:p-6 border-b border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
              <h2 className="text-lg font-bold text-[#123B5D] dark:text-white">
                {t.studyListHeading}
              </h2>
              <span className="text-xs font-medium text-[#526377] dark:text-[#94A3B8] tabular-nums">
                ({savedTerms.length})
              </span>
            </div>
            <p className="mt-1 text-xs text-[#435568] dark:text-[#CBD5E1]">
              {t.studyListSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#D6E4F0] dark:border-[#233852]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {savedTerms.length > 0 && (
          <div className="px-5 py-3 border-b border-[#D6E4F0] dark:border-[#233852] bg-[#EAF4FF]/60 dark:bg-[#1A2B40] flex items-center justify-between">
            <span className="text-xs text-[#526377] dark:text-[#94A3B8]">
              {filtered.length} terms in review
            </span>
            <a
              href={listWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80] hover:underline inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t.shareWhatsAppStudy}</span>
            </a>
          </div>
        )}

        {savedTerms.length > 0 && (
          <div className="p-4 border-b border-[#D6E4F0] dark:border-[#233852] space-y-3 bg-white/80 dark:bg-[#132030]/80">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute start-3 w-4 h-4 text-[#526377] dark:text-[#94A3B8]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full h-10 ps-9 pe-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              <button
                type="button"
                onClick={() => setFilterCat('')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  filterCat === ''
                    ? 'bg-[#1769AA] text-white'
                    : 'bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#435568] dark:text-[#CBD5E1]'
                }`}
              >
                {t.allCategories}
              </button>
              {CATEGORY_LIST.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setFilterCat((prev) => (prev === cat.name ? '' : cat.name))}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    filterCat === cat.name
                      ? 'bg-[#1769AA] text-white'
                      : 'bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#435568] dark:text-[#CBD5E1]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {savedTerms.length === 0 ? (
            <div className="rounded-xl p-6 text-center bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
              <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">{t.studyListEmpty}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl p-6 text-center bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
              <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">{t.noResultsTitle}</p>
            </div>
          ) : (
            filtered.map((item) => {
              const speakKey = `study-${item.id}`;
              const isSpeaking = speakingId === speakKey;
              return (
                <div
                  key={item.id}
                  className="rounded-xl p-4 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onInspect(item)}
                      className="text-start flex-1 group"
                    >
                      <span className="text-xs text-[#526377] dark:text-[#94A3B8]">
                        {item.category} {item.subcategory ? `· ${item.subcategory}` : ''} ·{' '}
                        {item.part_of_speech}
                      </span>
                      <p
                        className="font-arabic text-xl font-semibold text-[#1769AA] dark:text-[#38BDF8] mt-0.5"
                        dir="rtl"
                      >
                        {item.arabic_term}
                      </p>
                      <p className="text-sm font-semibold text-[#123B5D] dark:text-white group-hover:underline">
                        {item.english_term}{' '}
                        <span className="font-normal italic text-[#526377] dark:text-[#94A3B8]">
                          · {item.transliteration}
                        </span>
                      </p>

                      {item.egyptian_arabic && (
                        <p className="text-xs text-[#1769AA] dark:text-[#38BDF8] font-medium mt-1">
                          Egyptian: {item.egyptian_arabic}
                        </p>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSpeak(item.arabic_term, speakKey)}
                        aria-label={isSpeaking ? t.stopAudio : t.listenTerm}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#D6E4F0] dark:border-[#233852] hover:border-[#1769AA]"
                      >
                        {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      </button>

                      <a
                        href={getSingleWhatsappUrl(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Share term via WhatsApp"
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#D6E4F0] dark:border-[#233852] text-[#16A34A] hover:bg-[#16A34A]/10"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => onRemove(item)}
                        aria-label={`${t.removeTerm} ${item.english_term}`}
                        title={t.removeTerm}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#D6E4F0] dark:border-[#233852] text-[#526377] hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

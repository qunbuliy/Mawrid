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

  function handleShareListWhatsApp() {
    if (savedTerms.length === 0) return;
    const lines = [
      `*Mawrid Personal Study List (${savedTerms.length} terms)*`,
      '',
    ];
    filtered.slice(0, 20).forEach((item, idx) => {
      let line = `${idx + 1}. *${item.arabic_term}* (${item.transliteration}) — ${item.english_term}`;
      if (item.egyptian_arabic) {
        line += ` [🇪🇬 ${item.egyptian_arabic}]`;
      }
      lines.push(line);
    });
    if (filtered.length > 20) {
      lines.push(`... and ${filtered.length - 20} more terms.`);
    }
    lines.push('');
    lines.push('Study with Mawrid Arabic Terminology Studio');

    const text = encodeURIComponent(lines.join('\n'));
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
  }

  function handleShareSingleWhatsApp(term: TermEntry) {
    const lines = [
      `*Mawrid Arabic: ${term.english_term}*`,
      `📖 *${term.arabic_term}* (${term.transliteration})`,
      `📁 ${term.category} · ${term.subcategory || 'General'}`,
      term.egyptian_arabic ? `🇪🇬 Egyptian: ${term.egyptian_arabic}` : '',
      `💬 ${term.example_ar}`,
      `"${term.example_en}"`,
    ].filter(Boolean);

    const text = encodeURIComponent(lines.join('\n'));
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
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
      <div className="w-full max-w-lg h-full bg-[#FAF9F6] dark:bg-[#121517] border-s border-[#E5E3DC] dark:border-[#2C3338] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#0F4C5C] dark:text-[#2DD4BF]" />
              <h2 className="text-lg font-bold">{t.studyListHeading}</h2>
              <span className="text-xs font-medium text-[#687377] dark:text-[#939CA3] tabular-nums">
                ({savedTerms.length})
              </span>
            </div>
            <p className="mt-1 text-xs text-[#4A5558] dark:text-[#C2C8CC]">
              {t.studyListSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#E5E3DC] dark:border-[#2C3338]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* WhatsApp Share Study List Button */}
        {savedTerms.length > 0 && (
          <div className="px-5 py-3 border-b border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] flex items-center justify-between">
            <span className="text-xs text-[#687377] dark:text-[#939CA3]">
              {filtered.length} terms in review
            </span>
            <button
              type="button"
              onClick={handleShareListWhatsApp}
              className="text-xs font-semibold text-[#25D366] hover:underline inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t.shareWhatsAppStudy}</span>
            </button>
          </div>
        )}

        {/* Search & Category filter */}
        {savedTerms.length > 0 && (
          <div className="p-4 border-b border-[#E5E3DC] dark:border-[#2C3338] space-y-3 bg-white/70 dark:bg-[#1A1E21]/70">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute start-3 w-4 h-4 text-[#687377] dark:text-[#939CA3]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full h-10 ps-9 pe-3 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              <button
                type="button"
                onClick={() => setFilterCat('')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  filterCat === ''
                    ? 'bg-[#0F4C5C] text-white'
                    : 'bg-[#F3F2EE] dark:bg-[#22272B] text-[#4A5558] dark:text-[#C2C8CC]'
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
                      ? 'bg-[#0F4C5C] text-white'
                      : 'bg-[#F3F2EE] dark:bg-[#22272B] text-[#4A5558] dark:text-[#C2C8CC]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Saved Terms List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {savedTerms.length === 0 ? (
            <div className="rounded-xl p-6 text-center bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
              <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">{t.studyListEmpty}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl p-6 text-center bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
              <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">{t.noResultsTitle}</p>
            </div>
          ) : (
            filtered.map((item) => {
              const speakKey = `study-${item.id}`;
              const isSpeaking = speakingId === speakKey;
              return (
                <div
                  key={item.id}
                  className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onInspect(item)}
                      className="text-start flex-1 group"
                    >
                      <span className="text-xs text-[#687377] dark:text-[#939CA3]">
                        {item.category} {item.subcategory ? `· ${item.subcategory}` : ''} · {item.part_of_speech}
                      </span>
                      <p
                        className="font-arabic text-xl font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] mt-0.5"
                        dir="rtl"
                      >
                        {item.arabic_term}
                      </p>
                      <p className="text-sm font-semibold group-hover:underline">
                        {item.english_term}{' '}
                        <span className="font-normal italic text-[#687377] dark:text-[#939CA3]">
                          · {item.transliteration}
                        </span>
                      </p>

                      {item.egyptian_arabic && (
                        <p className="text-xs text-[#0F4C5C] dark:text-[#2DD4BF] font-medium mt-1">
                          🇪🇬 {item.egyptian_arabic}
                        </p>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSpeak(item.arabic_term, speakKey)}
                        aria-label={isSpeaking ? t.stopAudio : t.listenTerm}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] hover:border-[#0F4C5C]"
                      >
                        {isSpeaking ? (
                          <Square className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleShareSingleWhatsApp(item)}
                        aria-label="Share term via WhatsApp"
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] text-[#25D366] hover:bg-[#25D366]/10"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemove(item)}
                        aria-label={`${t.removeTerm} ${item.english_term}`}
                        title={t.removeTerm}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] text-[#687377] hover:text-red-600 dark:hover:text-red-400"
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

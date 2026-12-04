import { Bookmark, BookmarkCheck, Square, Volume2, X } from 'lucide-react';
import { UIStrings } from '../data/i18n.ts';
import { TermEntry } from '../types/glossary.ts';

interface TermDetailModalProps {
  term: TermEntry | null;
  t: UIStrings;
  isSaved: boolean;
  speakingId: string | null;
  audioWarning: string | null;
  onClose: () => void;
  onToggleSave: (term: TermEntry) => void;
  onSpeak: (text: string, id: string) => void;
}

export function TermDetailModal({
  term,
  t,
  isSaved,
  speakingId,
  audioWarning,
  onClose,
  onToggleSave,
  onSpeak,
}: TermDetailModalProps) {
  if (!term) return null;

  const termSpeakKey = `modal-term-${term.id}`;
  const exSpeakKey = `modal-ex-${term.id}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="term-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E3DC] dark:border-[#2C3338] pb-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#687377] dark:text-[#939CA3]">
              {term.category} <span aria-hidden="true">·</span> {term.part_of_speech}{' '}
              <span aria-hidden="true">·</span>{' '}
              <span
                className={
                  term.review_status === 'approved'
                    ? 'text-[#0F4C5C] dark:text-[#2DD4BF]'
                    : 'text-[#9A7209] dark:text-[#EAB308]'
                }
              >
                {term.review_status === 'approved' ? t.approved : t.needsReview}
              </span>
            </p>
            <p
              className="font-arabic text-3xl sm:text-4xl font-bold text-[#0F4C5C] dark:text-[#2DD4BF] pt-1"
              dir="rtl"
            >
              {term.arabic_term}
            </p>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 id="term-modal-title" className="text-xl sm:text-2xl font-bold">
                {term.english_term}
              </h2>
              <span className="text-sm italic text-[#687377] dark:text-[#939CA3]">
                {term.transliteration}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] text-[#4A5558] dark:text-[#C2C8CC] hover:text-[#141B1D] dark:hover:text-white shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSpeak(term.arabic_term, termSpeakKey)}
            className="h-10 px-3.5 inline-flex items-center gap-2 rounded-lg text-sm font-medium bg-[#0F4C5C] hover:bg-[#0B3A47] text-white transition-colors"
          >
            {speakingId === termSpeakKey ? (
              <Square className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>{speakingId === termSpeakKey ? t.stopAudio : t.listenTerm}</span>
          </button>

          <button
            type="button"
            onClick={() => onSpeak(term.example_ar, exSpeakKey)}
            className="h-10 px-3.5 inline-flex items-center gap-2 rounded-lg text-sm font-medium border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] hover:border-[#0F4C5C] dark:hover:border-[#2DD4BF] transition-colors"
          >
            {speakingId === exSpeakKey ? (
              <Square className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>{speakingId === exSpeakKey ? t.stopAudio : t.listenExample}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(term)}
            aria-pressed={isSaved}
            className={`h-10 px-3.5 inline-flex items-center gap-2 rounded-lg text-sm font-medium border transition-colors ${
              isSaved
                ? 'bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 text-[#0F4C5C] dark:text-[#2DD4BF] border-[#0F4C5C]/40 dark:border-[#2DD4BF]/40'
                : 'border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517]'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            <span>{isSaved ? t.savedTerm : t.saveTerm}</span>
          </button>
        </div>

        {audioWarning && (
          <div
            role="status"
            className="rounded-lg p-3 text-xs bg-[#9A7209]/10 dark:bg-[#EAB308]/10 border border-[#9A7209]/30 dark:border-[#EAB308]/30 text-[#7A5905] dark:text-[#FDE047]"
          >
            {audioWarning}
          </div>
        )}

        {/* Definitions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <h3 className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] mb-1.5">
              {t.defEn}
            </h3>
            <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed">
              {term.definition_en}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] mb-1.5">
              {t.defAr}
            </h3>
            <p className="font-arabic text-lg text-[#141B1D] dark:text-[#F3F4F6]" dir="rtl">
              {term.definition_ar}
            </p>
          </div>
        </div>

        {/* Contextual Example */}
        <div className="rounded-xl p-4 space-y-2 bg-[#F3F2EE] dark:bg-[#22272B] border border-[#E5E3DC] dark:border-[#2C3338]">
          <h3 className="text-xs font-semibold text-[#687377] dark:text-[#939CA3]">
            {t.exampleLabel}
          </h3>
          <p className="font-arabic text-lg text-[#141B1D] dark:text-[#F3F4F6]" dir="rtl">
            {term.example_ar}
          </p>
          <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">{term.example_en}</p>
        </div>

        {/* Synonyms */}
        {((term.synonyms_en && term.synonyms_en.length > 0) ||
          (term.synonyms_ar && term.synonyms_ar.length > 0)) && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#687377] dark:text-[#939CA3]">
              {t.synonymsLabel}
            </h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              {term.synonyms_ar?.map((syn) => (
                <span
                  key={syn}
                  dir="rtl"
                  className="font-arabic text-base text-[#0F4C5C] dark:text-[#2DD4BF]"
                >
                  {syn}
                </span>
              ))}
              {term.synonyms_en?.map((syn) => (
                <span key={syn} className="text-[#4A5558] dark:text-[#C2C8CC]">
                  {syn}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Idioms */}
        {term.idioms && term.idioms.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#687377] dark:text-[#939CA3]">
              {t.idiomsLabel}
            </h3>
            <ul className="space-y-2">
              {term.idioms.map((idiom) => (
                <li
                  key={idiom.en}
                  className="rounded-lg p-3 bg-[#F3F2EE] dark:bg-[#22272B] border border-[#E5E3DC] dark:border-[#2C3338]"
                >
                  <div
                    className="font-arabic text-lg font-medium text-[#0F4C5C] dark:text-[#2DD4BF]"
                    dir="rtl"
                  >
                    {idiom.ar}
                  </div>
                  <div className="text-sm mt-1">{idiom.en}</div>
                  {idiom.transliteration && (
                    <div className="text-xs italic text-[#687377] dark:text-[#939CA3] mt-0.5">
                      {idiom.transliteration}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Usage Notes */}
        {term.usage_notes && (
          <div className="space-y-1">
            <h3 className="text-xs font-semibold text-[#687377] dark:text-[#939CA3]">
              {t.usageNotesLabel}
            </h3>
            <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed">
              {term.usage_notes}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

import { ArrowRight, Bookmark, BookmarkCheck, Square, Volume2 } from 'lucide-react';
import { UIStrings } from '../data/i18n.ts';
import { TermEntry } from '../types/glossary.ts';

interface TermCardProps {
  term: TermEntry;
  t: UIStrings;
  isSaved: boolean;
  speakingId: string | null;
  onToggleSave: (term: TermEntry) => void;
  onSpeak: (text: string, id: string) => void;
  onInspect: (term: TermEntry) => void;
}

export function TermCard({
  term,
  t,
  isSaved,
  speakingId,
  onToggleSave,
  onSpeak,
  onInspect,
}: TermCardProps) {
  const speakKey = `card-${term.id}`;
  const isSpeaking = speakingId === speakKey;

  return (
    <article className="rounded-xl p-5 flex flex-col justify-between gap-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
      <div className="space-y-3">
        {/* Zero-pill unboxed metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#687377] dark:text-[#939CA3]">
          <span className="truncate">
            {term.category} <span aria-hidden="true">·</span> {term.part_of_speech}
          </span>
          <span
            className={`shrink-0 font-medium ${
              term.review_status === 'approved'
                ? 'text-[#0F4C5C] dark:text-[#2DD4BF]'
                : 'text-[#9A7209] dark:text-[#EAB308]'
            }`}
          >
            {term.is_ai_generated ? `${t.aiGenerated} · ` : ''}
            {term.review_status === 'approved' ? t.approved : t.needsReview}
          </span>
        </div>

        {/* Arabic & English term header */}
        <div className="space-y-1">
          <p
            className="font-arabic text-2xl font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]"
            dir="rtl"
          >
            {term.arabic_term}
          </p>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h3 className="text-lg font-semibold text-[#141B1D] dark:text-[#F3F4F6]">
              {term.english_term}
            </h3>
            <span className="text-sm italic text-[#687377] dark:text-[#939CA3]">
              {term.transliteration}
            </span>
          </div>
        </div>

        <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed line-clamp-2">
          {term.definition_en}
        </p>

        {/* Contextual example preview */}
        <div className="rounded-lg p-3 bg-[#F3F2EE] dark:bg-[#22272B] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1.5">
          <p className="font-arabic text-base text-[#141B1D] dark:text-[#F3F4F6]" dir="rtl">
            {term.example_ar}
          </p>
          <p className="text-xs text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed">
            {term.example_en}
          </p>
        </div>
      </div>

      {/* Card actions */}
      <div className="pt-3 border-t border-[#E5E3DC] dark:border-[#2C3338] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSpeak(term.arabic_term, speakKey)}
            aria-label={isSpeaking ? t.stopAudio : `${t.listenTerm}: ${term.english_term}`}
            title={isSpeaking ? t.stopAudio : t.listenTerm}
            className={`h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isSpeaking
                ? 'bg-[#0F4C5C] text-white border-[#0F4C5C]'
                : 'border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-[#141B1D] dark:text-[#F3F4F6] hover:border-[#0F4C5C] dark:hover:border-[#2DD4BF]'
            }`}
          >
            {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="whitespace-nowrap">{isSpeaking ? t.stopAudio : t.listenTerm}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(term)}
            aria-pressed={isSaved}
            aria-label={isSaved ? t.savedTerm : t.saveTerm}
            className={`h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isSaved
                ? 'bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 text-[#0F4C5C] dark:text-[#2DD4BF] border-[#0F4C5C]/40 dark:border-[#2DD4BF]/40'
                : 'border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-[#4A5558] dark:text-[#C2C8CC] hover:text-[#141B1D] dark:hover:text-white'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span className="whitespace-nowrap">{isSaved ? t.savedTerm : t.saveTerm}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onInspect(term)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline whitespace-nowrap shrink-0"
        >
          <span>{t.inspectDetails}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
}

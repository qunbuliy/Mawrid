import { useMemo } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, MessageCircle, Square, Volume2 } from 'lucide-react';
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
  const stdSpeakKey = `card-std-${term.id}`;
  const isStdSpeaking = speakingId === stdSpeakKey;

  const egSpeakKey = `card-eg-${term.id}`;
  const isEgSpeaking = speakingId === egSpeakKey;

  const primaryDomain = term.discipline || term.category;

  const whatsappUrl = useMemo(() => {
    const lines = [
      `*Mawrid Terminology: ${term.english_term}*`,
      `*${term.arabic_term}* (${term.transliteration})`,
      `${primaryDomain} · ${term.subcategory || 'General'} (${term.part_of_speech})`,
    ];

    if (term.multilingual_equivalents?.fr) {
      lines.push(`French: ${term.multilingual_equivalents.fr}`);
    }
    if (term.multilingual_equivalents?.es) {
      lines.push(`Spanish: ${term.multilingual_equivalents.es}`);
    }
    if (term.egyptian_arabic) {
      lines.push(`Egyptian: ${term.egyptian_arabic} (${term.egyptian_transliteration || ''})`);
    }
    if (term.plural) {
      lines.push(`Plural: ${term.plural}`);
    }
    if (term.verb_form) {
      const vf =
        typeof term.verb_form === 'object'
          ? `${term.verb_form.past || ''} / ${term.verb_form.present || ''} (${term.verb_form.form_number || ''})`
          : String(term.verb_form);
      lines.push(`Verb Conjugation: ${vf}`);
    }

    lines.push(term.example_ar);
    lines.push(`"${term.example_en}"`);

    return `https://api.whatsapp.com/send?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [primaryDomain, term]);

  return (
    <article className="rounded-xl p-5 flex flex-col justify-between gap-4 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1769AA] dark:hover:border-[#38BDF8]">
      <div className="space-y-3">
        {/* Discipline & Subcategory metadata header */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#526377] dark:text-[#94A3B8]">
          <span className="truncate">
            <span className="font-semibold text-[#123B5D] dark:text-[#F1F5F9]">{primaryDomain}</span>
            {term.subcategory && (
              <>
                <span aria-hidden="true"> · </span>
                <span>{term.subcategory}</span>
              </>
            )}
            <span aria-hidden="true"> · </span>
            <span className="italic">{term.part_of_speech}</span>
          </span>

          <span
            className={`shrink-0 font-semibold text-[11px] ${
              term.review_status === 'approved'
                ? 'text-[#16A34A] dark:text-[#4ADE80]'
                : term.review_status === 'flagged'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-amber-700 dark:text-amber-300'
            }`}
          >
            {term.is_ai_generated ? `${t.aiGenerated} · ` : ''}
            {term.review_status === 'approved'
              ? t.approved
              : term.review_status === 'flagged'
              ? t.flagged
              : t.needsReview}
          </span>
        </div>

        {/* Standard Arabic & English Term Header */}
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onInspect(term)}
            className="text-start w-full group"
          >
            <p
              className="font-arabic text-2xl font-semibold text-[#1769AA] dark:text-[#38BDF8] leading-relaxed group-hover:underline"
              dir="rtl"
            >
              {term.arabic_term}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h3 className="text-lg font-semibold text-[#123B5D] dark:text-white group-hover:text-[#1769AA] dark:group-hover:text-[#38BDF8] transition-colors">
                {term.english_term}
              </h3>
              {term.transliteration && (
                <span className="text-sm italic text-[#526377] dark:text-[#94A3B8]" dir="ltr">
                  {term.transliteration}
                </span>
              )}
            </div>
          </button>
        </div>

        {/* Multilingual Equivalents (FR / ES) */}
        {(term.multilingual_equivalents?.fr || term.multilingual_equivalents?.es) && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#435568] dark:text-[#CBD5E1]" dir="ltr">
            {term.multilingual_equivalents.fr && (
              <span>
                <span className="font-semibold text-[#1769AA] dark:text-[#38BDF8]">FR:</span>{' '}
                {term.multilingual_equivalents.fr}
              </span>
            )}
            {term.multilingual_equivalents.es && (
              <span>
                <span className="font-semibold text-[#1769AA] dark:text-[#38BDF8]">ES:</span>{' '}
                {term.multilingual_equivalents.es}
              </span>
            )}
          </div>
        )}

        {/* Unboxed inline Dialect / Plural / Verb metadata */}
        {(term.egyptian_arabic || term.plural || term.verb_form) && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#435568] dark:text-[#CBD5E1]">
            {term.egyptian_arabic && (
              <span title={t.egyptianArabicLabel} className="inline-flex items-center gap-1">
                <span className="font-semibold text-[#1769AA] dark:text-[#38BDF8]">Egyptian:</span>
                <span className="font-arabic font-medium" dir="rtl">
                  {term.egyptian_arabic}
                </span>
              </span>
            )}

            {term.plural && (
              <span title={t.pluralLabel} className="inline-flex items-center gap-1">
                <span className="font-semibold text-[#526377] dark:text-[#94A3B8]">Plural:</span>
                <span className="font-arabic font-medium" dir="rtl">
                  {term.plural}
                </span>
              </span>
            )}

            {term.verb_form && (
              <span title={t.verbConjugationLabel} className="inline-flex items-center gap-1">
                <span className="font-semibold text-[#526377] dark:text-[#94A3B8]">Verb:</span>
                <span className="font-arabic font-medium" dir="rtl">
                  {typeof term.verb_form === 'object'
                    ? `${term.verb_form.past || ''}`
                    : term.verb_form}
                </span>
              </span>
            )}
          </div>
        )}

        <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed line-clamp-2">
          {term.definition_en}
        </p>

        {/* Contextual example preview */}
        <div className="rounded-lg p-3 bg-[#EAF4FF]/55 dark:bg-[#1A2B40]/60 border border-[#D6E4F0] dark:border-[#233852] space-y-1.5">
          <p className="font-arabic text-base text-[#123B5D] dark:text-white" dir="rtl">
            {term.example_ar}
          </p>
          <p className="text-xs text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
            {term.example_en}
          </p>
        </div>
      </div>

      {/* Card action controls */}
      <div className="pt-3 border-t border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => onSpeak(term.arabic_term, stdSpeakKey)}
            aria-label={isStdSpeaking ? t.stopAudio : `${t.listenTerm}: ${term.english_term}`}
            title={isStdSpeaking ? t.stopAudio : t.listenTerm}
            className={`h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              isStdSpeaking
                ? 'bg-[#1769AA] text-white border-[#1769AA]'
                : 'border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-[#123B5D] dark:text-[#F1F5F9] hover:border-[#1769AA] dark:hover:border-[#38BDF8]'
            }`}
          >
            {isStdSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{isStdSpeaking ? t.stopAudio : t.listenTerm}</span>
          </button>

          {term.egyptian_arabic && (
            <button
              type="button"
              onClick={() => onSpeak(term.egyptian_arabic!, egSpeakKey)}
              aria-label={isEgSpeaking ? t.stopAudio : t.listenEgyptian}
              title={isEgSpeaking ? t.stopAudio : t.listenEgyptian}
              className={`h-9 px-2.5 inline-flex items-center gap-1 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                isEgSpeaking
                  ? 'bg-[#1769AA] text-white border-[#1769AA]'
                  : 'border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-[#435568] dark:text-[#CBD5E1] hover:border-[#1769AA]'
              }`}
            >
              <span>{isEgSpeaking ? t.stopAudio : 'Egyptian'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleSave(term)}
            aria-pressed={isSaved}
            aria-label={isSaved ? t.savedTerm : t.saveTerm}
            title={isSaved ? t.savedTerm : t.saveTerm}
            className={`h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              isSaved
                ? 'bg-[#16A34A]/10 text-[#15803D] dark:text-[#4ADE80] border-[#16A34A]/40'
                : 'border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-[#435568] dark:text-[#CBD5E1] hover:border-[#16A34A] hover:text-[#16A34A]'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span>{isSaved ? t.savedTerm : t.saveTerm}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.shareWhatsApp}
            title={t.shareWhatsApp}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-[#16A34A] hover:bg-[#16A34A]/10 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => onInspect(term)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
        >
          <span>{t.inspectDetails}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
}

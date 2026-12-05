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

  function handleShareWhatsApp() {
    const lines = [
      `*Mawrid Arabic Terminology: ${term.english_term}*`,
      `📖 *${term.arabic_term}* (${term.transliteration})`,
      `📁 ${term.category} · ${term.subcategory || 'General'} (${term.part_of_speech})`,
    ];

    if (term.egyptian_arabic) {
      lines.push(`🇪🇬 Egyptian: ${term.egyptian_arabic} (${term.egyptian_transliteration || ''})`);
    }

    if (term.plural) {
      lines.push(`📚 Plural (الجمع): ${term.plural}`);
    }

    if (term.verb_form) {
      const vf = typeof term.verb_form === 'object'
        ? `${term.verb_form.past || ''} / ${term.verb_form.present || ''} (${term.verb_form.form_number || ''})`
        : String(term.verb_form);
      lines.push(`⚡ Verb Conjugation: ${vf}`);
    }

    lines.push(`💬 ${term.example_ar}`);
    lines.push(`"${term.example_en}"`);

    const text = encodeURIComponent(lines.join('\n'));
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <article className="rounded-xl p-5 flex flex-col justify-between gap-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
      <div className="space-y-3">
        {/* Category & Subcategory metadata header */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#687377] dark:text-[#939CA3]">
          <span className="truncate">
            <span className="font-medium text-[#141B1D] dark:text-[#F3F4F6]">{term.category}</span>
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
            className={`shrink-0 font-medium text-[11px] ${
              term.review_status === 'approved'
                ? 'text-[#0F4C5C] dark:text-[#2DD4BF]'
                : term.review_status === 'flagged'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[#9A7209] dark:text-[#EAB308]'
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
          <p
            className="font-arabic text-2xl font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] leading-relaxed"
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

        {/* Dialect / Plural / Verb Form Highlights */}
        {(term.egyptian_arabic || term.plural || term.verb_form) && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {term.egyptian_arabic && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0F4C5C]/8 dark:bg-[#2DD4BF]/10 text-[#0F4C5C] dark:text-[#2DD4BF] border border-[#0F4C5C]/20 dark:border-[#2DD4BF]/20 font-medium"
                title={t.egyptianArabicLabel}
              >
                <span>🇪🇬</span>
                <span className="font-arabic" dir="rtl">
                  {term.egyptian_arabic}
                </span>
              </span>
            )}

            {term.plural && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F3F2EE] dark:bg-[#22272B] text-[#4A5558] dark:text-[#C2C8CC] border border-[#E5E3DC] dark:border-[#2C3338]"
                title={t.pluralLabel}
              >
                <span className="text-[10px] uppercase font-bold text-[#687377] dark:text-[#939CA3]">
                  ج:
                </span>
                <span className="font-arabic" dir="rtl">
                  {term.plural}
                </span>
              </span>
            )}

            {term.verb_form && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#9A7209]/10 dark:bg-[#EAB308]/15 text-[#9A7209] dark:text-[#EAB308] border border-[#9A7209]/20"
                title={t.verbConjugationLabel}
              >
                <span className="text-[10px] font-bold">فعل:</span>
                <span className="font-arabic" dir="rtl">
                  {typeof term.verb_form === 'object'
                    ? `${term.verb_form.past || ''}`
                    : term.verb_form}
                </span>
              </span>
            )}
          </div>
        )}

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

      {/* Card action controls */}
      <div className="pt-3 border-t border-[#E5E3DC] dark:border-[#2C3338] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Standard Audio */}
          <button
            type="button"
            onClick={() => onSpeak(term.arabic_term, stdSpeakKey)}
            aria-label={isStdSpeaking ? t.stopAudio : `${t.listenTerm}: ${term.english_term}`}
            title={isStdSpeaking ? t.stopAudio : t.listenTerm}
            className={`h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isStdSpeaking
                ? 'bg-[#0F4C5C] text-white border-[#0F4C5C]'
                : 'border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-[#141B1D] dark:text-[#F3F4F6] hover:border-[#0F4C5C] dark:hover:border-[#2DD4BF]'
            }`}
          >
            {isStdSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="whitespace-nowrap">{isStdSpeaking ? t.stopAudio : t.listenTerm}</span>
          </button>

          {/* Egyptian Audio if available */}
          {term.egyptian_arabic && (
            <button
              type="button"
              onClick={() => onSpeak(term.egyptian_arabic!, egSpeakKey)}
              aria-label={isEgSpeaking ? t.stopAudio : t.listenEgyptian}
              title={isEgSpeaking ? t.stopAudio : t.listenEgyptian}
              className={`h-9 px-2 inline-flex items-center gap-1 rounded-lg text-xs font-medium border transition-colors ${
                isEgSpeaking
                  ? 'bg-[#0F4C5C] text-white border-[#0F4C5C]'
                  : 'border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-[#4A5558] dark:text-[#C2C8CC] hover:border-[#0F4C5C]'
              }`}
            >
              <span>🇪🇬</span>
              <span className="whitespace-nowrap">{isEgSpeaking ? t.stopAudio : 'مصري'}</span>
            </button>
          )}

          {/* Save to Study List */}
          <button
            type="button"
            onClick={() => onToggleSave(term)}
            aria-pressed={isSaved}
            aria-label={isSaved ? t.savedTerm : t.saveTerm}
            title={isSaved ? t.savedTerm : t.saveTerm}
            className={`h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isSaved
                ? 'bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 text-[#0F4C5C] dark:text-[#2DD4BF] border-[#0F4C5C]/40 dark:border-[#2DD4BF]/40'
                : 'border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-[#4A5558] dark:text-[#C2C8CC] hover:text-[#141B1D] dark:hover:text-white'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span className="whitespace-nowrap">{isSaved ? t.savedTerm : t.saveTerm}</span>
          </button>

          {/* WhatsApp Share */}
          <button
            type="button"
            onClick={handleShareWhatsApp}
            aria-label={t.shareWhatsApp}
            title={t.shareWhatsApp}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-[#25D366] hover:bg-[#25D366]/10 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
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

import { Bookmark, BookmarkCheck, MessageCircle, Square, Volume2, X } from 'lucide-react';
import { UIStrings } from '../data/i18n.ts';
import { TermEntry, VerbFormConjugation } from '../types/glossary.ts';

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
  const egSpeakKey = `modal-eg-${term.id}`;
  const pluralSpeakKey = `modal-pl-${term.id}`;

  const isTermSpeaking = speakingId === termSpeakKey;
  const isExSpeaking = speakingId === exSpeakKey;
  const isEgSpeaking = speakingId === egSpeakKey;
  const isPluralSpeaking = speakingId === pluralSpeakKey;

  const verbObj: VerbFormConjugation | null =
    typeof term.verb_form === 'object' && term.verb_form !== null
      ? term.verb_form
      : null;

  function handleShareWhatsApp() {
    if (!term) return;
    const lines = [
      `*Mawrid Arabic Terminology: ${term.english_term}*`,
      `📖 *${term.arabic_term}* (${term.transliteration})`,
      `📁 Discipline: ${term.category} · ${term.subcategory || 'General'} (${term.part_of_speech})`,
    ];

    if (term.egyptian_arabic) {
      lines.push(`🇪🇬 Egyptian: ${term.egyptian_arabic} (${term.egyptian_transliteration || ''})`);
    }

    if (term.plural) {
      lines.push(`📚 Plural: ${term.plural} (${term.plural_transliteration || ''})`);
    }

    if (verbObj) {
      lines.push(
        `⚡ Verb Forms: الماضي: ${verbObj.past || '-'} | المضارع: ${verbObj.present || '-'} | المصدر: ${verbObj.masdar || '-'} (${verbObj.form_number || ''})`
      );
    } else if (term.verb_form) {
      lines.push(`⚡ Verb Form: ${term.verb_form}`);
    }

    lines.push(`💬 ${term.example_ar}`);
    lines.push(`"${term.example_en}"`);

    if (term.usage_notes) {
      lines.push(`💡 Note: ${term.usage_notes}`);
    }

    const text = encodeURIComponent(lines.join('\n'));
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="term-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
    >
      <div className="rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E3DC] dark:border-[#2C3338] pb-5">
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#687377] dark:text-[#939CA3]">
              <span className="font-semibold text-[#141B1D] dark:text-[#F3F4F6]">
                {term.category}
              </span>
              {term.subcategory && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{term.subcategory}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="italic">{term.part_of_speech}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  term.review_status === 'approved'
                    ? 'text-[#0F4C5C] dark:text-[#2DD4BF]'
                    : term.review_status === 'flagged'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-[#9A7209] dark:text-[#EAB308]'
                }`}
              >
                {term.review_status === 'approved'
                  ? t.approved
                  : term.review_status === 'flagged'
                  ? t.flagged
                  : t.needsReview}
              </span>
            </div>

            <p
              className="font-arabic text-3xl sm:text-4xl font-bold text-[#0F4C5C] dark:text-[#2DD4BF] pt-1 leading-snug"
              dir="rtl"
            >
              {term.arabic_term}
            </p>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 id="term-modal-title" className="text-xl sm:text-2xl font-bold tracking-tight">
                {term.english_term}
              </h2>
              <span className="text-sm italic text-[#687377] dark:text-[#939CA3]">
                {term.transliteration}
              </span>
            </div>

            {term.english_meanings && term.english_meanings.length > 1 && (
              <p className="text-xs text-[#687377] dark:text-[#939CA3]">
                Also means:{' '}
                <span className="text-[#141B1D] dark:text-[#F3F4F6]">
                  {term.english_meanings.join(', ')}
                </span>
              </p>
            )}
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

        {/* Primary Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Standard Audio */}
          <button
            type="button"
            onClick={() => onSpeak(term.arabic_term, termSpeakKey)}
            className="h-10 px-3.5 inline-flex items-center gap-2 rounded-lg text-sm font-medium bg-[#0F4C5C] hover:bg-[#0B3A47] text-white transition-colors"
          >
            {isTermSpeaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isTermSpeaking ? t.stopAudio : t.listenTerm}</span>
          </button>

          {/* Example Audio */}
          <button
            type="button"
            onClick={() => onSpeak(term.example_ar, exSpeakKey)}
            className="h-10 px-3.5 inline-flex items-center gap-2 rounded-lg text-sm font-medium border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] hover:border-[#0F4C5C] dark:hover:border-[#2DD4BF] transition-colors"
          >
            {isExSpeaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isExSpeaking ? t.stopAudio : t.listenExample}</span>
          </button>

          {/* Save to Study List */}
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

          {/* WhatsApp Share */}
          <button
            type="button"
            onClick={handleShareWhatsApp}
            title={t.shareWhatsApp}
            className="h-10 px-3.5 inline-flex items-center gap-2 rounded-lg text-sm font-medium border border-[#25D366]/40 bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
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

        {/* Dialect: Egyptian Arabic block */}
        {term.egyptian_arabic && (
          <div className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#121517] border border-[#E5E3DC] dark:border-[#2C3338] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] flex items-center gap-1.5">
                <span>🇪🇬</span>
                <span>{t.egyptianArabicLabel}</span>
              </span>
              <button
                type="button"
                onClick={() => onSpeak(term.egyptian_arabic!, egSpeakKey)}
                className="text-xs font-medium text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1"
              >
                {isEgSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isEgSpeaking ? t.stopAudio : t.listenEgyptian}</span>
              </button>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="font-arabic text-2xl font-bold text-[#141B1D] dark:text-white" dir="rtl">
                {term.egyptian_arabic}
              </p>
              {term.egyptian_transliteration && (
                <span className="text-xs italic text-[#687377] dark:text-[#939CA3]">
                  {term.egyptian_transliteration}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Plural (الجمع) Block */}
        {term.plural && (
          <div className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#121517] border border-[#E5E3DC] dark:border-[#2C3338] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#4A5558] dark:text-[#C2C8CC]">
                {t.pluralLabel}
              </span>
              <button
                type="button"
                onClick={() => onSpeak(term.plural!, pluralSpeakKey)}
                className="text-xs font-medium text-[#4A5558] dark:text-[#C2C8CC] hover:underline inline-flex items-center gap-1"
              >
                {isPluralSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isPluralSpeaking ? t.stopAudio : t.listenPlural}</span>
              </button>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="font-arabic text-2xl font-bold text-[#141B1D] dark:text-white" dir="rtl">
                {term.plural}
              </p>
              {term.plural_transliteration && (
                <span className="text-xs italic text-[#687377] dark:text-[#939CA3]">
                  {term.plural_transliteration}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Verb Conjugation Grid */}
        {(verbObj || term.verb_form) && (
          <div className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#121517] border border-[#E5E3DC] dark:border-[#2C3338] space-y-3">
            <span className="text-xs font-semibold text-[#9A7209] dark:text-[#EAB308] block">
              {t.verbConjugationLabel}
            </span>
            {verbObj ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="rounded-lg p-2.5 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                  <span className="text-[11px] text-[#687377] dark:text-[#939CA3] block">{t.verbPast}</span>
                  <p className="font-arabic text-lg font-bold text-[#0F4C5C] dark:text-[#2DD4BF] mt-1" dir="rtl">
                    {verbObj.past || '-'}
                  </p>
                </div>
                <div className="rounded-lg p-2.5 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                  <span className="text-[11px] text-[#687377] dark:text-[#939CA3] block">{t.verbPresent}</span>
                  <p className="font-arabic text-lg font-bold text-[#0F4C5C] dark:text-[#2DD4BF] mt-1" dir="rtl">
                    {verbObj.present || '-'}
                  </p>
                </div>
                <div className="rounded-lg p-2.5 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                  <span className="text-[11px] text-[#687377] dark:text-[#939CA3] block">{t.verbMasdar}</span>
                  <p className="font-arabic text-lg font-bold text-[#0F4C5C] dark:text-[#2DD4BF] mt-1" dir="rtl">
                    {verbObj.masdar || '-'}
                  </p>
                </div>
                <div className="rounded-lg p-2.5 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                  <span className="text-[11px] text-[#687377] dark:text-[#939CA3] block">{t.verbFormNumber}</span>
                  <p className="text-xs font-semibold text-[#141B1D] dark:text-[#F3F4F6] mt-2">
                    {verbObj.form_number || '-'}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm font-arabic" dir="rtl">
                {String(term.verb_form)}
              </p>
            )}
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

        {/* Source Notes & Audit flag info */}
        {term.source_notes && (
          <div className="rounded-lg p-3 bg-[#FAF9F6] dark:bg-[#121517] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1 text-xs">
            <span className="font-semibold text-[#687377] dark:text-[#939CA3] block">
              {t.sourceNotesLabel}
            </span>
            <p className="text-[#4A5558] dark:text-[#C2C8CC] italic">{term.source_notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}

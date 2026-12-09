import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { UIStrings } from '../data/i18n.ts';
import { evaluatePronunciation, fetchTermByIdOrSlug } from '../services/api.ts';
import { PronunciationFeedback, TermEntry, VerbFormConjugation } from '../types/glossary.ts';

interface TermDetailPageProps {
  termId: string;
  initialTerm: TermEntry | null;
  allTerms: TermEntry[];
  t: UIStrings;
  isSaved: boolean;
  speakingId: string | null;
  audioWarning: string | null;
  hasActiveSearch: boolean;
  onBack: () => void;
  onOpenDiscipline: (disciplineName: string) => void;
  onSelectRelated: (term: TermEntry) => void;
  onToggleSave: (term: TermEntry) => void;
  onSpeak: (text: string, id: string) => void;
}

export function TermDetailPage({
  termId,
  initialTerm,
  allTerms,
  t,
  isSaved,
  speakingId,
  audioWarning,
  hasActiveSearch,
  onBack,
  onOpenDiscipline,
  onSelectRelated,
  onToggleSave,
  onSpeak,
}: TermDetailPageProps) {
  const [fetchedTerm, setFetchedTerm] = useState<TermEntry | null>(initialTerm);
  const [serverRelated, setServerRelated] = useState<TermEntry[]>([]);
  const [loadingTerm, setLoadingTerm] = useState<boolean>(!initialTerm);
  const [notFound, setNotFound] = useState(false);

  const [attemptInput, setAttemptInput] = useState('');
  const [listeningMic, setListeningMic] = useState(false);
  const [checkingPronunciation, setCheckingPronunciation] = useState(false);
  const [feedback, setFeedback] = useState<PronunciationFeedback | null>(null);
  const [pronunciationError, setPronunciationError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    let cancelled = false;
    setNotFound(false);

    if (initialTerm && (initialTerm.id === termId || initialTerm.slug === termId)) {
      setFetchedTerm(initialTerm);
      setLoadingTerm(false);
    } else {
      setLoadingTerm(true);
    }

    fetchTermByIdOrSlug(termId, true)
      .then((res) => {
        if (cancelled) return;
        const { related, ...entry } = res;
        setFetchedTerm(entry);
        setServerRelated(Array.isArray(related) ? related : []);
        setNotFound(false);
      })
      .catch(() => {
        if (cancelled) return;
        if (!initialTerm) {
          setNotFound(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingTerm(false);
      });

    return () => {
      cancelled = true;
    };
  }, [termId, initialTerm]);

  const term = fetchedTerm || initialTerm;

  useEffect(() => {
    setAttemptInput('');
    setFeedback(null);
    setPronunciationError(null);
    setListeningMic(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [termId]);

  const verbObj: VerbFormConjugation | null =
    term && typeof term.verb_form === 'object' && term.verb_form !== null ? term.verb_form : null;

  const relatedTerms = useMemo(() => {
    if (!term) return [];
    if (serverRelated.length > 0) return serverRelated;
    const sameDisc = allTerms.filter(
      (item) =>
        item.id !== term.id &&
        (item.discipline || item.category) === (term.discipline || term.category)
    );
    return sameDisc.slice(0, 6);
  }, [allTerms, serverRelated, term]);

  const primaryDiscipline = term ? term.discipline || term.category : '';

  const whatsappUrl = useMemo(() => {
    if (!term) return '#';
    const lines = [
      `*Mawrid Terminology Reference: ${term.english_term}*`,
      `Arabic: *${term.arabic_term}* (${term.transliteration})`,
      `Discipline: ${primaryDiscipline} · ${term.subcategory || 'General'} (${term.part_of_speech})`,
    ];
    if (term.multilingual_equivalents?.fr) {
      lines.push(`French: ${term.multilingual_equivalents.fr}`);
    }
    if (term.multilingual_equivalents?.es) {
      lines.push(`Spanish: ${term.multilingual_equivalents.es}`);
    }
    if (term.egyptian_arabic) {
      lines.push(
        `Egyptian Arabic: ${term.egyptian_arabic} (${term.egyptian_transliteration || ''})`
      );
    }
    if (term.plural) {
      lines.push(`Plural: ${term.plural} (${term.plural_transliteration || ''})`);
    }
    if (verbObj) {
      lines.push(
        `Verb Forms: Past ${verbObj.past || '-'} | Present ${verbObj.present || '-'} | Masdar ${verbObj.masdar || '-'}`
      );
    }
    lines.push(`${term.example_ar}`);
    lines.push(`"${term.example_en}"`);
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [primaryDiscipline, term, verbObj]);

  if (loadingTerm && !term) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center justify-center gap-3 text-sm text-[#526377] dark:text-[#94A3B8]">
        <Loader2 className="w-7 h-7 animate-spin text-[#1769AA] dark:text-[#38BDF8]" />
        <span>Loading terminology details...</span>
      </div>
    );
  }

  if (notFound || !term) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-5 text-center">
        <div className="rounded-2xl p-8 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-4">
          <h1 className="text-xl font-bold text-[#123B5D] dark:text-white">
            Terminology entry not found
          </h1>
          <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
            This entry may have been moved or removed. Return to search to explore all curated terminology.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="h-10 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backToSearch}</span>
          </button>
        </div>
      </div>
    );
  }

  const termSpeakKey = `detail-term-${term.id}`;
  const exSpeakKey = `detail-ex-${term.id}`;
  const egSpeakKey = `detail-eg-${term.id}`;
  const pluralSpeakKey = `detail-pl-${term.id}`;
  const feedbackSpeakKey = `detail-fb-${term.id}`;

  const isTermSpeaking = speakingId === termSpeakKey;
  const isExSpeaking = speakingId === exSpeakKey;
  const isEgSpeaking = speakingId === egSpeakKey;
  const isPluralSpeaking = speakingId === pluralSpeakKey;
  const isFeedbackSpeaking = speakingId === feedbackSpeakKey;

  const supportsSpeechRecognition =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  function handleMicPractice() {
    setPronunciationError(null);
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setPronunciationError(
        'Voice capture is not available in this browser. Type your attempt in Arabic or transliteration below for English coaching.'
      );
      return;
    }

    if (listeningMic && recognitionRef.current) {
      recognitionRef.current.stop();
      setListeningMic(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'ar-SA';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recognitionRef.current = rec;

    rec.onstart = () => setListeningMic(true);
    rec.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setAttemptInput(transcript);
        void submitPronunciationCheck(transcript);
      }
    };
    rec.onerror = () => {
      setListeningMic(false);
      setPronunciationError(
        'Could not capture Arabic speech cleanly. Try speaking closer to the microphone or type your attempt below.'
      );
    };
    rec.onend = () => setListeningMic(false);
    rec.start();
  }

  async function submitPronunciationCheck(inputText = attemptInput) {
    if (!term) return;
    const cleaned = inputText.trim();
    if (!cleaned || checkingPronunciation) return;

    setCheckingPronunciation(true);
    setPronunciationError(null);
    try {
      const data = await evaluatePronunciation({
        targetArabic: term.arabic_term,
        targetTransliteration: term.transliteration,
        spokenInput: cleaned,
        egyptianArabic: term.egyptian_arabic,
      });
      setFeedback(data);
    } catch (err: any) {
      setPronunciationError(
        err.message || 'Unable to generate English pronunciation feedback right now.'
      );
    } finally {
      setCheckingPronunciation(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void submitPronunciationCheck(attemptInput);
  }

  const hasLinguisticDistinctions = Boolean(
    term.literal_translation ||
      term.natural_standard_arabic ||
      term.natural_egyptian_arabic ||
      term.linguistic_context
  );

  const hasMultilingualEquivalents = Boolean(
    term.multilingual_equivalents?.fr ||
      term.multilingual_equivalents?.es ||
      term.multilingual_equivalents?.de ||
      term.multilingual_equivalents?.tr ||
      term.egyptian_arabic
  );

  const verifiedDisplay =
    term.verified_at ||
    (term.review_status === 'approved' && term.updated_at ? term.updated_at.slice(0, 10) : null);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Top Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-4 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] hover:border-[#1769AA] dark:hover:border-[#38BDF8] text-sm font-semibold text-[#123B5D] dark:text-[#60A5FA] inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{hasActiveSearch ? 'Back to Search Results' : t.backToSearch}</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#526377] dark:text-[#94A3B8]">
          <button
            type="button"
            onClick={() => onOpenDiscipline(primaryDiscipline)}
            className="font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline"
          >
            {primaryDiscipline}
          </button>
          {term.subcategory && <span>· {term.subcategory}</span>}
          <span>· {term.part_of_speech}</span>
          <span>·</span>
          <span
            className={
              term.review_status === 'approved'
                ? 'text-[#16A34A] dark:text-[#4ADE80] font-semibold'
                : term.review_status === 'flagged'
                ? 'text-rose-600 dark:text-rose-400 font-semibold'
                : 'text-amber-700 dark:text-amber-300 font-semibold'
            }
          >
            {term.review_status === 'approved'
              ? t.approved
              : term.review_status === 'flagged'
              ? t.flagged
              : t.needsReview}
          </span>
        </div>
      </div>

      {/* Main Terminology Reference Card */}
      <article className="rounded-2xl bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] shadow-sm p-6 sm:p-8 space-y-6">
        {/* Headword & Core Bilingual Equivalents */}
        <div className="space-y-2 border-b border-[#D6E4F0] dark:border-[#233852] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526377] dark:text-[#94A3B8]">
            <span>
              {t.disciplineLabel}:{' '}
              <button
                type="button"
                onClick={() => onOpenDiscipline(primaryDiscipline)}
                className="font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline"
              >
                {primaryDiscipline}
              </button>
            </span>
            <span className="font-mono text-[11px]">
              {t.termIdLabel}: {term.id}
            </span>
          </div>

          <p
            className="font-arabic text-4xl sm:text-5xl font-bold text-[#1769AA] dark:text-[#38BDF8] leading-snug pt-1"
            dir="rtl"
          >
            {term.arabic_term}
          </p>

          <div className="flex flex-wrap items-baseline gap-3 pt-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#123B5D] dark:text-white">
              {term.english_term}
            </h1>
            {term.transliteration && (
              <span className="text-base italic text-[#526377] dark:text-[#94A3B8]" dir="ltr">
                {term.transliteration}
              </span>
            )}
          </div>

          {term.english_meanings && term.english_meanings.length > 0 && (
            <p className="text-xs sm:text-sm text-[#526377] dark:text-[#94A3B8]">
              Alternative / domain senses:{' '}
              <span className="font-medium text-[#263445] dark:text-[#CBD5E1]">
                {term.english_meanings.join(', ')}
              </span>
            </p>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSpeak(term.arabic_term, termSpeakKey)}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-xl text-sm font-semibold bg-[#1769AA] hover:bg-[#123B5D] text-white transition-colors whitespace-nowrap shrink-0"
          >
            {isTermSpeaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isTermSpeaking ? t.stopAudio : t.listenTerm}</span>
          </button>

          {term.example_ar && (
            <button
              type="button"
              onClick={() => onSpeak(term.example_ar, exSpeakKey)}
              className="h-10 px-4 inline-flex items-center gap-2 rounded-xl text-sm font-medium border border-[#D6E4F0] dark:border-[#233852] bg-[#EAF4FF]/60 dark:bg-[#1A2B40] text-[#123B5D] dark:text-[#CBD5E1] hover:border-[#1769AA] transition-colors whitespace-nowrap shrink-0"
            >
              {isExSpeaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isExSpeaking ? t.stopAudio : t.listenExample}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleSave(term)}
            aria-pressed={isSaved}
            className={`h-10 px-4 inline-flex items-center gap-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isSaved
                ? 'bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#16A34A] dark:text-[#4ADE80] border border-[#16A34A]/50'
                : 'bg-[#16A34A] hover:bg-[#15803D] text-white'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            <span>{isSaved ? t.savedTerm : t.saveTerm}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-10 px-4 inline-flex items-center gap-2 rounded-xl text-sm font-medium border border-[#16A34A]/40 bg-[#16A34A]/10 text-[#15803D] dark:text-[#4ADE80] hover:bg-[#16A34A]/20 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
        </div>

        {audioWarning && (
          <div
            role="status"
            className="rounded-lg p-3 text-xs bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300"
          >
            {audioWarning}
          </div>
        )}

        {/* Multilingual Equivalents (French, Spanish, Egyptian Arabic, Plural) */}
        {(hasMultilingualEquivalents || term.plural) && (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526377] dark:text-[#94A3B8]">
              {t.multilingualEquivalentsLabel}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {term.multilingual_equivalents?.fr && (
                <div className="rounded-xl p-4 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                  <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] block">
                    French Equivalent (Français)
                  </span>
                  <p className="text-lg font-semibold text-[#123B5D] dark:text-white" dir="ltr">
                    {term.multilingual_equivalents.fr}
                  </p>
                </div>
              )}

              {term.multilingual_equivalents?.es && (
                <div className="rounded-xl p-4 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                  <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] block">
                    Spanish Equivalent (Español)
                  </span>
                  <p className="text-lg font-semibold text-[#123B5D] dark:text-white" dir="ltr">
                    {term.multilingual_equivalents.es}
                  </p>
                </div>
              )}

              {term.egyptian_arabic && (
                <div className="rounded-xl p-4 bg-[#EAF4FF]/60 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8]">
                      {t.egyptianArabicLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSpeak(term.egyptian_arabic!, egSpeakKey)}
                      className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1"
                    >
                      {isEgSpeaking ? (
                        <Square className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>{isEgSpeaking ? t.stopAudio : 'Listen'}</span>
                    </button>
                  </div>
                  <p className="font-arabic text-2xl font-bold text-[#123B5D] dark:text-white" dir="rtl">
                    {term.egyptian_arabic}
                  </p>
                  {term.egyptian_transliteration && (
                    <p className="text-xs italic text-[#526377] dark:text-[#94A3B8]" dir="ltr">
                      {term.egyptian_transliteration}
                    </p>
                  )}
                </div>
              )}

              {term.plural && (
                <div className="rounded-xl p-4 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#435568] dark:text-[#CBD5E1]">
                      {t.pluralLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSpeak(term.plural!, pluralSpeakKey)}
                      className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1"
                    >
                      {isPluralSpeaking ? (
                        <Square className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>{isPluralSpeaking ? t.stopAudio : 'Listen'}</span>
                    </button>
                  </div>
                  <p className="font-arabic text-2xl font-bold text-[#123B5D] dark:text-white" dir="rtl">
                    {term.plural}
                  </p>
                  {term.plural_transliteration && (
                    <p className="text-xs italic text-[#526377] dark:text-[#94A3B8]" dir="ltr">
                      {term.plural_transliteration}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Definitions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526377] dark:text-[#94A3B8] mb-1.5">
              {t.defEn}
            </h2>
            <p className="text-sm text-[#263445] dark:text-[#CBD5E1] leading-relaxed">
              {term.definition_en}
            </p>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526377] dark:text-[#94A3B8] mb-1.5">
              {t.defAr}
            </h2>
            <p className="font-arabic text-lg text-[#123B5D] dark:text-white" dir="rtl">
              {term.definition_ar}
            </p>
          </div>
        </div>

        {/* Detailed Explanation */}
        {term.detailed_explanation && (
          <div className="rounded-xl p-4 sm:p-5 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1769AA] dark:text-[#38BDF8]">
              {t.detailedExplanationLabel}
            </h2>
            <p className="text-sm text-[#263445] dark:text-[#CBD5E1] leading-relaxed">
              {term.detailed_explanation}
            </p>
          </div>
        )}

        {/* Linguistic Distinctions: Literal vs Natural MSA vs Natural Egyptian */}
        {hasLinguisticDistinctions && (
          <div className="rounded-xl p-4 bg-[#EAF4FF]/45 dark:bg-[#1A2B40]/60 border border-[#D6E4F0] dark:border-[#233852] space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1769AA] dark:text-[#38BDF8]">
              Arabic Nuance & Dialect Distinction
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {term.literal_translation && (
                <div className="p-3 rounded-lg bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
                  <span className="font-semibold text-[#526377] dark:text-[#94A3B8] block mb-0.5">
                    Literal Meaning
                  </span>
                  <p className="text-sm text-[#123B5D] dark:text-white">
                    {term.literal_translation}
                  </p>
                </div>
              )}
              {term.natural_standard_arabic && (
                <div className="p-3 rounded-lg bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
                  <span className="font-semibold text-[#526377] dark:text-[#94A3B8] block mb-0.5">
                    Natural Standard Arabic
                  </span>
                  <p className="font-arabic text-base font-bold text-[#1769AA] dark:text-[#38BDF8]" dir="rtl">
                    {term.natural_standard_arabic}
                  </p>
                </div>
              )}
              {term.natural_egyptian_arabic && (
                <div className="p-3 rounded-lg bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
                  <span className="font-semibold text-[#526377] dark:text-[#94A3B8] block mb-0.5">
                    Natural Egyptian Arabic
                  </span>
                  <p className="font-arabic text-base font-bold text-[#123B5D] dark:text-white" dir="rtl">
                    {term.natural_egyptian_arabic}
                  </p>
                </div>
              )}
            </div>
            {term.linguistic_context && (
              <p className="text-xs sm:text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
                {term.linguistic_context}
              </p>
            )}
          </div>
        )}

        {/* Verb Conjugation Grid */}
        {(verbObj || term.verb_form) && (
          <div className="rounded-xl p-4 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-3">
            <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] block">
              {t.verbConjugationLabel}
            </span>
            {verbObj ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="rounded-lg p-3 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
                  <span className="text-[11px] text-[#526377] dark:text-[#94A3B8] block">
                    {t.verbPast}
                  </span>
                  <p className="font-arabic text-xl font-bold text-[#1769AA] dark:text-[#38BDF8] mt-1" dir="rtl">
                    {verbObj.past || '-'}
                  </p>
                </div>
                <div className="rounded-lg p-3 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
                  <span className="text-[11px] text-[#526377] dark:text-[#94A3B8] block">
                    {t.verbPresent}
                  </span>
                  <p className="font-arabic text-xl font-bold text-[#1769AA] dark:text-[#38BDF8] mt-1" dir="rtl">
                    {verbObj.present || '-'}
                  </p>
                </div>
                <div className="rounded-lg p-3 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
                  <span className="text-[11px] text-[#526377] dark:text-[#94A3B8] block">
                    {t.verbMasdar}
                  </span>
                  <p className="font-arabic text-xl font-bold text-[#1769AA] dark:text-[#38BDF8] mt-1" dir="rtl">
                    {verbObj.masdar || '-'}
                  </p>
                </div>
                <div className="rounded-lg p-3 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
                  <span className="text-[11px] text-[#526377] dark:text-[#94A3B8] block">
                    {t.verbFormNumber}
                  </span>
                  <p className="text-xs font-semibold text-[#123B5D] dark:text-white mt-2">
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

        {/* Contextual Example */}
        <div className="rounded-xl p-4 sm:p-5 space-y-2 bg-[#EAF4FF]/50 dark:bg-[#1A2B40]/60 border border-[#D6E4F0] dark:border-[#233852]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1769AA] dark:text-[#38BDF8]">
            {t.exampleLabel}
          </h2>
          <p className="font-arabic text-xl text-[#123B5D] dark:text-white" dir="rtl">
            {term.example_ar}
          </p>
          <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">{term.example_en}</p>
        </div>

        {/* Pronunciation Practice & English Coaching */}
        <div className="rounded-xl p-5 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#123B5D] dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#16A34A]" />
                <span>Pronunciation Practice & Coaching</span>
              </h2>
              <p className="text-xs text-[#526377] dark:text-[#94A3B8] mt-0.5">
                Speak into your microphone or type your reading to receive English pronunciation feedback.
              </p>
            </div>
            {supportsSpeechRecognition && (
              <button
                type="button"
                onClick={handleMicPractice}
                className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  listeningMic
                    ? 'bg-rose-600 text-white'
                    : 'bg-[#1769AA] hover:bg-[#123B5D] text-white'
                }`}
              >
                {listeningMic ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{listeningMic ? 'Stop Listening' : 'Speak Arabic'}</span>
              </button>
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={attemptInput}
              onChange={(e) => setAttemptInput(e.target.value)}
              placeholder={`Type your Arabic or phonetic reading (e.g. ${term.transliteration || term.arabic_term})...`}
              className="flex-1 h-10 px-3.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] text-sm focus:outline-none focus:border-[#1769AA]"
            />
            <button
              type="submit"
              disabled={!attemptInput.trim() || checkingPronunciation}
              className="h-10 px-4 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {checkingPronunciation ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>{checkingPronunciation ? 'Analyzing...' : 'Check Pronunciation'}</span>
            </button>
          </form>

          {pronunciationError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{pronunciationError}</p>
          )}

          {feedback && (
            <div className="rounded-xl p-4 bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#D6E4F0] dark:border-[#233852]">
                <span className="text-xs font-bold text-[#123B5D] dark:text-white">
                  Pronunciation Evaluation
                </span>
                <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                  <span className="text-[#1769AA] dark:text-[#38BDF8]">
                    {feedback.assessmentLabel}
                  </span>
                  <span className="text-[#16A34A] dark:text-[#4ADE80]">
                    {feedback.accuracyScore}% Match
                  </span>
                </div>
              </div>

              {feedback.pronunciationIssue && (
                <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-xs">
                  <span className="font-semibold text-amber-900 dark:text-amber-300">
                    Pronunciation Focus:{' '}
                  </span>
                  <span className="text-[#263445] dark:text-[#CBD5E1]">
                    {feedback.pronunciationIssue}
                  </span>
                </div>
              )}

              <p className="text-sm text-[#263445] dark:text-[#CBD5E1] leading-relaxed">
                {feedback.feedbackEn}
              </p>

              {(feedback.syllableBreakdown ||
                feedback.correctedArabic ||
                feedback.correctedTransliteration) && (
                <div className="p-3 rounded-lg bg-[#EAF4FF]/60 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#526377] dark:text-[#94A3B8]">
                      Correct Arabic & Audio Demonstration
                    </span>
                    {feedback.correctedArabic && (
                      <button
                        type="button"
                        onClick={() => onSpeak(feedback.correctedArabic, feedbackSpeakKey)}
                        className="h-8 px-3 rounded-lg bg-[#1769AA] hover:bg-[#123B5D] text-white font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        {isFeedbackSpeaking ? (
                          <Square className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {isFeedbackSpeaking ? t.stopAudio : 'Hear Correct Pronunciation'}
                        </span>
                      </button>
                    )}
                  </div>

                  {feedback.syllableBreakdown && (
                    <p className="font-mono font-semibold text-[#123B5D] dark:text-white" dir="ltr">
                      Syllables: {feedback.syllableBreakdown}
                    </p>
                  )}

                  {(feedback.correctedArabic || feedback.correctedTransliteration) && (
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1.5 border-t border-[#D6E4F0]/80 dark:border-[#233852]">
                      {feedback.correctedArabic && (
                        <span
                          className="font-arabic text-lg font-bold text-[#1769AA] dark:text-[#38BDF8]"
                          dir="rtl"
                        >
                          {feedback.correctedArabic}
                        </span>
                      )}
                      {feedback.correctedTransliteration && (
                        <span className="font-mono text-[#435568] dark:text-[#CBD5E1]" dir="ltr">
                          {feedback.correctedTransliteration}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {feedback.articulationTips && feedback.articulationTips.length > 0 && (
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                    Practical Correction Tips
                  </span>
                  <ul className="list-disc list-inside space-y-1 text-xs text-[#435568] dark:text-[#CBD5E1]">
                    {feedback.articulationTips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Synonyms, Idioms & Usage Notes */}
        {((term.synonyms_en && term.synonyms_en.length > 0) ||
          (term.synonyms_ar && term.synonyms_ar.length > 0)) && (
          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526377] dark:text-[#94A3B8]">
              {t.synonymsLabel}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              {term.synonyms_ar?.map((syn) => (
                <span
                  key={syn}
                  dir="rtl"
                  className="font-arabic text-base text-[#1769AA] dark:text-[#38BDF8]"
                >
                  {syn}
                </span>
              ))}
              {term.synonyms_en?.map((syn) => (
                <span key={syn} className="text-[#435568] dark:text-[#CBD5E1]">
                  {syn}
                </span>
              ))}
            </div>
          </div>
        )}

        {term.idioms && term.idioms.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526377] dark:text-[#94A3B8]">
              {t.idiomsLabel}
            </h2>
            <ul className="space-y-2">
              {term.idioms.map((idiom) => (
                <li
                  key={idiom.en}
                  className="rounded-lg p-3 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852]"
                >
                  <div
                    className="font-arabic text-lg font-medium text-[#1769AA] dark:text-[#38BDF8]"
                    dir="rtl"
                  >
                    {idiom.ar}
                  </div>
                  <div className="text-sm mt-1">{idiom.en}</div>
                  {idiom.transliteration && (
                    <div className="text-xs italic text-[#526377] dark:text-[#94A3B8] mt-0.5" dir="ltr">
                      {idiom.transliteration}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {term.usage_notes && (
          <div className="space-y-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526377] dark:text-[#94A3B8]">
              {t.usageNotesLabel}
            </h2>
            <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
              {term.usage_notes}
            </p>
          </div>
        )}

        {/* Provenance: Source Reference, Editorial Notes & Date of Verification */}
        <div className="rounded-xl p-4 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <span className="font-semibold text-[#526377] dark:text-[#94A3B8] inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#1769AA] dark:text-[#38BDF8]" />
              <span>{t.sourceReferenceLabel}</span>
            </span>
            <p className="text-[#263445] dark:text-[#CBD5E1]">
              {term.source_reference || term.source_notes || 'Mawrid Multilingual Terminology Board'}
            </p>
            {term.source_reference && term.source_notes && (
              <p className="text-[11px] italic text-[#526377] dark:text-[#94A3B8]">
                {term.source_notes}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <span className="font-semibold text-[#526377] dark:text-[#94A3B8] inline-flex items-center gap-1.5">
              <CalendarCheck className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
              <span>{t.verifiedAtLabel}</span>
            </span>
            <p className="text-[#263445] dark:text-[#CBD5E1] tabular-nums">
              {verifiedDisplay
                ? `${verifiedDisplay} · ${t.approved}`
                : term.review_status === 'flagged'
                ? t.flagged
                : t.needsReview}
            </p>
          </div>
        </div>
      </article>

      {/* Related Terminology */}
      {relatedTerms.length > 0 && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#123B5D] dark:text-white">
              Related Terminology in {primaryDiscipline}
            </h2>
            <button
              type="button"
              onClick={() => onOpenDiscipline(primaryDiscipline)}
              className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1"
            >
              <span>Browse discipline</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {relatedTerms.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectRelated(rel)}
                className="rounded-xl p-4 text-start bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] hover:border-[#1769AA] dark:hover:border-[#38BDF8] transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <span className="text-[11px] text-[#526377] dark:text-[#94A3B8]">
                    {rel.subcategory || rel.discipline || rel.category}
                  </span>
                  <p
                    className="font-arabic text-xl font-bold text-[#1769AA] dark:text-[#38BDF8]"
                    dir="rtl"
                  >
                    {rel.arabic_term}
                  </p>
                  <p className="text-sm font-semibold text-[#123B5D] dark:text-white">
                    {rel.english_term}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                  <span>{t.inspectDetails}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

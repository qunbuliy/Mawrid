import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  MessageSquare,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { DeepExplanation, ExplanationLevel, PersonalGlossaryEntry } from '../types/glossary.ts';
import { speakArabic } from '../utils/speech.ts';

interface DeepExplanationModalProps {
  explanation: DeepExplanation | null;
  loading: boolean;
  error?: string | null;
  activeLevel: ExplanationLevel;
  sourceDocTitle?: string;
  sourcePage?: number | string;
  onLevelChange: (level: ExplanationLevel) => void;
  onClose: () => void;
  onRetry?: () => void;
  onSaveToPersonalGlossary: (entry: Omit<PersonalGlossaryEntry, 'id' | 'created_at'>) => void;
  onAskFollowUp: (question: string) => void;
}

export function DeepExplanationModal({
  explanation,
  loading,
  error,
  activeLevel,
  sourceDocTitle,
  sourcePage,
  onLevelChange,
  onClose,
  onRetry,
  onSaveToPersonalGlossary,
  onAskFollowUp,
}: DeepExplanationModalProps) {
  const [activeTab, setActiveTab] = useState<
    | 'translation'
    | 'vocab'
    | 'grammar'
    | 'semantics'
    | 'rhetoric'
    | 'history'
    | 'context'
    | 'dialect'
    | 'quiz'
  >('translation');

  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!explanation && !loading && !error) return null;

  function toggleAnswer(idx: number) {
    setRevealedAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  function handleCopyText() {
    if (!explanation?.original_text) return;
    navigator.clipboard.writeText(explanation.original_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleSaveGlossary() {
    if (!explanation) return;
    const cand = explanation.glossary_candidate;
    const primaryVocab = explanation.vocabulary?.[0];

    const word = cand?.word || primaryVocab?.word || explanation.original_text.slice(0, 40);
    const meaning = cand?.english_meaning || explanation.translation.english;

    onSaveToPersonalGlossary({
      arabic_word: word,
      english_meaning: meaning,
      root: cand?.root || primaryVocab?.root,
      morphological_form: cand?.morphology || primaryVocab?.wazn,
      grammatical_explanation: cand?.grammar || explanation.grammar_morphology?.irab,
      semantic_explanation:
        explanation.semantics?.literal_vs_figurative || explanation.translation.contextual,
      example_sentence: cand?.example_sentence || explanation.original_text,
      source_book: sourceDocTitle,
      page_number: sourcePage,
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  }

  function submitFollowUp(e: React.FormEvent) {
    e.preventDefault();
    if (!followUpQuestion.trim()) return;
    onAskFollowUp(followUpQuestion.trim());
    setFollowUpQuestion('');
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between gap-3 bg-[#F7FAFE] dark:bg-[#0D1622]">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#EAF4FF] dark:bg-[#1A2B40] flex items-center justify-center text-[#1769AA] dark:text-[#38BDF8]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#123B5D] dark:text-white">
                Deep Arabic Passage Analysis
              </h2>
              <p className="text-xs text-[#526377] dark:text-[#94A3B8]">
                {sourceDocTitle ? `Source: ${sourceDocTitle}` : 'Multi-dimensional English breakdown'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:inline-flex p-0.5 rounded-lg bg-[#EAF4FF] dark:bg-[#1A2B40] text-xs font-medium">
              {(
                [
                  { id: 'beginner', label: 'Beginner' },
                  { id: 'intermediate', label: 'Intermediate' },
                  { id: 'advanced', label: 'Academic' },
                ] as const
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onLevelChange(lvl.id)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    activeLevel === lvl.id
                      ? 'bg-white dark:bg-[#132030] text-[#1769AA] dark:text-[#38BDF8] shadow-xs font-semibold'
                      : 'text-[#526377] dark:text-[#94A3B8]'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-[#526377] hover:text-[#123B5D] dark:hover:text-white hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Selected Original Arabic Passage */}
        <div className="p-5 border-b border-[#D6E4F0] dark:border-[#233852] bg-[#EAF4FF]/45 dark:bg-[#0D1622]">
          <div className="flex items-center justify-between text-xs text-[#526377] dark:text-[#94A3B8] mb-1.5">
            <span className="font-semibold text-[#1769AA] dark:text-[#38BDF8]">
              Selected Arabic Passage
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => explanation?.original_text && speakArabic(explanation.original_text)}
                className="inline-flex items-center gap-1 text-[#1769AA] dark:text-[#38BDF8] hover:underline font-medium"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen</span>
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center gap-1 hover:text-[#123B5D] dark:hover:text-white"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
          <p
            dir="rtl"
            className="font-arabic text-xl sm:text-2xl font-bold text-[#123B5D] dark:text-white leading-relaxed select-all"
          >
            {explanation?.original_text || 'Analyzing selected Arabic passage...'}
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 border-b border-[#D6E4F0] dark:border-[#233852] flex items-center gap-1 overflow-x-auto text-xs font-medium py-2 bg-white dark:bg-[#132030]">
          {(
            [
              { id: 'translation', label: 'Translation' },
              { id: 'vocab', label: 'Vocabulary & Roots' },
              { id: 'grammar', label: 'Grammar & Iʿrab' },
              { id: 'semantics', label: 'Semantics' },
              { id: 'rhetoric', label: 'Rhetoric' },
              { id: 'history', label: 'Historical Context' },
              { id: 'context', label: 'Interpretation' },
              { id: 'dialect', label: 'MSA vs. Egyptian' },
              { id: 'quiz', label: 'Review Quiz' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#1769AA] text-white font-semibold'
                  : 'text-[#526377] dark:text-[#94A3B8] hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 rounded-full border-2 border-[#1769AA] border-t-transparent animate-spin" />
              <p className="text-sm font-medium text-[#526377] dark:text-[#94A3B8]">
                Generating detailed English linguistic analysis...
              </p>
            </div>
          )}

          {!loading && error && (
            <div
              role="alert"
              className="rounded-xl p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 space-y-3"
            >
              <p className="text-sm font-medium">{error}</p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="h-9 px-4 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
                >
                  Retry Analysis
                </button>
              )}
            </div>
          )}

          {!loading && !error && explanation && (
            <>
              {activeTab === 'translation' && (
                <div className="space-y-4">
                  <div className="rounded-xl p-4 bg-[#EAF4FF]/50 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-2">
                    <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] uppercase tracking-wider block">
                      Accurate English Translation
                    </span>
                    <p className="text-base sm:text-lg font-medium text-[#123B5D] dark:text-white">
                      {explanation.translation.english}
                    </p>
                  </div>

                  {explanation.translation.literal && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                        Literal Translation
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1] italic">
                        {explanation.translation.literal}
                      </p>
                    </div>
                  )}

                  {explanation.translation.contextual && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                        Contextual Meaning
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                        {explanation.translation.contextual}
                      </p>
                    </div>
                  )}

                  {explanation.translation.idiomatic_notes && (
                    <div className="rounded-xl p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 space-y-1">
                      <span className="text-xs font-semibold text-amber-800 dark:text-amber-300 block">
                        Idioms & Figures of Speech
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                        {explanation.translation.idiomatic_notes}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'vocab' && (
                <div className="space-y-3">
                  <p className="text-xs text-[#526377] dark:text-[#94A3B8]">
                    Key vocabulary breakdown with Arabic triliteral roots, morphological patterns (wazn), and contextual meanings:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {explanation.vocabulary.map((voc, i) => (
                      <div
                        key={i}
                        className="rounded-xl p-4 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-2"
                      >
                        <div className="flex items-baseline justify-between">
                          <h4 className="font-arabic text-xl font-bold text-[#1769AA] dark:text-[#38BDF8]" dir="rtl">
                            {voc.word}
                          </h4>
                          {voc.part_of_speech && (
                            <span className="text-xs italic text-[#526377] dark:text-[#94A3B8]">
                              {voc.part_of_speech}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#123B5D] dark:text-white font-medium">
                          {voc.meaning}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs pt-1 border-t border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]">
                          {voc.root && (
                            <span>
                              Root: <strong className="font-arabic">{voc.root}</strong>
                            </span>
                          )}
                          {voc.wazn && (
                            <span>
                              Pattern: <strong className="font-arabic">{voc.wazn}</strong>
                            </span>
                          )}
                          {voc.singular_plural && <span>{voc.singular_plural}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'grammar' && (
                <div className="space-y-4">
                  {explanation.grammar_morphology?.irab && (
                    <div className="rounded-xl p-4 bg-[#EAF4FF]/50 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-2">
                      <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] block">
                        Grammatical Analysis (Iʿrab)
                      </span>
                      <p className="text-sm leading-relaxed text-[#123B5D] dark:text-white whitespace-pre-line">
                        {explanation.grammar_morphology.irab}
                      </p>
                    </div>
                  )}

                  {explanation.grammar_morphology?.sentence_structure && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                        Sentence Structure & Syntax
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                        {explanation.grammar_morphology.sentence_structure}
                      </p>
                    </div>
                  )}

                  {explanation.grammar_morphology?.morphology && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                        Morphological Derivations (Sarf)
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                        {explanation.grammar_morphology.morphology}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'semantics' && (
                <div className="space-y-4">
                  {explanation.semantics?.literal_vs_figurative && (
                    <div className="rounded-xl p-4 bg-[#EAF4FF]/50 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] block">
                        Literal vs. Figurative Meanings
                      </span>
                      <p className="text-sm text-[#123B5D] dark:text-white">
                        {explanation.semantics.literal_vs_figurative}
                      </p>
                    </div>
                  )}

                  {explanation.semantics?.nuances && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                        Linguistic Nuances & Subtle Shades of Meaning
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                        {explanation.semantics.nuances}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {explanation.semantics?.synonyms && explanation.semantics.synonyms.length > 0 && (
                      <div className="rounded-xl p-3.5 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852]">
                        <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block mb-1.5">
                          Arabic Synonyms
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {explanation.semantics.synonyms.map((s, idx) => (
                            <span key={idx} className="text-sm font-arabic text-[#1769AA] dark:text-[#38BDF8]" dir="rtl">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {explanation.semantics?.antonyms && explanation.semantics.antonyms.length > 0 && (
                      <div className="rounded-xl p-3.5 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852]">
                        <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block mb-1.5">
                          Arabic Antonyms
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {explanation.semantics.antonyms.map((a, idx) => (
                            <span key={idx} className="text-sm font-arabic text-[#123B5D] dark:text-white" dir="rtl">
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'rhetoric' && (
                <div className="space-y-4">
                  {explanation.rhetoric?.devices && (
                    <div className="rounded-xl p-4 bg-[#EAF4FF]/50 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] block">
                        Imagery, Simile & Metaphor (Bayan)
                      </span>
                      <p className="text-sm text-[#123B5D] dark:text-white leading-relaxed">
                        {explanation.rhetoric.devices}
                      </p>
                    </div>
                  )}

                  {explanation.rhetoric?.badee && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                        Stylistic & Sound Ornaments (Badiʿ)
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
                        {explanation.rhetoric.badee}
                      </p>
                    </div>
                  )}

                  {explanation.rhetoric?.style_analysis && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                        Author’s Voice & Register
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                        {explanation.rhetoric.style_analysis}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-4">
                  {explanation.historical_background?.period && (
                    <div className="rounded-xl p-4 bg-[#EAF4FF]/50 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] block">
                        Historical Era
                      </span>
                      <p className="text-sm text-[#123B5D] dark:text-white">
                        {explanation.historical_background.period}
                      </p>
                    </div>
                  )}

                  {explanation.historical_background?.author_context && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                        Author & Intellectual Context
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
                        {explanation.historical_background.author_context}
                      </p>
                    </div>
                  )}

                  {explanation.historical_background?.allusions && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                        Cultural & Literary Allusions
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1]">
                        {explanation.historical_background.allusions}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'context' && (
                <div className="space-y-4">
                  <div className="rounded-xl p-4 bg-[#EAF4FF]/50 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                    <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] block">
                      Core Argument & Meaning
                    </span>
                    <p className="text-sm sm:text-base text-[#123B5D] dark:text-white leading-relaxed">
                      {explanation.contextual_interpretation?.main_argument}
                    </p>
                  </div>

                  {explanation.contextual_interpretation?.relationship_to_passage && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-1">
                      <span className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8] block">
                        Connection to Surrounding Text
                      </span>
                      <p className="text-sm text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
                        {explanation.contextual_interpretation.relationship_to_passage}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'dialect' && (
                <div className="space-y-4">
                  <div className="rounded-xl p-4 bg-[#EAF4FF]/50 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-2">
                    <span className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] block">
                      Modern Standard Arabic vs. Egyptian Arabic
                    </span>
                    <p className="text-sm text-[#123B5D] dark:text-white leading-relaxed">
                      {explanation.dialect_comparison?.msa_vs_egyptian ||
                        'This expression belongs to formal written Arabic; in everyday Egyptian speech, speakers generally use a simpler colloquial phrasing.'}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'quiz' && (
                <div className="space-y-3">
                  <p className="text-xs text-[#526377] dark:text-[#94A3B8]">
                    Check your understanding of this Arabic passage:
                  </p>
                  {explanation.review_questions?.map((q, idx) => {
                    const isRevealed = Boolean(revealedAnswers[idx]);
                    return (
                      <div
                        key={idx}
                        className="rounded-xl p-4 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold text-[#123B5D] dark:text-white">
                            {idx + 1}. {q.question}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleAnswer(idx)}
                            className="text-xs text-[#1769AA] dark:text-[#38BDF8] hover:underline shrink-0 inline-flex items-center gap-1"
                          >
                            <span>{isRevealed ? 'Hide Answer' : 'Show Answer'}</span>
                            {isRevealed ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {isRevealed && (
                          <div className="pt-2 border-t border-[#D6E4F0] dark:border-[#233852] text-xs text-[#263445] dark:text-[#CBD5E1] bg-[#16A34A]/10 p-2.5 rounded-lg">
                            <strong className="text-[#15803D] dark:text-[#4ADE80] block mb-0.5">
                              Model Answer:
                            </strong>
                            <p>{q.answer}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions & Follow-up Input */}
        <div className="p-4 border-t border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] space-y-3">
          <form onSubmit={submitFollowUp} className="flex items-center gap-2">
            <input
              type="text"
              value={followUpQuestion}
              onChange={(e) => setFollowUpQuestion(e.target.value)}
              placeholder="Ask a follow-up question in English about this passage..."
              className="flex-1 h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] text-xs focus:outline-none focus:border-[#1769AA]"
            />
            <button
              type="submit"
              disabled={!followUpQuestion.trim()}
              className="h-9 px-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask Tutor</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <button
              type="button"
              onClick={handleSaveGlossary}
              disabled={!explanation}
              className="h-8 px-3 rounded-lg border border-[#1769AA]/30 bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#1769AA] dark:text-[#38BDF8] hover:bg-[#1769AA]/15 transition-colors font-semibold inline-flex items-center gap-1.5"
            >
              {savedSuccess ? (
                <BookmarkCheck className="w-3.5 h-3.5 text-[#16A34A]" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
              <span>{savedSuccess ? 'Saved to Personal Glossary' : 'Save to Personal Glossary'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="h-8 px-4 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] hover:border-[#1769AA] text-[#263445] dark:text-white font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

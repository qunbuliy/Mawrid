import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  HelpCircle,
  History,
  Layers,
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
  activeLevel: ExplanationLevel;
  sourceDocTitle?: string;
  sourcePage?: number | string;
  onLevelChange: (level: ExplanationLevel) => void;
  onClose: () => void;
  onSaveToPersonalGlossary: (entry: Omit<PersonalGlossaryEntry, 'id' | 'created_at'>) => void;
  onAskFollowUp: (question: string) => void;
}

export function DeepExplanationModal({
  explanation,
  loading,
  activeLevel,
  sourceDocTitle,
  sourcePage,
  onLevelChange,
  onClose,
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

  if (!explanation && !loading) return null;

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
      semantic_explanation: explanation.semantics?.literal_vs_figurative || explanation.translation.contextual,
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
      <div className="rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E5E3DC] dark:border-[#2C3338] flex items-center justify-between gap-3 bg-[#FAF9F6] dark:bg-[#15191C]">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 flex items-center justify-center text-[#0F4C5C] dark:text-[#2DD4BF]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#141B1D] dark:text-white flex items-center gap-2">
                <span>المعلم القرائي والتحليل المعمق</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#0F4C5C]/10 text-[#0F4C5C] dark:bg-[#2DD4BF]/20 dark:text-[#2DD4BF] font-mono">
                  Deep Tutor
                </span>
              </h2>
              <p className="text-xs text-[#687377] dark:text-[#939CA3]">
                {sourceDocTitle ? `المصدر: ${sourceDocTitle}` : 'تحليل لغوي وبلاغي وتاريخي شامل'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Level Selector */}
            <div className="hidden sm:inline-flex p-0.5 rounded-lg bg-[#ECEBE4] dark:bg-[#22272B] text-xs font-medium">
              <button
                type="button"
                onClick={() => onLevelChange('beginner')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  activeLevel === 'beginner'
                    ? 'bg-white dark:bg-[#141B1D] text-[#0F4C5C] dark:text-[#2DD4BF] shadow-xs'
                    : 'text-[#687377] dark:text-[#939CA3]'
                }`}
              >
                مبتدئ
              </button>
              <button
                type="button"
                onClick={() => onLevelChange('intermediate')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  activeLevel === 'intermediate'
                    ? 'bg-white dark:bg-[#141B1D] text-[#0F4C5C] dark:text-[#2DD4BF] shadow-xs'
                    : 'text-[#687377] dark:text-[#939CA3]'
                }`}
              >
                متوسط
              </button>
              <button
                type="button"
                onClick={() => onLevelChange('advanced')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  activeLevel === 'advanced'
                    ? 'bg-white dark:bg-[#141B1D] text-[#0F4C5C] dark:text-[#2DD4BF] shadow-xs'
                    : 'text-[#687377] dark:text-[#939CA3]'
                }`}
              >
                أكاديمي / متقدم
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-[#687377] hover:text-[#141B1D] dark:hover:text-white hover:bg-[#E5E3DC]/50 dark:hover:bg-[#2C3338]"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Selected Original Text Card */}
        <div className="p-5 border-b border-[#E5E3DC] dark:border-[#2C3338] bg-[#F5F4EE]/60 dark:bg-[#121517]">
          <div className="flex items-center justify-between text-xs text-[#687377] dark:text-[#939CA3] mb-1.5">
            <span className="font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">النص الأصلي المظلل</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => explanation?.original_text && speakArabic(explanation.original_text)}
                className="inline-flex items-center gap-1 text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>استماع</span>
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center gap-1 hover:text-[#141B1D] dark:hover:text-white"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
          </div>
          <p
            dir="rtl"
            className="font-arabic text-xl sm:text-2xl font-bold text-[#141B1D] dark:text-white leading-relaxed select-all"
          >
            {explanation?.original_text || 'جاري تحليل النص المحدد...'}
          </p>
        </div>

        {/* Navigation Tabs (11 Dimensions) */}
        <div className="px-4 border-b border-[#E5E3DC] dark:border-[#2C3338] flex items-center gap-1 overflow-x-auto text-xs font-medium py-2 bg-white dark:bg-[#1A1E21] scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('translation')}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
              activeTab === 'translation'
                ? 'bg-[#0F4C5C] text-white font-semibold'
                : 'text-[#687377] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]'
            }`}
          >
            الترجمة (Translation)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vocab')}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
              activeTab === 'vocab'
                ? 'bg-[#0F4C5C] text-white font-semibold'
                : 'text-[#687377] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]'
            }`}
          >
            المفردات والجذور (Vocabulary & Roots)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('grammar')}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
              activeTab === 'grammar'
                ? 'bg-[#0F4C5C] text-white font-semibold'
                : 'text-[#687377] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]'
            }`}
          >
            النحو والإعراب (Grammar & I'rab)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('semantics')}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
              activeTab === 'semantics'
                ? 'bg-[#0F4C5C] text-white font-semibold'
                : 'text-[#687377] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]'
            }`}
          >
            علم الدلالة (Semantics)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rhetoric')}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
              activeTab === 'rhetoric'
                ? 'bg-[#0F4C5C] text-white font-semibold'
                : 'text-[#687377] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]'
            }`}
          >
            البلاغة والبيان (Rhetoric)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
              activeTab === 'history'
                ? 'bg-[#0F4C5C] text-white font-semibold'
                : 'text-[#687377] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]'
            }`}
          >
            الخلفية التاريخية (History)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('context')}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
              activeTab === 'context'
                ? 'bg-[#0F4C5C] text-white font-semibold'
                : 'text-[#687377] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]'
            }`}
          >
            السياق والتفسير (Interpretation)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dialect')}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
              activeTab === 'dialect'
                ? 'bg-[#0F4C5C] text-white font-semibold'
                : 'text-[#687377] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]'
            }`}
          >
            الفصحى والعامية المصرية (Dialect)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quiz')}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
              activeTab === 'quiz'
                ? 'bg-[#0F4C5C] text-white font-semibold'
                : 'text-[#687377] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]'
            }`}
          >
            أسئلة المراجعة (Review Quiz)
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 rounded-full border-2 border-[#0F4C5C] border-t-transparent animate-spin" />
              <p className="text-sm font-medium text-[#687377] dark:text-[#939CA3]">
                جاري توليد التحليل الأكاديمي المعمق بواسطة Gemini AI...
              </p>
            </div>
          )}

          {!loading && explanation && (
            <>
              {/* TAB 1: TRANSLATION */}
              {activeTab === 'translation' && (
                <div className="space-y-4">
                  <div className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#15191C] border border-[#E5E3DC] dark:border-[#2C3338] space-y-2">
                    <span className="text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] uppercase tracking-wider block">
                      Accurate English Translation
                    </span>
                    <p className="text-base sm:text-lg font-medium text-[#141B1D] dark:text-white">
                      {explanation.translation.english}
                    </p>
                  </div>

                  {explanation.translation.literal && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block">
                        الترجمة الحرفية (Literal Translation)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC] italic">
                        {explanation.translation.literal}
                      </p>
                    </div>
                  )}

                  {explanation.translation.contextual && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block">
                        المعنى السياقي (Contextual Meaning)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">
                        {explanation.translation.contextual}
                      </p>
                    </div>
                  )}

                  {explanation.translation.idiomatic_notes && (
                    <div className="rounded-xl p-4 bg-amber-500/8 border border-amber-500/20 space-y-1">
                      <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 block">
                        تعبيرات بلاغية خاصة (Idioms & Figures of Speech)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">
                        {explanation.translation.idiomatic_notes}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: VOCABULARY & ROOTS */}
              {activeTab === 'vocab' && (
                <div className="space-y-3">
                  <p className="text-xs text-[#687377] dark:text-[#939CA3]">
                    تحليل المفردات الصعبة، جذورها، أوزانها الصرفية، ومقابلاتها في المعاجم:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {explanation.vocabulary.map((voc, i) => (
                      <div
                        key={i}
                        className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#15191C] border border-[#E5E3DC] dark:border-[#2C3338] space-y-2"
                      >
                        <div className="flex items-baseline justify-between">
                          <h4 className="font-arabic text-xl font-bold text-[#0F4C5C] dark:text-[#2DD4BF]" dir="rtl">
                            {voc.word}
                          </h4>
                          {voc.part_of_speech && (
                            <span className="text-xs italic text-[#687377] dark:text-[#939CA3]">
                              {voc.part_of_speech}
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-[#141B1D] dark:text-white font-medium">
                          {voc.meaning}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-xs pt-1 border-t border-[#E5E3DC] dark:border-[#2C3338]">
                          {voc.root && (
                            <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                              الجذر: <strong className="font-arabic">{voc.root}</strong>
                            </span>
                          )}
                          {voc.wazn && (
                            <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                              الوزن: <strong className="font-arabic">{voc.wazn}</strong>
                            </span>
                          )}
                          {voc.singular_plural && (
                            <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                              {voc.singular_plural}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: GRAMMAR & I'RAB */}
              {activeTab === 'grammar' && (
                <div className="space-y-4">
                  {explanation.grammar_morphology?.irab && (
                    <div className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#15191C] border border-[#E5E3DC] dark:border-[#2C3338] space-y-2">
                      <span className="text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] block">
                        الإعراب التفصيلي (Grammatical Inflection)
                      </span>
                      <p dir="rtl" className="font-arabic text-base leading-relaxed text-[#141B1D] dark:text-white whitespace-pre-line">
                        {explanation.grammar_morphology.irab}
                      </p>
                    </div>
                  )}

                  {explanation.grammar_morphology?.sentence_structure && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block">
                        تركيب الجملة وأركانها (Sentence Structure & Syntax)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">
                        {explanation.grammar_morphology.sentence_structure}
                      </p>
                    </div>
                  )}

                  {explanation.grammar_morphology?.morphology && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block">
                        التحليل الصرفي والأوزان المشتقة (Morphological Derivations)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">
                        {explanation.grammar_morphology.morphology}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: SEMANTICS */}
              {activeTab === 'semantics' && (
                <div className="space-y-4">
                  {explanation.semantics?.literal_vs_figurative && (
                    <div className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#15191C] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] block">
                        الحقيقة والمجاز (Literal vs. Figurative Meanings)
                      </span>
                      <p className="text-sm text-[#141B1D] dark:text-white">
                        {explanation.semantics.literal_vs_figurative}
                      </p>
                    </div>
                  )}

                  {explanation.semantics?.nuances && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block">
                        الفروق اللغوية الدقيقة (Linguistic Nuances & Ambiguity)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">
                        {explanation.semantics.nuances}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {explanation.semantics?.synonyms && explanation.semantics.synonyms.length > 0 && (
                      <div className="rounded-xl p-3.5 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                        <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block mb-1.5">
                          المرادفات (Synonyms)
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {explanation.semantics.synonyms.map((s, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-[#F3F2EE] dark:bg-[#22272B] text-xs font-arabic"
                              dir="rtl"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {explanation.semantics?.antonyms && explanation.semantics.antonyms.length > 0 && (
                      <div className="rounded-xl p-3.5 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                        <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block mb-1.5">
                          الأضداد (Antonyms)
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {explanation.semantics.antonyms.map((a, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-[#F3F2EE] dark:bg-[#22272B] text-xs font-arabic"
                              dir="rtl"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: RHETORIC */}
              {activeTab === 'rhetoric' && (
                <div className="space-y-4">
                  {explanation.rhetoric?.devices && (
                    <div className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#15191C] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] block">
                        علم البيان: التشبيه والاستعارة والكناية (Imagery & Tropes)
                      </span>
                      <p className="text-sm text-[#141B1D] dark:text-white leading-relaxed">
                        {explanation.rhetoric.devices}
                      </p>
                    </div>
                  )}

                  {explanation.rhetoric?.badee && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block">
                        علم البديع: المحسنات اللفظية والمعنوية (Badi' Ornaments)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed">
                        {explanation.rhetoric.badee}
                      </p>
                    </div>
                  )}

                  {explanation.rhetoric?.style_analysis && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block">
                        أسلوب الكاتب ونبرته الأدبية (Author's Voice & Aesthetics)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">
                        {explanation.rhetoric.style_analysis}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: HISTORICAL BACKGROUND */}
              {activeTab === 'history' && (
                <div className="space-y-4">
                  {explanation.historical_background?.period && (
                    <div className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#15191C] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] block">
                        الحقبة التاريخية والسياق الحضاري (Historical Era)
                      </span>
                      <p className="text-sm text-[#141B1D] dark:text-white">
                        {explanation.historical_background.period}
                      </p>
                    </div>
                  )}

                  {explanation.historical_background?.author_context && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block">
                        ترجمة المؤلف والبيئة الفكرية (Author & Intellectual Context)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed">
                        {explanation.historical_background.author_context}
                      </p>
                    </div>
                  )}

                  {explanation.historical_background?.allusions && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block">
                        الإحالات والإشارات التاريخية (Historical & Literary Allusions)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC]">
                        {explanation.historical_background.allusions}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: CONTEXT & INTERPRETATION */}
              {activeTab === 'context' && (
                <div className="space-y-4">
                  <div className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#15191C] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                    <span className="text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF] block">
                      الفكرة المركزية وحجة الكاتب (Author's Thesis & Core Argument)
                    </span>
                    <p className="text-sm sm:text-base text-[#141B1D] dark:text-white leading-relaxed">
                      {explanation.contextual_interpretation?.main_argument}
                    </p>
                  </div>

                  {explanation.contextual_interpretation?.relationship_to_passage && (
                    <div className="rounded-xl p-4 bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] space-y-1">
                      <span className="text-xs font-semibold text-[#687377] dark:text-[#939CA3] block">
                        علاقة المقطع بالسياق المحيط (Connection to Surrounding Text)
                      </span>
                      <p className="text-sm text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed">
                        {explanation.contextual_interpretation.relationship_to_passage}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 8: DIALECT COMPARISON */}
              {activeTab === 'dialect' && (
                <div className="space-y-4">
                  <div className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#15191C] border border-[#E5E3DC] dark:border-[#2C3338] space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                      <span>🇪🇬</span>
                      <span>المقارنة بين الفصحى والعامية المصرية (MSA vs. Egyptian Arabic)</span>
                    </div>
                    <p className="text-sm text-[#141B1D] dark:text-white leading-relaxed">
                      {explanation.dialect_comparison?.msa_vs_egyptian ||
                        'تستخدم هذه العبارة في الفصحى التراثية والمصطلحات الرسمية المعاصرة، وتتوافق في سياق الحديث اليومي في مصر مع الصيغ المبسطة الشائعة.'}
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 9: REVIEW QUIZ */}
              {activeTab === 'quiz' && (
                <div className="space-y-3">
                  <p className="text-xs text-[#687377] dark:text-[#939CA3]">
                    اختبر فهمك واستيعابك للنص من خلال أسئلة المراجعة التفاعلية:
                  </p>
                  {explanation.review_questions?.map((q, idx) => {
                    const isRevealed = Boolean(revealedAnswers[idx]);
                    return (
                      <div
                        key={idx}
                        className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#15191C] border border-[#E5E3DC] dark:border-[#2C3338] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold text-[#141B1D] dark:text-white">
                            {idx + 1}. {q.question}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleAnswer(idx)}
                            className="text-xs text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline shrink-0 inline-flex items-center gap-1"
                          >
                            <span>{isRevealed ? 'إخفاء الإجابة' : 'كشف الإجابة النموذجية'}</span>
                            {isRevealed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        {isRevealed && (
                          <div className="pt-2 border-t border-[#E5E3DC] dark:border-[#2C3338] text-xs text-[#4A5558] dark:text-[#C2C8CC] bg-emerald-500/8 dark:bg-emerald-500/10 p-2.5 rounded-lg">
                            <strong className="text-emerald-700 dark:text-emerald-400 block mb-0.5">
                              الإجابة النموذجية:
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
        <div className="p-4 border-t border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#15191C] space-y-3">
          {/* Follow-up question bar */}
          <form onSubmit={submitFollowUp} className="flex items-center gap-2">
            <input
              type="text"
              value={followUpQuestion}
              onChange={(e) => setFollowUpQuestion(e.target.value)}
              placeholder="اطرح سؤالًا إضافيًا على المعلم حول هذا النص المحدد..."
              className="flex-1 h-9 px-3 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] text-xs focus:outline-none focus:border-[#0F4C5C] dark:focus:border-[#2DD4BF]"
            />
            <button
              type="submit"
              disabled={!followUpQuestion.trim()}
              className="h-9 px-3.5 rounded-lg bg-[#0F4C5C] hover:bg-[#0B3A47] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>إرسال</span>
            </button>
          </form>

          {/* Quick Action buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveGlossary}
                disabled={!explanation}
                className="h-8 px-3 rounded-lg border border-[#0F4C5C]/30 dark:border-[#2DD4BF]/30 bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 text-[#0F4C5C] dark:text-[#2DD4BF] hover:bg-[#0F4C5C]/20 transition-colors font-semibold inline-flex items-center gap-1.5"
              >
                {savedSuccess ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                <span>{savedSuccess ? 'تم الحفظ في معجمك الشخصي' : 'حفظ في معجمي الشخصي'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="h-8 px-4 rounded-lg bg-gray-200 dark:bg-[#22272B] hover:bg-gray-300 dark:hover:bg-[#2C3338] text-[#141B1D] dark:text-white font-medium"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

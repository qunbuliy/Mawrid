import { FormEvent, useEffect, useRef, useState } from 'react';
import { BookOpen, Loader2, MessageSquare, Send, X } from 'lucide-react';
import { UIStrings } from '../data/i18n.ts';
import { InterfaceLang, TermEntry, TutorMessage } from '../types/glossary.ts';
import { normalizeArabic } from '../utils/arabic.ts';

interface AiTutorPanelProps {
  open: boolean;
  t: UIStrings;
  lang: InterfaceLang;
  allTerms: TermEntry[];
  onClose: () => void;
}

export function AiTutorPanel({ open, t, lang, allTerms, onClose }: AiTutorPanelProps) {
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: t.tutorWelcome,
    },
  ]);
  const [input, setInput] = useState('');
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{ id: 'welcome', role: 'assistant', content: t.tutorWelcome }]
        : prev
    );
  }, [t.tutorWelcome]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  function findGlossaryMatches(question: string): TermEntry[] {
    const qLower = question.toLowerCase();
    const qNorm = normalizeArabic(question);
    const words = qLower.split(/\s+/).filter((w) => w.length >= 3);

    return allTerms
      .filter((term) => {
        const en = term.english_term.toLowerCase();
        const arNorm = normalizeArabic(term.arabic_term);
        if (qLower.includes(en) || (qNorm && qNorm.includes(arNorm))) return true;
        return words.some((w) => en.includes(w) || term.category.toLowerCase() === w);
      })
      .slice(0, 5);
  }

  async function sendMessage(text: string, isRetry = false) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const priorHistory = messages.filter((m) => m.id !== 'welcome').slice(-6);

    if (!isRetry) {
      const userMsg: TutorMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
    }
    setError(null);
    setLastFailedQuestion(null);
    setLoading(true);

    try {
      const glossaryMatches = findGlossaryMatches(trimmed).map((item) => ({
        english_term: item.english_term,
        arabic_term: item.arabic_term,
        transliteration: item.transliteration,
        category: item.category,
        definition_en: item.definition_en,
        example_en: item.example_en,
        example_ar: item.example_ar,
        usage_notes: item.usage_notes,
      }));

      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          lang,
          glossaryMatches,
          history: priorHistory.map((m) => ({
            role: m.role === 'user' ? 'user' : 'model',
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Tutor request failed.');
      }

      const assistantMsg: TutorMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        fromGlossary: Boolean(data.fromGlossary),
        referencedTerms: Array.isArray(data.referencedTerms) ? data.referencedTerms : [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setLastFailedQuestion(trimmed);
      setError(
        err instanceof Error ? err.message : 'Unable to reach the Arabic Study Tutor right now.'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.tutorTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
    >
      <div className="w-full sm:max-w-md h-full bg-[#F7FAFE] dark:bg-[#0D1622] border-s border-[#D6E4F0] dark:border-[#233852] flex flex-col shadow-2xl">
        <div className="p-4 sm:p-5 border-b border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
              <h2 className="text-base font-bold text-[#123B5D] dark:text-white">{t.tutorTitle}</h2>
            </div>
            <p className="mt-1 text-xs text-[#435568] dark:text-[#CBD5E1]">{t.tutorSubtitle}</p>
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

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#1769AA] text-white'
                    : 'bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#263445] dark:text-[#F1F5F9]'
                }`}
              >
                {msg.role === 'assistant' && msg.id !== 'welcome' && (
                  <div className="mb-2 pb-1.5 border-b border-[#D6E4F0] dark:border-[#233852] flex items-center gap-1.5 text-[11px] font-medium text-[#526377] dark:text-[#94A3B8]">
                    <BookOpen className="w-3 h-3 text-[#1769AA] dark:text-[#38BDF8]" />
                    <span>{msg.fromGlossary ? t.tutorFromGlossary : t.tutorGeneralGuidance}</span>
                  </div>
                )}
                <div>{msg.content}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#526377] dark:text-[#94A3B8] px-1">
              <Loader2 className="w-4 h-4 animate-spin text-[#1769AA] dark:text-[#38BDF8]" />
              <span>Thinking...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg p-3 text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 flex items-center justify-between gap-2"
            >
              <span>{error}</span>
              {lastFailedQuestion && (
                <button
                  type="button"
                  onClick={() => void sendMessage(lastFailedQuestion, true)}
                  className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-semibold shrink-0"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {messages.length <= 1 && !loading && (
            <div className="pt-2 space-y-2">
              {[t.tutorQuick1, t.tutorQuick2, t.tutorQuick3].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="w-full text-start p-2.5 rounded-lg text-xs border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] hover:border-[#1769AA] dark:hover:border-[#38BDF8] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.tutorPlaceholder}
            aria-label={t.tutorPlaceholder}
            className="flex-1 h-11 px-3.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-sm"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label={t.tutorSend}
            className="h-11 px-4 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t.tutorSend}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

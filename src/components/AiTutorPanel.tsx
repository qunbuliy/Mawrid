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
        return words.some(
          (w) => en.includes(w) || term.category.toLowerCase() === w
        );
      })
      .slice(0, 5);
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: TutorMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages.filter((m) => m.id !== 'welcome'), userMsg];
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setError(null);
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
          history: nextHistory.slice(-6).map((m) => ({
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
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the Arabic Study Tutor right now.'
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
      <div className="w-full sm:max-w-md h-full bg-[#FAF9F6] dark:bg-[#121517] border-s border-[#E5E3DC] dark:border-[#2C3338] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#0F4C5C] dark:text-[#2DD4BF]" />
              <h2 className="text-base font-bold">{t.tutorTitle}</h2>
            </div>
            <p className="mt-1 text-xs text-[#4A5558] dark:text-[#C2C8CC]">{t.tutorSubtitle}</p>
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

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#0F4C5C] text-white'
                    : 'bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] text-[#141B1D] dark:text-[#F3F4F6]'
                }`}
              >
                {msg.role === 'assistant' && msg.id !== 'welcome' && (
                  <div className="mb-2 pb-1.5 border-b border-[#E5E3DC] dark:border-[#2C3338] flex items-center gap-1.5 text-[11px] font-medium text-[#687377] dark:text-[#939CA3]">
                    <BookOpen className="w-3 h-3 text-[#0F4C5C] dark:text-[#2DD4BF]" />
                    <span>
                      {msg.fromGlossary ? t.tutorFromGlossary : t.tutorGeneralGuidance}
                    </span>
                  </div>
                )}
                <div>{msg.content}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#687377] dark:text-[#939CA3] px-1">
              <Loader2 className="w-4 h-4 animate-spin text-[#0F4C5C] dark:text-[#2DD4BF]" />
              <span>...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg p-3 text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {/* Quick-ask starters */}
          {messages.length <= 1 && !loading && (
            <div className="pt-2 space-y-2">
              {[t.tutorQuick1, t.tutorQuick2, t.tutorQuick3].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="w-full text-start p-2.5 rounded-lg text-xs border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] hover:border-[#0F4C5C] dark:hover:border-[#2DD4BF] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.tutorPlaceholder}
            aria-label={t.tutorPlaceholder}
            className="flex-1 h-11 px-3.5 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-sm"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label={t.tutorSend}
            className="h-11 px-4 rounded-lg bg-[#0F4C5C] hover:bg-[#0B3A47] disabled:opacity-50 text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t.tutorSend}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import JSZip from 'jszip';
import {
  DeepExplanation,
  ExplanationLevel,
  PersonalGlossaryEntry,
  PronunciationFeedback,
  ReaderChatMessage,
  ReadingDocument,
} from '../types/glossary.ts';
import { DeepExplanationModal } from './DeepExplanationModal.tsx';
import { speakArabic } from '../utils/speech.ts';

interface ArabicReadingTutorViewProps {
  onBackToGlossaries: () => void;
  onOpenPersonalGlossary: () => void;
  personalGlossaryCount: number;
  onSaveToPersonalGlossary: (entry: Omit<PersonalGlossaryEntry, 'id' | 'created_at'>) => void;
}

export function ArabicReadingTutorView({
  onBackToGlossaries,
  onOpenPersonalGlossary,
  personalGlossaryCount,
  onSaveToPersonalGlossary,
}: ArabicReadingTutorViewProps) {
  const [samples, setSamples] = useState<ReadingDocument[]>([]);
  const [activeDoc, setActiveDoc] = useState<ReadingDocument | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [fontSize, setFontSize] = useState<number>(22);
  const [showGuide, setShowGuide] = useState(true);

  // Selection & Deep Explanation state
  const [selectedText, setSelectedText] = useState<string>('');
  const [surroundingContext, setSurroundingContext] = useState<string>('');
  const [selectionCoords, setSelectionCoords] = useState<{ x: number; y: number } | null>(null);

  const [activeLevel, setActiveLevel] = useState<ExplanationLevel>('intermediate');
  const [explanationModalOpen, setExplanationModalOpen] = useState(false);
  const [activeExplanation, setActiveExplanation] = useState<DeepExplanation | null>(null);
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [explanationError, setExplanationError] = useState<string | null>(null);

  // Right pane mode: chat or pronunciation coach
  const [tutorMode, setTutorMode] = useState<'chat' | 'pronunciation'>('chat');

  // Chat conversation state (English instructions + Arabic quotes)
  const [chatMessages, setChatMessages] = useState<ReaderChatMessage[]>([
    {
      id: 'm-intro',
      role: 'assistant',
      content:
        'Welcome to the Mawrid AI Arabic Reading Companion! Select a classical text from the dropdown or upload a PDF, Word file, text file, or scanned page. Highlight any Arabic word, verse, or sentence to get an English breakdown, or ask a question below.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Pronunciation practice state
  const [pronAttempt, setPronAttempt] = useState('');
  const [listeningMic, setListeningMic] = useState(false);
  const [checkingPron, setCheckingPron] = useState(false);
  const [pronFeedback, setPronFeedback] = useState<PronunciationFeedback | null>(null);
  const [pronError, setPronError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Upload & OCR state
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const readerContentRef = useRef<HTMLDivElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Mobile layout tab
  const [mobileTab, setMobileTab] = useState<'reader' | 'tutor'>('reader');

  useEffect(() => {
    async function fetchSamples() {
      try {
        const res = await fetch('/api/reader/samples');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.samples) && data.samples.length > 0) {
            setSamples(data.samples);
            setActiveDoc(data.samples[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load sample reading documents:', err);
      }
    }
    void fetchSamples();
  }, []);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, sendingChat]);

  function handleTextSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      setSelectionCoords(null);
      return;
    }

    const text = selection.toString().trim();
    if (text.length > 0) {
      setSelectedText(text);
      setPronFeedback(null);
      setPronError(null);

      const fullText = activeDoc?.pages
        ? activeDoc.pages[currentPage - 1] || activeDoc.content
        : activeDoc?.content || '';
      const textIdx = fullText.indexOf(text);
      if (textIdx !== -1) {
        const start = Math.max(0, textIdx - 200);
        const end = Math.min(fullText.length, textIdx + text.length + 200);
        setSurroundingContext(fullText.slice(start, end));
      } else {
        setSurroundingContext(fullText.slice(0, 400));
      }

      try {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const clampedX =
          typeof window !== 'undefined'
            ? Math.min(window.innerWidth - 150, Math.max(150, rect.left + rect.width / 2))
            : Math.max(16, rect.left + rect.width / 2);
        const clampedY = Math.max(96, rect.top - 10);
        setSelectionCoords({
          x: clampedX,
          y: clampedY,
        });
      } catch {
        setSelectionCoords(null);
      }
    } else {
      setSelectionCoords(null);
    }
  }

  async function triggerDeepExplanation(
    textToExplain = selectedText,
    level = activeLevel,
    question?: string
  ) {
    if (!textToExplain) return;
    setLoadingExplanation(true);
    setExplanationError(null);
    setExplanationModalOpen(true);
    setSelectionCoords(null);

    try {
      const res = await fetch('/api/reader/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedText: textToExplain,
          surroundingContext,
          documentMeta: {
            title: activeDoc?.title,
            author: activeDoc?.author,
            era: activeDoc?.era,
          },
          level,
          userQuestion: question,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setActiveExplanation(data);
      } else {
        throw new Error(data.error || 'Failed to analyze text.');
      }
    } catch (err: any) {
      console.error('Error fetching explanation:', err);
      setExplanationError(
        err?.message || 'Unable to analyze the selected Arabic text right now. Please try again.'
      );
    } finally {
      setLoadingExplanation(false);
    }
  }

  async function sendChatQuestion(questionText: string) {
    const q = questionText.trim();
    if (!q || sendingChat) return;

    const priorHistory = chatMessages.slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const userMsg: ReaderChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      selectedTextSnippet: selectedText || undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setSendingChat(true);

    try {
      const pageText = activeDoc?.pages
        ? activeDoc.pages[currentPage - 1] || activeDoc.content
        : activeDoc?.content || '';
      const res = await fetch('/api/reader/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText: pageText,
          selectedText: selectedText || undefined,
          message: q,
          history: priorHistory,
          level: activeLevel,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const botMsg: ReaderChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply || 'Sorry, I could not formulate an explanation for that question.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setChatMessages((prev) => [...prev, botMsg]);
      } else {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to reach the Reading Tutor.');
      }
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            err?.message ||
            'The Reading Tutor is temporarily unavailable. Please try again in a few seconds.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setSendingChat(false);
    }
  }

  async function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    await sendChatQuestion(chatInput);
  }

  const supportsSpeechRecognition =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  function handleMicPractice(targetArabic: string) {
    setPronError(null);
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setPronError(
        'Voice input is not supported in this browser. Type your attempt below for English feedback.'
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
        setPronAttempt(transcript);
        void submitPronunciationFeedback(targetArabic, transcript);
      }
    };
    rec.onerror = () => {
      setListeningMic(false);
      setPronError(
        'Could not capture Arabic speech clearly. Speak closer to the microphone or type your reading below.'
      );
    };
    rec.onend = () => setListeningMic(false);
    rec.start();
  }

  async function submitPronunciationFeedback(targetArabic: string, attempt: string) {
    const cleaned = attempt.trim();
    if (!targetArabic.trim() || !cleaned || checkingPron) return;
    setCheckingPron(true);
    setPronError(null);
    try {
      const res = await fetch('/api/reader/pronunciation-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetArabic: targetArabic.trim(),
          spokenInput: cleaned,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not evaluate pronunciation.');
      }
      setPronFeedback(data as PronunciationFeedback);
    } catch (err: any) {
      setPronError(err.message || 'Unable to check pronunciation right now.');
    } finally {
      setCheckingPron(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    const fileName = file.name.toLowerCase();
    const isTxt = fileName.endsWith('.txt') || fileName.endsWith('.md');
    const isDocx = fileName.endsWith('.docx');
    const isPdf = fileName.endsWith('.pdf');
    const isImg = file.type.startsWith('image/');

    if (!isTxt && !isDocx && !isPdf && !isImg) {
      setUploading(false);
      setUploadError(
        'Unsupported file format. Please upload a PDF book, Word (.docx), plain text (.txt/.md), or image file.'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      setUploading(false);
      setUploadError(
        'File exceeds the 12 MB upload limit. Please upload a smaller document or individual pages.'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    try {
      if (isTxt) {
        const text = await file.text();
        const newDoc: ReadingDocument = {
          id: `upload-${Date.now()}`,
          title: file.name.replace(/\.[^/.]+$/, ''),
          author: 'Uploaded Text Document',
          content: text,
          fileType: 'txt',
          totalPages: 1,
        };
        setActiveDoc(newDoc);
        setSamples((prev) => [newDoc, ...prev]);
        setCurrentPage(1);
      } else if (isDocx) {
        const arrayBuffer = await file.arrayBuffer();
        const zip = await JSZip.loadAsync(arrayBuffer);
        const docXml = await zip.file('word/document.xml')?.async('text');
        if (!docXml) throw new Error('Could not read Word document content.');

        const matches = docXml.match(/<w:t[^>]*>(.*?)<\/w:t>/g);
        const text = matches
          ? matches.map((m) => m.replace(/<w:t[^>]*>|<\/w:t>/g, '')).join(' ')
          : 'Could not extract text from the Word document.';

        const newDoc: ReadingDocument = {
          id: `upload-${Date.now()}`,
          title: file.name.replace(/\.[^/.]+$/, ''),
          author: 'Uploaded Word Document (DOCX)',
          content: text,
          fileType: 'docx',
          totalPages: 1,
        };
        setActiveDoc(newDoc);
        setSamples((prev) => [newDoc, ...prev]);
        setCurrentPage(1);
      } else if (isPdf || isImg) {
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
        });
        reader.readAsDataURL(file);
        const base64 = await base64Promise;

        const res = await fetch('/api/reader/ocr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            base64,
            mimeType: file.type || (isPdf ? 'application/pdf' : 'image/jpeg'),
            fileName: file.name,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const newDoc: ReadingDocument = {
            id: `upload-${Date.now()}`,
            title: data.title || file.name,
            author: data.author || 'Uploaded Document',
            era: data.era,
            genre: data.genre,
            content: data.text,
            pages: data.pages,
            totalPages: data.totalPages || 1,
            fileType: isPdf ? 'pdf' : 'image',
          };
          setActiveDoc(newDoc);
          setSamples((prev) => [newDoc, ...prev]);
          setCurrentPage(1);
        } else {
          const err = await res.json();
          throw new Error(err.error || 'Failed to extract text using OCR.');
        }
      }
    } catch (err: any) {
      console.error('File upload error:', err);
      setUploadError(err.message || 'Failed to extract text from file. Please try another file.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  const activePageText = activeDoc?.pages
    ? activeDoc.pages[currentPage - 1] || activeDoc.content
    : activeDoc?.content || '';

  const practiceTarget = selectedText || activePageText.split(/\s+/).slice(0, 5).join(' ');

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFE] dark:bg-[#0D1622] text-[#263445] dark:text-[#F1F5F9]">
      {/* Top Workspace Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#132030]/95 backdrop-blur-md border-b border-[#D6E4F0] dark:border-[#233852] px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToGlossaries}
              className="h-9 px-3 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-[#EAF4FF] dark:bg-[#1A2B40] text-xs font-semibold text-[#123B5D] dark:text-[#60A5FA] hover:border-[#1769AA] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to Glossaries</span>
            </button>

            <div className="min-w-0 space-y-0.5">
              <h1 className="text-sm sm:text-base font-bold text-[#123B5D] dark:text-white truncate max-w-[200px] sm:max-w-md">
                {activeDoc?.title || 'AI Arabic Reading Tutor'}
              </h1>
              <p className="text-[11px] text-[#526377] dark:text-[#94A3B8] truncate hidden sm:block">
                {activeDoc?.author} {activeDoc?.era ? `· ${activeDoc.era}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center rounded-lg border border-[#D6E4F0] dark:border-[#233852] p-0.5 bg-white dark:bg-[#0D1622] text-xs font-mono">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(16, s - 2))}
                className="px-2 py-1 hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40] rounded"
                title="Decrease Arabic text size"
              >
                A-
              </button>
              <span className="px-1.5 text-[11px] text-[#526377]">{fontSize}px</span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(36, s + 2))}
                className="px-2 py-1 hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40] rounded"
                title="Increase Arabic text size"
              >
                A+
              </button>
            </div>

            <select
              aria-label="Choose reading document"
              value={activeDoc?.id || ''}
              onChange={(e) => {
                const found = samples.find((s) => s.id === e.target.value);
                if (found) {
                  setActiveDoc(found);
                  setCurrentPage(1);
                  setSelectedText('');
                }
              }}
              className="h-9 px-2.5 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#0D1622] text-xs focus:outline-none focus:border-[#1769AA] max-w-[140px] sm:max-w-[210px] truncate"
            >
              {samples.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,.docx,.txt,.md,image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="h-9 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Upload Book / File</span>
              <span className="sm:hidden">Upload</span>
            </button>

            <button
              type="button"
              onClick={onOpenPersonalGlossary}
              className="h-9 px-3 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#1769AA] dark:text-[#38BDF8] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              title="Open Personal Arabic Glossary"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">My Glossary</span>
              {personalGlossaryCount > 0 && (
                <span className="tabular-nums font-bold">({personalGlossaryCount})</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* English Instructions Banner (Before You Read) */}
      {showGuide && (
        <div className="bg-[#EAF4FF] dark:bg-[#1A2B40] border-b border-[#D6E4F0] dark:border-[#233852] px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#123B5D] dark:text-[#CBD5E1]">
            <div className="flex items-start sm:items-center gap-2.5">
              <HelpCircle className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8] shrink-0 mt-0.5 sm:mt-0" />
              <div className="space-y-0.5">
                <p className="font-semibold">How to use the Reading Tutor (Instructions in English):</p>
                <p className="text-[#435568] dark:text-[#94A3B8]">
                  <strong>1.</strong> Pick a classical text above or upload a PDF/DOCX/image.{' '}
                  <strong>2.</strong> Highlight any Arabic word, line, or paragraph to open{' '}
                  <strong>Ask AI Tutor</strong> (English breakdown) or listen aloud.{' '}
                  <strong>3.</strong> Switch to <strong>Pronunciation Coach</strong> on the right to practice speaking and receive English feedback.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="text-xs font-semibold text-[#1769AA] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0 self-end sm:self-center"
            >
              Hide guide
            </button>
          </div>
        </div>
      )}

      {/* Upload Error Banner */}
      {uploadError && (
        <div className="bg-rose-500/10 border-b border-rose-500/20 text-rose-700 dark:text-rose-300 text-xs px-4 py-2 flex items-center justify-between">
          <span>{uploadError}</span>
          <button type="button" onClick={() => setUploadError(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden border-b border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] flex text-xs font-medium">
        <button
          type="button"
          onClick={() => setMobileTab('reader')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
            mobileTab === 'reader'
              ? 'border-[#1769AA] text-[#1769AA] dark:border-[#38BDF8] dark:text-[#38BDF8] font-bold'
              : 'border-transparent text-[#526377]'
          }`}
        >
          Arabic Reader
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('tutor')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
            mobileTab === 'tutor'
              ? 'border-[#1769AA] text-[#1769AA] dark:border-[#38BDF8] dark:text-[#38BDF8] font-bold'
              : 'border-transparent text-[#526377]'
          }`}
        >
          AI Tutor & Pronunciation
        </button>
      </div>

      {/* Main Split-View Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 overflow-hidden">
        {/* Left Column: Arabic Document Reader */}
        <section
          className={`lg:col-span-7 xl:col-span-8 flex flex-col bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] rounded-2xl shadow-xs overflow-hidden ${
            mobileTab === 'tutor' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="px-5 py-3 border-b border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between gap-3 bg-[#F7FAFE] dark:bg-[#0D1622] text-xs">
            <div className="flex items-center gap-2 text-[#526377] dark:text-[#94A3B8]">
              <BookOpen className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
              <span className="font-semibold text-[#123B5D] dark:text-white">
                {activeDoc?.genre || 'Arabic Text'}
              </span>
              <span>·</span>
              <span>{activeDoc?.fileType?.toUpperCase() || 'TEXT'}</span>
            </div>

            {(activeDoc?.totalPages || 1) > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="h-7 w-7 rounded-lg border border-[#D6E4F0] dark:border-[#233852] inline-flex items-center justify-center disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-xs">
                  Page {currentPage} / {activeDoc?.totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= (activeDoc?.totalPages || 1)}
                  onClick={() => setCurrentPage((p) => Math.min(activeDoc?.totalPages || 1, p + 1))}
                  className="h-7 w-7 rounded-lg border border-[#D6E4F0] dark:border-[#233852] inline-flex items-center justify-center disabled:opacity-40"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div
            ref={readerContentRef}
            onMouseUp={handleTextSelection}
            onTouchEnd={handleTextSelection}
            className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 relative selection:bg-[#1769AA]/20 dark:selection:bg-[#38BDF8]/30"
          >
            <div className="text-center space-y-1.5 pb-4 border-b border-[#D6E4F0] dark:border-[#233852]">
              <h2 className="font-arabic text-2xl sm:text-3xl font-bold text-[#1769AA] dark:text-[#38BDF8]" dir="rtl">
                {activeDoc?.title}
              </h2>
              {activeDoc?.author && (
                <p className="text-xs text-[#526377] dark:text-[#94A3B8]">
                  {activeDoc.author} {activeDoc.era ? `(${activeDoc.era})` : ''}
                </p>
              )}
            </div>

            <div
              dir="rtl"
              style={{ fontSize: `${fontSize}px` }}
              className="font-arabic leading-[2.1] text-[#263445] dark:text-[#F1F5F9] whitespace-pre-line tracking-wide select-text space-y-4"
            >
              {activePageText}
            </div>

            {/* Floating Action Popover on Selection */}
            {selectionCoords && selectedText && (
              <div
                onMouseDown={(e) => e.preventDefault()}
                onMouseUp={(e) => e.stopPropagation()}
                onTouchEnd={(e) => e.stopPropagation()}
                style={{
                  position: 'fixed',
                  left: `${selectionCoords.x}px`,
                  top: `${selectionCoords.y}px`,
                  transform: 'translate(-50%, -100%)',
                }}
                className="z-50"
              >
                <div className="rounded-xl shadow-2xl p-1.5 bg-[#123B5D] text-white border border-[#1769AA] flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void triggerDeepExplanation(selectedText)}
                    className="h-8 px-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask AI Tutor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTutorMode('pronunciation');
                      setMobileTab('tutor');
                      setSelectionCoords(null);
                    }}
                    className="h-8 px-2.5 rounded-lg bg-[#1769AA] hover:bg-[#1769AA]/80 text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                    title="Practice speaking this Arabic passage"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Practice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakArabic(selectedText)}
                    className="h-8 w-8 rounded-lg hover:bg-white/10 inline-flex items-center justify-center text-xs"
                    title="Listen to Arabic audio"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="px-5 py-3 border-t border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] flex flex-wrap items-center justify-between gap-2 text-xs text-[#526377] dark:text-[#94A3B8]">
            <p className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1769AA] dark:text-[#38BDF8]" />
              <span>Highlight any Arabic word, line, or paragraph to view English explanations or practice pronunciation.</span>
            </p>
            {selectedText && (
              <button
                type="button"
                onClick={() => void triggerDeepExplanation(selectedText)}
                className="text-[#16A34A] dark:text-[#4ADE80] font-semibold hover:underline"
              >
                Explain selected passage
              </button>
            )}
          </div>
        </section>

        {/* Right Column: AI Tutor Chat & Pronunciation Coach */}
        <section
          className={`lg:col-span-5 xl:col-span-4 flex flex-col bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] rounded-2xl shadow-xs overflow-hidden ${
            mobileTab === 'reader' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Tutor Header & Mode Switch */}
          <div className="p-4 border-b border-[#D6E4F0] dark:border-[#233852] space-y-3 bg-[#F7FAFE] dark:bg-[#0D1622]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-[#EAF4FF] dark:bg-[#1A2B40] flex items-center justify-center text-[#1769AA] dark:text-[#38BDF8]">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#123B5D] dark:text-white">
                    AI Reading Tutor (English Guide)
                  </h3>
                  <p className="text-[11px] text-[#526377] dark:text-[#94A3B8]">
                    Tracks the active page & highlighted Arabic text
                  </p>
                </div>
              </div>

              <div className="inline-flex p-0.5 rounded-lg bg-[#EAF4FF] dark:bg-[#1A2B40] text-[10px] font-semibold">
                {(
                  [
                    { id: 'beginner', label: 'Beginner' },
                    { id: 'intermediate', label: 'Intermediate' },
                    { id: 'advanced', label: 'Advanced' },
                  ] as const
                ).map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setActiveLevel(lvl.id)}
                    className={`px-2 py-1 rounded transition-colors ${
                      activeLevel === lvl.id
                        ? 'bg-white dark:bg-[#132030] text-[#1769AA] dark:text-[#38BDF8]'
                        : 'text-[#526377] dark:text-[#94A3B8]'
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTutorMode('chat')}
                className={`h-8 rounded-lg transition-colors ${
                  tutorMode === 'chat'
                    ? 'bg-[#1769AA] text-white'
                    : 'bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
                }`}
              >
                Tutor Q&A Chat
              </button>
              <button
                type="button"
                onClick={() => setTutorMode('pronunciation')}
                className={`h-8 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 ${
                  tutorMode === 'pronunciation'
                    ? 'bg-[#1769AA] text-white'
                    : 'bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1]'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Pronunciation Coach</span>
              </button>
            </div>
          </div>

          {selectedText && (
            <div className="p-3 bg-[#EAF4FF]/70 dark:bg-[#1A2B40] border-b border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between gap-2 text-xs">
              <div className="space-y-0.5 truncate flex-1">
                <span className="text-[10px] uppercase font-bold text-[#1769AA] dark:text-[#38BDF8] block">
                  Selected Arabic Text
                </span>
                <p dir="rtl" className="font-arabic font-semibold truncate text-[#123B5D] dark:text-white">
                  «{selectedText}»
                </p>
              </div>
              <button
                type="button"
                onClick={() => void triggerDeepExplanation(selectedText)}
                className="px-2.5 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-semibold shrink-0 inline-flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>Deep Explain</span>
              </button>
            </div>
          )}

          {tutorMode === 'chat' ? (
            <>
              {/* English Quick Prompts */}
              <div className="p-2 border-b border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] flex items-center gap-1.5 overflow-x-auto text-[11px]">
                <button
                  type="button"
                  onClick={() =>
                    setChatInput(
                      selectedText
                        ? `Break down the grammar and meaning of this Arabic text in English: «${selectedText}»`
                        : 'Summarize the main ideas and historical context of this text in English.'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1] hover:border-[#1769AA] whitespace-nowrap shrink-0"
                >
                  Grammar & Meaning
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setChatInput(
                      selectedText
                        ? `How does this compare between Modern Standard Arabic and Egyptian Arabic: «${selectedText}»`
                        : 'Compare this author’s classical style with modern Arabic.'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1] hover:border-[#1769AA] whitespace-nowrap shrink-0"
                >
                  MSA vs. Egyptian
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setChatInput('Quiz me in English to test my comprehension of this passage.')
                  }
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] text-[#435568] dark:text-[#CBD5E1] hover:border-[#1769AA] whitespace-nowrap shrink-0"
                >
                  Quiz My Comprehension
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    {msg.selectedTextSnippet && (
                      <span className="text-[10px] text-[#526377] mb-1 italic truncate max-w-xs">
                        About: «{msg.selectedTextSnippet}»
                      </span>
                    )}
                    <div
                      className={`p-3 rounded-2xl max-w-[90%] leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-[#1769AA] text-white rounded-ee-xs'
                          : 'bg-[#EAF4FF]/70 dark:bg-[#1A2B40] text-[#263445] dark:text-[#F1F5F9] rounded-es-xs'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.content}</p>
                    </div>
                    <span className="text-[10px] text-[#526377] mt-0.5 px-1">{msg.timestamp}</span>
                  </div>
                ))}

                {sendingChat && (
                  <div className="flex items-center gap-2 text-xs text-[#526377] p-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1769AA]" />
                    <span>Reading passage and preparing English explanation...</span>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              <form
                onSubmit={handleSendChat}
                className="p-3 border-t border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask in English about any word, grammar point, or meaning..."
                  className="flex-1 h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] text-xs focus:outline-none focus:border-[#1769AA]"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || sendingChat}
                  className="h-9 w-9 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-40 text-white inline-flex items-center justify-center shrink-0 transition-colors"
                  title="Send question"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              <div className="rounded-xl p-3.5 bg-[#EAF4FF]/70 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#123B5D] dark:text-white">
                    Target Arabic Phrase
                  </span>
                  <button
                    type="button"
                    onClick={() => speakArabic(practiceTarget)}
                    className="text-[#1769AA] dark:text-[#38BDF8] font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Hear Native Audio</span>
                  </button>
                </div>
                <p dir="rtl" className="font-arabic text-lg font-bold text-[#1769AA] dark:text-[#38BDF8]">
                  {practiceTarget || 'Select Arabic text on the left to practice'}
                </p>
                <p className="text-[11px] text-[#526377] dark:text-[#94A3B8]">
                  Tip: Highlight any specific word or short phrase in the reader on the left to practice it here.
                </p>
              </div>

              {supportsSpeechRecognition && (
                <button
                  type="button"
                  onClick={() => handleMicPractice(practiceTarget)}
                  className={`w-full h-10 rounded-xl font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                    listeningMic
                      ? 'bg-rose-600 text-white'
                      : 'bg-[#1769AA] hover:bg-[#123B5D] text-white'
                  }`}
                >
                  {listeningMic ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{listeningMic ? 'Listening... Click to Stop' : 'Speak Arabic for AI Feedback'}</span>
                </button>
              )}

              <div className="space-y-2">
                <label className="block font-semibold text-[#435568] dark:text-[#CBD5E1]">
                  Or type how you pronounce/read it (Arabic or phonetic letters):
                </label>
                <textarea
                  rows={2}
                  value={pronAttempt}
                  onChange={(e) => setPronAttempt(e.target.value)}
                  placeholder="Type your Arabic or transliteration attempt..."
                  className="w-full p-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-xs focus:outline-none focus:border-[#1769AA]"
                />
                <button
                  type="button"
                  disabled={!pronAttempt.trim() || !practiceTarget.trim() || checkingPron}
                  onClick={() => void submitPronunciationFeedback(practiceTarget, pronAttempt)}
                  className="w-full h-9 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  {checkingPron ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>{checkingPron ? 'Evaluating...' : 'Get English Pronunciation Feedback'}</span>
                </button>
              </div>

              {pronError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{pronError}</p>
              )}

              {pronFeedback && (
                <div className="rounded-xl p-3.5 bg-white dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-2.5">
                  <div className="flex items-center justify-between gap-2 border-b border-[#D6E4F0] dark:border-[#233852] pb-2">
                    <span className="font-bold text-[#123B5D] dark:text-white">
                      Coaching Summary ({pronFeedback.assessmentLabel})
                    </span>
                    <span className="font-bold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                      {pronFeedback.accuracyScore}% Match
                    </span>
                  </div>

                  {pronFeedback.pronunciationIssue && (
                    <div className="p-2 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-[11px]">
                      <span className="font-semibold text-amber-900 dark:text-amber-300">
                        Pronunciation Focus:{' '}
                      </span>
                      <span className="text-[#263445] dark:text-[#CBD5E1]">
                        {pronFeedback.pronunciationIssue}
                      </span>
                    </div>
                  )}

                  <p className="text-[#263445] dark:text-[#CBD5E1] leading-relaxed">
                    {pronFeedback.feedbackEn}
                  </p>

                  {(pronFeedback.syllableBreakdown ||
                    pronFeedback.correctedArabic ||
                    pronFeedback.correctedTransliteration) && (
                    <div className="p-2.5 rounded-lg bg-[#EAF4FF]/60 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#526377] dark:text-[#94A3B8]">
                          Correct Arabic & Audio
                        </span>
                        {pronFeedback.correctedArabic && (
                          <button
                            type="button"
                            onClick={() => speakArabic(pronFeedback.correctedArabic)}
                            className="h-7 px-2.5 rounded-lg bg-[#1769AA] hover:bg-[#123B5D] text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>Hear Correct Pronunciation</span>
                          </button>
                        )}
                      </div>
                      {pronFeedback.syllableBreakdown && (
                        <p className="font-mono font-semibold text-[#123B5D] dark:text-white" dir="ltr">
                          {pronFeedback.syllableBreakdown}
                        </p>
                      )}
                      {(pronFeedback.correctedArabic || pronFeedback.correctedTransliteration) && (
                        <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1 border-t border-[#D6E4F0]/80 dark:border-[#233852]">
                          {pronFeedback.correctedArabic && (
                            <span
                              className="font-arabic text-base font-bold text-[#1769AA] dark:text-[#38BDF8]"
                              dir="rtl"
                            >
                              {pronFeedback.correctedArabic}
                            </span>
                          )}
                          {pronFeedback.correctedTransliteration && (
                            <span className="font-mono text-[#435568] dark:text-[#CBD5E1]" dir="ltr">
                              {pronFeedback.correctedTransliteration}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {pronFeedback.articulationTips?.length > 0 && (
                    <ul className="list-disc list-inside space-y-1 text-[#435568] dark:text-[#94A3B8]">
                      {pronFeedback.articulationTips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <DeepExplanationModal
        explanation={activeExplanation}
        loading={loadingExplanation}
        error={explanationError}
        activeLevel={activeLevel}
        sourceDocTitle={activeDoc?.title}
        sourcePage={currentPage}
        onLevelChange={(lvl) => {
          setActiveLevel(lvl);
          if (selectedText) void triggerDeepExplanation(selectedText, lvl);
        }}
        onRetry={() => {
          if (selectedText) void triggerDeepExplanation(selectedText, activeLevel);
        }}
        onClose={() => {
          setExplanationModalOpen(false);
          setExplanationError(null);
        }}
        onSaveToPersonalGlossary={onSaveToPersonalGlossary}
        onAskFollowUp={(q) => {
          setExplanationModalOpen(false);
          setExplanationError(null);
          setTutorMode('chat');
          setMobileTab('tutor');
          void sendChatQuestion(q);
        }}
      />
    </div>
  );
}

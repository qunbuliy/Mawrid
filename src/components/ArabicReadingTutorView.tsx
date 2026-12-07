import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  MessageSquare,
  Minimize2,
  Send,
  Sparkles,
  Type,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import JSZip from 'jszip';
import { DeepExplanation, ExplanationLevel, PersonalGlossaryEntry, ReaderChatMessage, ReadingDocument } from '../types/glossary.ts';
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
  // Document state
  const [samples, setSamples] = useState<ReadingDocument[]>([]);
  const [activeDoc, setActiveDoc] = useState<ReadingDocument | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [fontSize, setFontSize] = useState<number>(22); // px

  // Selection & Explanation state
  const [selectedText, setSelectedText] = useState<string>('');
  const [surroundingContext, setSurroundingContext] = useState<string>('');
  const [selectionCoords, setSelectionCoords] = useState<{ x: number; y: number } | null>(null);

  const [activeLevel, setActiveLevel] = useState<ExplanationLevel>('intermediate');
  const [explanationModalOpen, setExplanationModalOpen] = useState(false);
  const [activeExplanation, setActiveExplanation] = useState<DeepExplanation | null>(null);
  const [loadingExplanation, setLoadingExplanation] = useState(false);

  // Chat conversation state
  const [chatMessages, setChatMessages] = useState<ReaderChatMessage[]>([
    {
      id: 'm-intro',
      role: 'assistant',
      content:
        'مرحبًا بك في المعلم القرائي الذكي للنصوص العربية. اختر أحد النصوص الكلاسيكية أو ارفع كتابك الخاص، ثم ظلل أي كلمة أو عبارة لسؤالي عنها، أو اسألني مباشرة عن السياق والإعراب والبلاغة.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Upload & OCR state
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const readerContentRef = useRef<HTMLDivElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Mobile layout tab
  const [mobileTab, setMobileTab] = useState<'reader' | 'tutor'>('reader');

  // Load sample masterpieces from server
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

  // Scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, sendingChat]);

  // Handle text selection in reader
  function handleTextSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      setSelectionCoords(null);
      return;
    }

    const text = selection.toString().trim();
    if (text.length > 0) {
      setSelectedText(text);

      // Get surrounding context from document
      const fullText = activeDoc?.pages ? activeDoc.pages[currentPage - 1] || activeDoc.content : activeDoc?.content || '';
      const textIdx = fullText.indexOf(text);
      if (textIdx !== -1) {
        const start = Math.max(0, textIdx - 200);
        const end = Math.min(fullText.length, textIdx + text.length + 200);
        setSurroundingContext(fullText.slice(start, end));
      } else {
        setSurroundingContext(fullText.slice(0, 400));
      }

      // Compute floating popup coordinates
      try {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setSelectionCoords({
          x: Math.max(16, rect.left + rect.width / 2),
          y: Math.max(16, rect.top - 12),
        });
      } catch {
        setSelectionCoords(null);
      }
    } else {
      setSelectionCoords(null);
    }
  }

  // Request Deep Explanation from server
  async function triggerDeepExplanation(textToExplain = selectedText, level = activeLevel, question?: string) {
    if (!textToExplain) return;
    setLoadingExplanation(true);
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

      if (res.ok) {
        const data = await res.json();
        setActiveExplanation(data);
      } else {
        const err = await res.json();
        throw new Error(err.error || 'Failed to analyze text');
      }
    } catch (err: any) {
      console.error('Error fetching explanation:', err);
    } finally {
      setLoadingExplanation(false);
    }
  }

  // Send question in Reader Chat
  async function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q || sendingChat) return;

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
      const pageText = activeDoc?.pages ? activeDoc.pages[currentPage - 1] || activeDoc.content : activeDoc?.content || '';
      const res = await fetch('/api/reader/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText: pageText,
          selectedText: selectedText || undefined,
          message: q,
          history: chatMessages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          level: activeLevel,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const botMsg: ReaderChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply || 'عذرًا، لم أتمكن من استخلاص إجابة دقيقة.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setChatMessages((prev) => [...prev, botMsg]);
      } else {
        throw new Error('Failed to reach tutor');
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'تعذر الاتصال بالمعلم الذكي مؤقتًا. يرجى إعادة المحاولة.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setSendingChat(false);
    }
  }

  // File Upload & OCR Handler
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    const fileName = file.name;
    const isTxt = fileName.endsWith('.txt') || fileName.endsWith('.md');
    const isDocx = fileName.endsWith('.docx');
    const isPdf = fileName.endsWith('.pdf');
    const isImg = file.type.startsWith('image/');

    try {
      if (isTxt) {
        // Plain text
        const text = await file.text();
        const newDoc: ReadingDocument = {
          id: `upload-${Date.now()}`,
          title: fileName.replace(/\.[^/.]+$/, ''),
          author: 'مستند مرفوع',
          content: text,
          fileType: 'txt',
          totalPages: 1,
        };
        setActiveDoc(newDoc);
        setSamples((prev) => [newDoc, ...prev]);
        setCurrentPage(1);
      } else if (isDocx) {
        // Word document extraction via JSZip
        const arrayBuffer = await file.arrayBuffer();
        const zip = await JSZip.loadAsync(arrayBuffer);
        const docXml = await zip.file('word/document.xml')?.async('text');
        if (!docXml) throw new Error('Could not read Word document content');

        // Extract text between <w:t> tags
        const matches = docXml.match(/<w:t[^>]*>(.*?)<\/w:t>/g);
        const text = matches
          ? matches.map((m) => m.replace(/<w:t[^>]*>|<\/w:t>/g, '')).join(' ')
          : 'تعذر استخراج النص من ملف Word.';

        const newDoc: ReadingDocument = {
          id: `upload-${Date.now()}`,
          title: fileName.replace(/\.[^/.]+$/, ''),
          author: 'مستند وورد (DOCX)',
          content: text,
          fileType: 'docx',
          totalPages: 1,
        };
        setActiveDoc(newDoc);
        setSamples((prev) => [newDoc, ...prev]);
        setCurrentPage(1);
      } else if (isPdf || isImg) {
        // Send to Gemini OCR endpoint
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
            fileName,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const newDoc: ReadingDocument = {
            id: `upload-${Date.now()}`,
            title: data.title || fileName,
            author: data.author || 'مؤلف غير محدد',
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
          throw new Error(err.error || 'Failed to extract text using OCR');
        }
      }
    } catch (err: any) {
      console.error('File upload error:', err);
      setUploadError(err.message || 'فشل استخراج النص من الملف. يرجى تجربة ملف آخر.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  // Active page content
  const activePageText = activeDoc?.pages
    ? activeDoc.pages[currentPage - 1] || activeDoc.content
    : activeDoc?.content || '';

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F5] dark:bg-[#141B1D] text-[#141B1D] dark:text-[#F3F4F6]">
      {/* Top Workspace Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#1A1E21]/95 backdrop-blur-md border-b border-[#E5E3DC] dark:border-[#2C3338] px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Back button & Title */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToGlossaries}
              className="h-9 px-3 rounded-xl border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#141B1D] text-xs font-semibold hover:border-[#0F4C5C] dark:hover:border-[#2DD4BF] inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">العودة للمعجم</span>
            </button>

            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <h1 className="text-sm sm:text-base font-bold truncate max-w-[200px] sm:max-w-md">
                  {activeDoc?.title || 'المعلم القرائي الذكي'}
                </h1>
              </div>
              <p className="text-[11px] text-[#687377] dark:text-[#939CA3] truncate hidden sm:block">
                {activeDoc?.author} {activeDoc?.era ? `· ${activeDoc.era}` : ''}
              </p>
            </div>
          </div>

          {/* Action Tools: Font size, Upload, Personal Glossary */}
          <div className="flex items-center gap-2">
            {/* Font size adjustment */}
            <div className="hidden md:flex items-center rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] p-0.5 bg-white dark:bg-[#141B1D] text-xs font-mono">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(16, s - 2))}
                className="px-2 py-1 hover:bg-[#F3F2EE] dark:hover:bg-[#22272B] rounded"
                title="تصغير الخط"
              >
                A-
              </button>
              <span className="px-1.5 text-[11px] text-[#687377]">{fontSize}px</span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(36, s + 2))}
                className="px-2 py-1 hover:bg-[#F3F2EE] dark:hover:bg-[#22272B] rounded"
                title="تكبير الخط"
              >
                A+
              </button>
            </div>

            {/* Document Switcher Dropdown */}
            <select
              value={activeDoc?.id || ''}
              onChange={(e) => {
                const found = samples.find((s) => s.id === e.target.value);
                if (found) {
                  setActiveDoc(found);
                  setCurrentPage(1);
                  setSelectedText('');
                }
              }}
              className="h-9 px-2.5 rounded-xl border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#141B1D] text-xs focus:outline-none focus:border-[#0F4C5C] max-w-[140px] sm:max-w-[200px] truncate"
            >
              {samples.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>

            {/* Upload Button */}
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
              className="h-9 px-3 rounded-xl bg-[#0F4C5C] hover:bg-[#0B3A47] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs shrink-0"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">رفع كتاب أو مستند</span>
              <span className="sm:hidden">رفع</span>
            </button>

            {/* Personal Glossary Drawer Trigger */}
            <button
              type="button"
              onClick={onOpenPersonalGlossary}
              className="h-9 px-3 rounded-xl border border-[#0F4C5C]/30 dark:border-[#2DD4BF]/30 bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 text-[#0F4C5C] dark:text-[#2DD4BF] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
              title="معجمي الشخصي"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">معجمي الشخصي</span>
              {personalGlossaryCount > 0 && (
                <span className="h-5 w-5 rounded-full bg-[#0F4C5C] text-white dark:bg-[#2DD4BF] dark:text-[#141B1D] text-[10px] flex items-center justify-center font-bold">
                  {personalGlossaryCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Upload Error Banner */}
      {uploadError && (
        <div className="bg-rose-500/10 border-b border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs px-4 py-2 flex items-center justify-between">
          <span>{uploadError}</span>
          <button type="button" onClick={() => setUploadError(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden border-b border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] flex text-xs font-medium">
        <button
          type="button"
          onClick={() => setMobileTab('reader')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
            mobileTab === 'reader'
              ? 'border-[#0F4C5C] text-[#0F4C5C] dark:border-[#2DD4BF] dark:text-[#2DD4BF] font-bold'
              : 'border-transparent text-[#687377]'
          }`}
        >
          قارئ النصوص العربي (Reader)
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('tutor')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
            mobileTab === 'tutor'
              ? 'border-[#0F4C5C] text-[#0F4C5C] dark:border-[#2DD4BF] dark:text-[#2DD4BF] font-bold'
              : 'border-transparent text-[#687377]'
          }`}
        >
          المعلم الذكي (AI Tutor)
        </button>
      </div>

      {/* Main Split-View Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 overflow-hidden">
        {/* Left/Main Column: Arabic Document Reader */}
        <section
          className={`lg:col-span-7 xl:col-span-8 flex flex-col bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] rounded-2xl shadow-xs overflow-hidden ${
            mobileTab === 'tutor' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Reader Sub-header */}
          <div className="px-5 py-3 border-b border-[#E5E3DC] dark:border-[#2C3338] flex items-center justify-between gap-3 bg-[#FAF9F6] dark:bg-[#15191C] text-xs">
            <div className="flex items-center gap-2 text-[#687377] dark:text-[#939CA3]">
              <BookOpen className="w-4 h-4 text-[#0F4C5C] dark:text-[#2DD4BF]" />
              <span className="font-semibold text-[#141B1D] dark:text-white">{activeDoc?.genre || 'نص أدبي'}</span>
              <span>·</span>
              <span className="italic">{activeDoc?.fileType?.toUpperCase() || 'ARABIC'}</span>
            </div>

            {/* Multi-page controls if applicable */}
            {(activeDoc?.totalPages || 1) > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="h-7 w-7 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] inline-flex items-center justify-center disabled:opacity-40"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-xs">
                  {currentPage} / {activeDoc?.totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= (activeDoc?.totalPages || 1)}
                  onClick={() => setCurrentPage((p) => Math.min(activeDoc?.totalPages || 1, p + 1))}
                  className="h-7 w-7 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] inline-flex items-center justify-center disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Interactive Document Content with Text Selection */}
          <div
            ref={readerContentRef}
            onMouseUp={handleTextSelection}
            onTouchEnd={handleTextSelection}
            className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 relative selection:bg-[#0F4C5C]/20 dark:selection:bg-[#2DD4BF]/30"
          >
            {/* Title display */}
            <div className="text-center space-y-1.5 pb-4 border-b border-[#E5E3DC]/60 dark:border-[#2C3338]/60">
              <h2 className="font-arabic text-2xl sm:text-3xl font-bold text-[#0F4C5C] dark:text-[#2DD4BF]" dir="rtl">
                {activeDoc?.title}
              </h2>
              {activeDoc?.author && (
                <p className="text-xs text-[#687377] dark:text-[#939CA3]">
                  {activeDoc.author} {activeDoc.era ? `(${activeDoc.era})` : ''}
                </p>
              )}
            </div>

            {/* Document Text Paragraphs */}
            <div
              dir="rtl"
              style={{ fontSize: `${fontSize}px` }}
              className="font-arabic leading-[2.1] text-[#141B1D] dark:text-[#F3F4F6] whitespace-pre-line tracking-wide select-text space-y-4"
            >
              {activePageText}
            </div>

            {/* Floating Action Button when Text is Highlighted */}
            {selectionCoords && selectedText && (
              <div
                style={{
                  position: 'fixed',
                  left: `${selectionCoords.x}px`,
                  top: `${selectionCoords.y}px`,
                  transform: 'translate(-50%, -100%)',
                }}
                className="z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="rounded-xl shadow-2xl p-1 bg-[#141B1D] dark:bg-[#22272B] text-white border border-[#2C3338] flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => triggerDeepExplanation(selectedText)}
                    className="h-8 px-3 rounded-lg bg-[#0F4C5C] hover:bg-[#0B3A47] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>اسأل المعلم الذكي (Ask AI Tutor)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakArabic(selectedText)}
                    className="h-8 w-8 rounded-lg hover:bg-white/10 inline-flex items-center justify-center text-xs"
                    title="استماع"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Reader Bottom Helper Footer */}
          <div className="px-5 py-3 border-t border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#15191C] flex items-center justify-between text-xs text-[#687377] dark:text-[#939CA3]">
            <p className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#0F4C5C] dark:text-[#2DD4BF]" />
              <span>ظلل أي كلمة أو بيت شعر أو فقرة لطلب الشرح المفصل، الإعراب، أو المقارنة باللهجات.</span>
            </p>
            {selectedText && (
              <button
                type="button"
                onClick={() => triggerDeepExplanation(selectedText)}
                className="text-[#0F4C5C] dark:text-[#2DD4BF] font-semibold hover:underline"
              >
                تحليل النص المظلل ({selectedText.slice(0, 20)}...)
              </button>
            )}
          </div>
        </section>

        {/* Right Column: AI Tutor Conversation & Active Quick Explain */}
        <section
          className={`lg:col-span-5 xl:col-span-4 flex flex-col bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] rounded-2xl shadow-xs overflow-hidden ${
            mobileTab === 'reader' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Tutor Panel Header */}
          <div className="p-4 border-b border-[#E5E3DC] dark:border-[#2C3338] flex items-center justify-between bg-[#FAF9F6] dark:bg-[#15191C]">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 flex items-center justify-center text-[#0F4C5C] dark:text-[#2DD4BF]">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#141B1D] dark:text-white">
                  المعلم القرائي الذكي (AI Reading Tutor)
                </h3>
                <p className="text-[10px] text-[#687377] dark:text-[#939CA3]">
                  يتذكر نص الوثيقة وموضع التظليل أثناء المذاكرة
                </p>
              </div>
            </div>

            {/* Level Selector */}
            <div className="inline-flex p-0.5 rounded-lg bg-[#ECEBE4] dark:bg-[#22272B] text-[10px] font-semibold">
              <button
                type="button"
                onClick={() => setActiveLevel('beginner')}
                className={`px-2 py-0.5 rounded ${
                  activeLevel === 'beginner' ? 'bg-white dark:bg-[#141B1D] text-[#0F4C5C] dark:text-[#2DD4BF]' : 'text-[#687377]'
                }`}
              >
                مبتدئ
              </button>
              <button
                type="button"
                onClick={() => setActiveLevel('intermediate')}
                className={`px-2 py-0.5 rounded ${
                  activeLevel === 'intermediate' ? 'bg-white dark:bg-[#141B1D] text-[#0F4C5C] dark:text-[#2DD4BF]' : 'text-[#687377]'
                }`}
              >
                متوسط
              </button>
              <button
                type="button"
                onClick={() => setActiveLevel('advanced')}
                className={`px-2 py-0.5 rounded ${
                  activeLevel === 'advanced' ? 'bg-white dark:bg-[#141B1D] text-[#0F4C5C] dark:text-[#2DD4BF]' : 'text-[#687377]'
                }`}
              >
                متقدم
              </button>
            </div>
          </div>

          {/* Highlight Selection Banner in Tutor */}
          {selectedText && (
            <div className="p-3 bg-[#0F4C5C]/8 dark:bg-[#2DD4BF]/10 border-b border-[#0F4C5C]/20 dark:border-[#2DD4BF]/20 flex items-center justify-between gap-2 text-xs">
              <div className="space-y-0.5 truncate flex-1">
                <span className="text-[10px] uppercase font-bold text-[#0F4C5C] dark:text-[#2DD4BF] block">
                  النص المحدد حاليًا
                </span>
                <p dir="rtl" className="font-arabic font-semibold truncate text-[#141B1D] dark:text-white">
                  «{selectedText}»
                </p>
              </div>
              <button
                type="button"
                onClick={() => triggerDeepExplanation(selectedText)}
                className="px-2.5 py-1 rounded-lg bg-[#0F4C5C] text-white text-[11px] font-semibold hover:bg-[#0B3A47] shrink-0 inline-flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>شرح مفصل</span>
              </button>
            </div>
          )}

          {/* Quick Prompt Ideas */}
          <div className="p-2 border-b border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6]/50 dark:bg-[#15191C]/50 flex items-center gap-1.5 overflow-x-auto text-[11px] scrollbar-none">
            <button
              type="button"
              onClick={() => {
                setChatInput(
                  selectedText
                    ? `اشرح لي إعراب وتركيب هذه الجملة: «${selectedText}»`
                    : 'ما هي الفكرة الأساسية والخلفية التاريخية لهذا النص؟'
                );
              }}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] text-[#4A5558] dark:text-[#C2C8CC] hover:border-[#0F4C5C] whitespace-nowrap shrink-0"
            >
              🔍 إعراب وتراكيب
            </button>
            <button
              type="button"
              onClick={() => {
                setChatInput(
                  selectedText
                    ? `كيف يُقال هذا التعبير في العامية المصرية: «${selectedText}»؟`
                    : 'قارن أسلوب هذا الكاتب مع العربية الفصحى المعاصرة.'
                );
              }}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] text-[#4A5558] dark:text-[#C2C8CC] hover:border-[#0F4C5C] whitespace-nowrap shrink-0"
            >
              🇪🇬 مقارنة بالعامية
            </button>
            <button
              type="button"
              onClick={() => {
                setChatInput('اطرح عليّ أسئلة لاختبار فهمي واستيعابي لهذا النص.');
              }}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] text-[#4A5558] dark:text-[#C2C8CC] hover:border-[#0F4C5C] whitespace-nowrap shrink-0"
            >
              📝 اختبر فهمي
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                {msg.selectedTextSnippet && (
                  <span className="text-[10px] text-[#687377] mb-1 italic truncate max-w-xs">
                    بخصوص: «{msg.selectedTextSnippet}»
                  </span>
                )}
                <div
                  className={`p-3 rounded-2xl max-w-[88%] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#0F4C5C] text-white rounded-ee-xs'
                      : 'bg-[#F3F2EE] dark:bg-[#22272B] text-[#141B1D] dark:text-white rounded-es-xs'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>
                <span className="text-[9px] text-[#687377] mt-0.5 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {sendingChat && (
              <div className="flex items-center gap-2 text-xs text-[#687377] p-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>المعلم يقرأ النص ويعد الإجابة...</span>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={handleSendChat}
            className="p-3 border-t border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#15191C] flex items-center gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="اسأل المعلم عن أي فكرة أو مصطلح في النص..."
              className="flex-1 h-9 px-3 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] text-xs focus:outline-none focus:border-[#0F4C5C] dark:focus:border-[#2DD4BF]"
            />
            <button
              type="submit"
              disabled={!chatInput.trim() || sendingChat}
              className="h-9 w-9 rounded-lg bg-[#0F4C5C] hover:bg-[#0B3A47] disabled:opacity-40 text-white inline-flex items-center justify-center shrink-0 transition-colors"
              title="إرسال"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </main>

      {/* 11-Dimensional Deep Explanation Modal */}
      <DeepExplanationModal
        explanation={activeExplanation}
        loading={loadingExplanation}
        activeLevel={activeLevel}
        sourceDocTitle={activeDoc?.title}
        sourcePage={currentPage}
        onLevelChange={(lvl) => {
          setActiveLevel(lvl);
          if (selectedText) triggerDeepExplanation(selectedText, lvl);
        }}
        onClose={() => setExplanationModalOpen(false)}
        onSaveToPersonalGlossary={onSaveToPersonalGlossary}
        onAskFollowUp={(q) => {
          setExplanationModalOpen(false);
          setMobileTab('tutor');
          setChatInput(q);
        }}
      />
    </div>
  );
}

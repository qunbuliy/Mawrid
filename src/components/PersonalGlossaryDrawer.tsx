import { useState } from 'react';
import {
  BookMarked,
  Download,
  Edit2,
  FileSpreadsheet,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { PersonalGlossaryEntry } from '../types/glossary.ts';
import { speakArabic } from '../utils/speech.ts';

interface PersonalGlossaryDrawerProps {
  open: boolean;
  entries: PersonalGlossaryEntry[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
}

export function PersonalGlossaryDrawer({
  open,
  entries,
  onClose,
  onRemove,
  onUpdateNotes,
}: PersonalGlossaryDrawerProps) {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  if (!open) return null;

  const filtered = entries.filter((e) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      e.arabic_word.toLowerCase().includes(q) ||
      e.english_meaning.toLowerCase().includes(q) ||
      (e.root && e.root.includes(q)) ||
      (e.source_book && e.source_book.toLowerCase().includes(q)) ||
      (e.personal_notes && e.personal_notes.toLowerCase().includes(q))
    );
  });

  function exportCSV() {
    const headers = [
      'Arabic Word',
      'English Meaning',
      'Root',
      'Morphology',
      'Grammar',
      'Semantics',
      'Example',
      'Source Book',
      'Page',
      'Personal Notes',
    ];
    const rows = entries.map((e) => [
      `"${(e.arabic_word || '').replace(/"/g, '""')}"`,
      `"${(e.english_meaning || '').replace(/"/g, '""')}"`,
      `"${(e.root || '').replace(/"/g, '""')}"`,
      `"${(e.morphological_form || '').replace(/"/g, '""')}"`,
      `"${(e.grammatical_explanation || '').replace(/"/g, '""')}"`,
      `"${(e.semantic_explanation || '').replace(/"/g, '""')}"`,
      `"${(e.example_sentence || '').replace(/"/g, '""')}"`,
      `"${(e.source_book || '').replace(/"/g, '""')}"`,
      `"${(e.page_number || '').toString().replace(/"/g, '""')}"`,
      `"${(e.personal_notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mawrid_personal_glossary_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mawrid_personal_glossary_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function startEditNote(entry: PersonalGlossaryEntry) {
    setEditingId(entry.id);
    setNoteDraft(entry.personal_notes || '');
  }

  function saveNote(id: string) {
    onUpdateNotes(id, noteDraft);
    setEditingId(null);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
    >
      <div className="w-full max-w-xl h-full bg-white dark:bg-[#132030] border-s border-[#D6E4F0] dark:border-[#233852] shadow-2xl flex flex-col overflow-hidden">
        <div className="p-5 border-b border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between gap-3 bg-[#F7FAFE] dark:bg-[#0D1622]">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#EAF4FF] dark:bg-[#1A2B40] flex items-center justify-center text-[#1769AA] dark:text-[#38BDF8]">
              <BookMarked className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#123B5D] dark:text-white">
                Personal Arabic Glossary
              </h2>
              <p className="text-xs text-[#526377] dark:text-[#94A3B8]">
                {entries.length} saved words & notes from your readings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {entries.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={exportCSV}
                  title="Export as CSV"
                  className="h-8 w-8 rounded-lg border border-[#D6E4F0] dark:border-[#233852] inline-flex items-center justify-center text-xs text-[#435568] dark:text-[#CBD5E1] hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={exportJSON}
                  title="Export as JSON"
                  className="h-8 w-8 rounded-lg border border-[#D6E4F0] dark:border-[#233852] inline-flex items-center justify-center text-xs text-[#435568] dark:text-[#CBD5E1] hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]"
                >
                  <Download className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#526377] hover:text-[#123B5D] dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-3 border-b border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]">
          <div className="relative">
            <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#526377] dark:text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your saved words, roots, or notes..."
              className="w-full h-9 ps-9 pe-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] text-xs focus:outline-none focus:border-[#1769AA]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <BookMarked className="w-8 h-8 text-[#526377] dark:text-[#94A3B8] mx-auto opacity-50" />
              <p className="text-sm font-semibold text-[#123B5D] dark:text-white">
                {entries.length === 0 ? 'Your Personal Glossary is empty' : 'No matching entries found'}
              </p>
              <p className="text-xs text-[#526377] dark:text-[#94A3B8] max-w-xs mx-auto">
                Highlight any Arabic word in the Reading Tutor and click “Save to Personal Glossary” to keep it with roots and grammar notes.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-xl p-4 bg-[#F7FAFE] dark:bg-[#0D1622] border border-[#D6E4F0] dark:border-[#233852] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p dir="rtl" className="font-arabic text-xl font-bold text-[#1769AA] dark:text-[#38BDF8]">
                        {item.arabic_word}
                      </p>
                      <button
                        type="button"
                        onClick={() => speakArabic(item.arabic_word)}
                        className="text-[#526377] hover:text-[#1769AA] dark:hover:text-[#38BDF8]"
                        title="Listen"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="text-sm font-semibold text-[#123B5D] dark:text-white">
                      {item.english_meaning}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="text-[#526377] hover:text-rose-600 transition-colors p-1"
                    title="Remove entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#526377] dark:text-[#94A3B8]">
                  {item.root && (
                    <span>
                      Root: <strong className="font-arabic text-[#123B5D] dark:text-white">{item.root}</strong>
                    </span>
                  )}
                  {item.morphological_form && (
                    <span>
                      Pattern:{' '}
                      <strong className="font-arabic text-[#123B5D] dark:text-white">
                        {item.morphological_form}
                      </strong>
                    </span>
                  )}
                  {item.source_book && (
                    <span className="text-[#1769AA] dark:text-[#38BDF8]">
                      {item.source_book} {item.page_number ? `(p. ${item.page_number})` : ''}
                    </span>
                  )}
                </div>

                {item.grammatical_explanation && (
                  <p className="text-xs text-[#435568] dark:text-[#CBD5E1] line-clamp-2">
                    <strong className="text-[#123B5D] dark:text-white">Grammar: </strong>
                    {item.grammatical_explanation}
                  </p>
                )}

                {item.example_sentence && (
                  <div className="text-xs p-2.5 rounded bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
                    <p dir="rtl" className="font-arabic font-medium text-[#123B5D] dark:text-white">
                      «{item.example_sentence}»
                    </p>
                  </div>
                )}

                <div className="pt-1.5 border-t border-[#D6E4F0] dark:border-[#233852]">
                  {editingId === item.id ? (
                    <div className="space-y-1.5">
                      <textarea
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add your personal study notes..."
                        className="w-full p-2 text-xs rounded border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] focus:outline-none"
                        rows={2}
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-2 py-1 text-[11px] rounded border border-[#D6E4F0] dark:border-[#233852]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveNote(item.id)}
                          className="px-2.5 py-1 text-[11px] rounded bg-[#16A34A] text-white font-medium"
                        >
                          Save Note
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-[#526377] dark:text-[#94A3B8]">
                      <p className="italic line-clamp-1">
                        {item.personal_notes ? `Note: ${item.personal_notes}` : 'No personal notes yet'}
                      </p>
                      <button
                        type="button"
                        onClick={() => startEditNote(item)}
                        className="inline-flex items-center gap-1 text-[#1769AA] dark:text-[#38BDF8] hover:underline shrink-0"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>{item.personal_notes ? 'Edit' : 'Add Note'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

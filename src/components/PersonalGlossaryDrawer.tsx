import React, { useState } from 'react';
import {
  BookMarked,
  Download,
  Edit2,
  FileSpreadsheet,
  FileText,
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
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mawrid_personal_glossary_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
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
      <div className="w-full max-w-xl h-full bg-white dark:bg-[#1A1E21] border-s border-[#E5E3DC] dark:border-[#2C3338] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-[#E5E3DC] dark:border-[#2C3338] flex items-center justify-between gap-3 bg-[#FAF9F6] dark:bg-[#15191C]">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 flex items-center justify-center text-[#0F4C5C] dark:text-[#2DD4BF]">
              <BookMarked className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#141B1D] dark:text-white">
                معجمي الشخصي (Personal Arabic Glossary)
              </h2>
              <p className="text-xs text-[#687377] dark:text-[#939CA3]">
                {entries.length} مصطلحًا محفوظًا من القراءات والتحليلات
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {entries.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={exportCSV}
                  title="تصدير كملف CSV"
                  className="h-8 w-8 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] inline-flex items-center justify-center text-xs text-[#4A5558] dark:text-[#C2C8CC] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={exportJSON}
                  title="تصدير كملف JSON"
                  className="h-8 w-8 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] inline-flex items-center justify-center text-xs text-[#4A5558] dark:text-[#C2C8CC] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B]"
                >
                  <Download className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#687377] hover:text-[#141B1D] dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-3 border-b border-[#E5E3DC] dark:border-[#2C3338] bg-[#F9F8F5] dark:bg-[#171A1D]">
          <div className="relative">
            <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#687377] dark:text-[#939CA3]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث في معجمك بالكلمة أو الجذر أو المصدر..."
              className="w-full h-9 ps-9 pe-3 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] text-xs focus:outline-none focus:border-[#0F4C5C] dark:focus:border-[#2DD4BF]"
            />
          </div>
        </div>

        {/* Entries List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <BookMarked className="w-8 h-8 text-[#687377] dark:text-[#939CA3] mx-auto opacity-50" />
              <p className="text-sm font-semibold text-[#141B1D] dark:text-white">
                {entries.length === 0 ? 'معجمك الشخصي فارغ حاليًا' : 'لا توجد نتائج مطابقة لبحثك'}
              </p>
              <p className="text-xs text-[#687377] dark:text-[#939CA3] max-w-xs mx-auto">
                أثناء قراءة أي نص عربي في المعلم القرائي، ظلل الكلمة واضغط «حفظ في معجمي الشخصي» لتخزينها مع جذرها وإعرابها.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-xl p-4 bg-[#FAF9F6] dark:bg-[#15191C] border border-[#E5E3DC] dark:border-[#2C3338] space-y-2.5 transition-shadow hover:shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p dir="rtl" className="font-arabic text-xl font-bold text-[#0F4C5C] dark:text-[#2DD4BF]">
                        {item.arabic_word}
                      </p>
                      <button
                        type="button"
                        onClick={() => speakArabic(item.arabic_word)}
                        className="text-[#687377] hover:text-[#0F4C5C] dark:hover:text-[#2DD4BF]"
                        title="استماع"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="text-sm font-semibold text-[#141B1D] dark:text-white">
                      {item.english_meaning}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="text-[#687377] hover:text-rose-600 transition-colors p-1"
                    title="حذف من المعجم"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Badges: Root, Morphology, Source */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  {item.root && (
                    <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                      جذر: <strong className="font-arabic">{item.root}</strong>
                    </span>
                  )}
                  {item.morphological_form && (
                    <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                      وزن: <strong className="font-arabic">{item.morphological_form}</strong>
                    </span>
                  )}
                  {item.source_book && (
                    <span className="px-2 py-0.5 rounded bg-[#0F4C5C]/8 text-[#0F4C5C] dark:bg-[#2DD4BF]/10 dark:text-[#2DD4BF]">
                      {item.source_book} {item.page_number ? `(ص ${item.page_number})` : ''}
                    </span>
                  )}
                </div>

                {/* Grammar & Example */}
                {item.grammatical_explanation && (
                  <p className="text-xs text-[#687377] dark:text-[#939CA3] line-clamp-2">
                    <strong className="text-[#4A5558] dark:text-[#C2C8CC]">الإعراب: </strong>
                    {item.grammatical_explanation}
                  </p>
                )}

                {item.example_sentence && (
                  <div className="text-xs p-2 rounded bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                    <p dir="rtl" className="font-arabic font-medium text-[#141B1D] dark:text-[#F3F4F6]">
                      «{item.example_sentence}»
                    </p>
                  </div>
                )}

                {/* Personal Notes (Editable) */}
                <div className="pt-1.5 border-t border-[#E5E3DC] dark:border-[#2C3338]">
                  {editingId === item.id ? (
                    <div className="space-y-1.5">
                      <textarea
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="أضف ملاحظاتك الشخصية أو أسئلتك..."
                        className="w-full p-2 text-xs rounded border border-[#E5E3DC] dark:border-[#2C3338] bg-white dark:bg-[#1A1E21] focus:outline-none"
                        rows={2}
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-2 py-1 text-[11px] rounded bg-gray-200 dark:bg-[#2C3338]"
                        >
                          إلغاء
                        </button>
                        <button
                          type="button"
                          onClick={() => saveNote(item.id)}
                          className="px-2.5 py-1 text-[11px] rounded bg-[#0F4C5C] text-white font-medium"
                        >
                          حفظ الملاحظة
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-[#687377] dark:text-[#939CA3]">
                      <p className="italic line-clamp-1">
                        {item.personal_notes ? `ملاحظة: ${item.personal_notes}` : 'لا توجد ملاحظات شخصية'}
                      </p>
                      <button
                        type="button"
                        onClick={() => startEditNote(item)}
                        className="inline-flex items-center gap-1 text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline shrink-0"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>{item.personal_notes ? 'تعديل' : 'إضافة ملاحظة'}</span>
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

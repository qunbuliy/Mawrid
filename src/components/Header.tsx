import { Bookmark, BookMarked, Layers, Menu, MessageSquare, Moon, Sparkles, Sun, X } from 'lucide-react';
import { UIStrings } from '../data/i18n.ts';
import { InterfaceLang } from '../types/glossary.ts';
import { AppRouteView } from '../utils/router.ts';

interface HeaderProps {
  t: UIStrings;
  lang: InterfaceLang;
  dark: boolean;
  currentView: AppRouteView;
  personalGlossaryCount: number;
  studyCount: number;
  mobileMenuOpen: boolean;
  onSetLang: (lang: InterfaceLang) => void;
  onToggleDark: () => void;
  onToggleMobileMenu: () => void;
  onCloseMobileMenu: () => void;
  onNavigateHome: () => void;
  onNavigateGlossary: () => void;
  onNavigateCategories: () => void;
  onNavigateReadingTutor: () => void;
  onOpenPersonalGlossary: () => void;
  onOpenStudyList: () => void;
  onOpenAiTutor: () => void;
}

export function Header({
  t,
  lang,
  dark,
  currentView,
  personalGlossaryCount,
  studyCount,
  mobileMenuOpen,
  onSetLang,
  onToggleDark,
  onToggleMobileMenu,
  onCloseMobileMenu,
  onNavigateHome,
  onNavigateGlossary,
  onNavigateCategories,
  onNavigateReadingTutor,
  onOpenPersonalGlossary,
  onOpenStudyList,
  onOpenAiTutor,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#D6E4F0] dark:border-[#233852] bg-white/95 dark:bg-[#132030]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-baseline gap-2.5 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity text-start"
        >
          <span className="text-xl font-bold tracking-tight text-[#123B5D] dark:text-white">
            Mawrid
          </span>
          <span
            className="font-arabic text-lg font-semibold text-[#1769AA] dark:text-[#38BDF8]"
            dir="rtl"
          >
            مَوْرِد
          </span>
        </button>

        {/* Zone 2: Primary Academic Navigation */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-[#435568] dark:text-[#CBD5E1]"
        >
          <button
            type="button"
            onClick={onNavigateGlossary}
            className={`hover:text-[#123B5D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
              currentView === 'glossary' || currentView === 'term-detail'
                ? 'text-[#1769AA] dark:text-[#38BDF8] font-semibold border-b-2 border-[#1769AA] dark:border-[#38BDF8]'
                : ''
            }`}
          >
            {t.navBrowse}
          </button>
          <button
            type="button"
            onClick={onNavigateCategories}
            className={`hover:text-[#123B5D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 pb-0.5 ${
              currentView === 'categories' || currentView === 'category'
                ? 'text-[#1769AA] dark:text-[#38BDF8] font-semibold border-b-2 border-[#1769AA] dark:border-[#38BDF8]'
                : ''
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#1769AA] dark:text-[#38BDF8]" />
            <span>{t.navDisciplines}</span>
          </button>
          <button
            type="button"
            onClick={onNavigateReadingTutor}
            className={`hover:text-[#123B5D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 pb-0.5 ${
              currentView === 'reading-tutor'
                ? 'text-[#1769AA] dark:text-[#38BDF8] font-semibold border-b-2 border-[#1769AA] dark:border-[#38BDF8]'
                : ''
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
            <span>{t.navReader}</span>
          </button>
          <button
            type="button"
            onClick={onOpenPersonalGlossary}
            className="hover:text-[#123B5D] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
          >
            <BookMarked className="w-3.5 h-3.5 text-[#1769AA] dark:text-[#38BDF8]" />
            <span>{t.navPersonalGlossary}</span>
          </button>
        </nav>

        {/* Zone 3: Study List, Tutor CTA, Language, Theme */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenStudyList}
            aria-label={t.navStudyList}
            title={t.navStudyList}
            className="hidden sm:inline-flex h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] hover:border-[#1769AA] text-xs font-medium text-[#123B5D] dark:text-[#CBD5E1] items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#1769AA] dark:text-[#38BDF8]" />
            <span className="hidden lg:inline">{t.navStudyList}</span>
            {studyCount > 0 && (
              <span className="tabular-nums text-[11px] font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                ({studyCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAiTutor}
            className="hidden sm:inline-flex h-9 px-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{t.navTutor}</span>
          </button>

          <label htmlFor="lang-select" className="sr-only">
            Interface language
          </label>
          <select
            id="lang-select"
            aria-label="Interface language"
            value={lang}
            onChange={(e) => onSetLang(e.target.value as InterfaceLang)}
            className="h-9 px-2.5 text-xs font-medium rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] cursor-pointer"
          >
            <option value="en">EN</option>
            <option value="ar">العربية</option>
            <option value="fr">FR</option>
            <option value="es">ES</option>
          </select>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label="Toggle dark mode"
            aria-pressed={dark}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] hover:border-[#1769AA] transition-colors"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] px-4 py-3 space-y-1"
        >
          <button
            type="button"
            onClick={() => {
              onNavigateGlossary();
              onCloseMobileMenu();
            }}
            className="w-full text-start block px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]"
          >
            {t.navBrowse}
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigateCategories();
              onCloseMobileMenu();
            }}
            className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40] inline-flex items-center gap-2"
          >
            <Layers className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
            <span>{t.navDisciplines}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigateReadingTutor();
              onCloseMobileMenu();
            }}
            className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40] inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
            <span>{t.navReader}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onCloseMobileMenu();
              onOpenPersonalGlossary();
            }}
            className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40] inline-flex items-center gap-2"
          >
            <BookMarked className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
            <span>
              {t.navPersonalGlossary}
              {personalGlossaryCount > 0 ? ` (${personalGlossaryCount})` : ''}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onCloseMobileMenu();
              onOpenStudyList();
            }}
            className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]"
          >
            {t.navStudyList}
            {studyCount > 0 ? ` (${studyCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => {
              onCloseMobileMenu();
              onOpenAiTutor();
            }}
            className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40]"
          >
            {t.navTutor}
          </button>
        </nav>
      )}
    </header>
  );
}

import { Sparkles } from 'lucide-react';
import { UIStrings } from '../data/i18n.ts';

interface FooterProps {
  t: UIStrings;
  personalGlossaryCount: number;
  onNavigateHome: () => void;
  onNavigateGlossary: () => void;
  onNavigateCategories: () => void;
  onNavigateReadingTutor: () => void;
  onOpenPersonalGlossary: () => void;
  onOpenStudyList: () => void;
  onOpenAiTutor: () => void;
}

export function Footer({
  t,
  personalGlossaryCount,
  onNavigateHome,
  onNavigateGlossary,
  onNavigateCategories,
  onNavigateReadingTutor,
  onOpenPersonalGlossary,
  onOpenStudyList,
  onOpenAiTutor,
}: FooterProps) {
  return (
    <footer className="mt-auto border-t border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="flex items-baseline gap-2.5 text-start hover:opacity-90"
            >
              <span className="text-base font-bold text-[#123B5D] dark:text-white">Mawrid</span>
              <span
                className="font-arabic text-base font-semibold text-[#1769AA] dark:text-[#38BDF8]"
                dir="rtl"
              >
                مَوْرِد
              </span>
            </button>
            <p className="mt-1.5 text-sm text-[#526377] dark:text-[#94A3B8]">
              {t.footerTagline}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#435568] dark:text-[#CBD5E1]">
            <button
              type="button"
              onClick={onNavigateGlossary}
              className="hover:text-[#1769AA] dark:hover:text-[#38BDF8]"
            >
              {t.navBrowse}
            </button>
            <button
              type="button"
              onClick={onNavigateCategories}
              className="hover:text-[#1769AA] dark:hover:text-[#38BDF8]"
            >
              {t.navDisciplines}
            </button>
            <button
              type="button"
              onClick={onNavigateReadingTutor}
              className="hover:text-[#1769AA] dark:hover:text-[#38BDF8] inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
              <span>{t.navReader}</span>
            </button>
            <button
              type="button"
              onClick={onOpenPersonalGlossary}
              className="hover:text-[#1769AA] dark:hover:text-[#38BDF8]"
            >
              {t.navPersonalGlossary}
              {personalGlossaryCount > 0 ? ` (${personalGlossaryCount})` : ''}
            </button>
            <button
              type="button"
              onClick={onOpenStudyList}
              className="hover:text-[#1769AA] dark:hover:text-[#38BDF8]"
            >
              {t.navStudyList}
            </button>
            <button
              type="button"
              onClick={onOpenAiTutor}
              className="hover:text-[#1769AA] dark:hover:text-[#38BDF8]"
            >
              {t.navTutor}
            </button>
          </div>
        </div>

        {/* Creator Attribution Row (Preserved intact across all themes/languages/directions) */}
        <div className="pt-6 border-t border-[#D6E4F0] dark:border-[#233852] flex flex-col sm:flex-row flex-wrap items-start sm:items-center justify-between gap-x-8 gap-y-2 text-xs sm:text-sm text-[#526377] dark:text-[#94A3B8]">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-[#435568] dark:text-[#CBD5E1]">
              {t.footerDesignedBy}
            </span>
            <span className="font-semibold text-[#123B5D] dark:text-white">
              Adekola Abdullahi Alabi
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-[#435568] dark:text-[#CBD5E1]">
                {t.footerEmail}
              </span>
              <a
                href="mailto:adekolaabdullah56@gmail.com"
                dir="ltr"
                className="text-[#1769AA] dark:text-[#38BDF8] hover:underline"
              >
                adekolaabdullah56@gmail.com
              </a>
            </div>

            <span
              aria-hidden="true"
              className="hidden sm:inline text-[#D6E4F0] dark:text-[#233852]"
            >
              ·
            </span>

            <div className="flex items-center gap-1.5">
              <span className="font-medium text-[#435568] dark:text-[#CBD5E1]">
                {t.footerPhone}
              </span>
              <a
                href="tel:07016514971"
                dir="ltr"
                className="tabular-nums text-[#1769AA] dark:text-[#38BDF8] hover:underline"
              >
                07016514971
              </a>
              <span aria-hidden="true">/</span>
              <a
                href="https://wa.me/2347016514971"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#16A34A] dark:text-[#4ADE80] hover:underline font-medium"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

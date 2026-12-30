import { BookOpen, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const GovernanceModal = ({ item, onClose }) => {
  const { lang, pick } = useLanguage();
  if (!item) return null;

  const paragraphs = lang === 'ar' && item.paragraphsAr ? item.paragraphsAr : item.paragraphs;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fsb-modal-in w-full max-w-lg rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-6 shadow-2xl dark:border-[#2a303a] dark:bg-[#13161b]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#eff4ff] text-[#1d4ed8] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa]">
              <BookOpen size={17} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-[#f3f4f6]">
                {pick(item, 'title')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                {lang === 'ar' ? item.title : item.titleAr}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1e232b] dark:hover:text-[#f1f3f5]"
            aria-label="Fermer"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mb-4 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] px-3.5 py-2.5 text-xs font-medium text-[#3e4852] dark:border-[#232830] dark:bg-[#171b21] dark:text-[#c5cbd3]">
          {pick(item, 'summary')}
        </p>

        <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-[#d1d5db]">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#d5dbe2] bg-[#ffffff] px-4 py-2 text-xs font-medium text-[#3e4852] hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#e2e6eb] dark:hover:bg-[#1e232b]"
          >
            {lang === 'ar' ? 'إغلاق' : 'Fermer'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GovernanceModal;

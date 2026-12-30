import { Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const LanguageSwitcher = ({ subtle = false }) => {
  const { lang, setLang } = useLanguage();

  const wrapCls = subtle
    ? 'inline-flex items-center gap-0.5 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-0.5 text-[11px] dark:border-[#2a303a] dark:bg-[#171b21]'
    : 'inline-flex items-center gap-0.5 rounded-md border border-[#e2e6eb] bg-[#ffffff] p-0.5 text-[11px] dark:border-[#2a303a] dark:bg-[#171b21]';

  return (
    <div className={wrapCls} role="group" aria-label="Langue / اللغة">
      <Globe size={11} className="mx-1 text-[#7b8794] dark:text-[#687382]" />
      {[
        { id: 'fr', label: 'FR' },
        { id: 'ar', label: 'ع' },
      ].map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => setLang(opt.id)}
          className={`rounded px-1.5 py-0.5 font-semibold transition-colors ${
            lang === opt.id
              ? 'bg-[#0f1419] text-white dark:bg-[#f1f3f5] dark:text-[#0f1419]'
              : 'text-[#64707d] hover:text-[#0f1419] dark:text-[#848e9a] dark:hover:text-white'
          }`}
          aria-pressed={lang === opt.id}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;

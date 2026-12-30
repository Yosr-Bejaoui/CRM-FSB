import { ExternalLink } from 'lucide-react';
import { FSB_USEFUL_LINKS } from '../data/fsbPortalData';
import { useLanguage } from '../contexts/LanguageContext';

const OfficialLinksList = ({ compact = false }) => {
  const { pick } = useLanguage();

  if (compact) {
    return (
      <div className="divide-y divide-[#e2e6eb] dark:divide-[#232830]">
        {FSB_USEFUL_LINKS.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-2 py-2.5 text-xs transition-colors hover:text-[#1d4ed8] dark:hover:text-[#60a5fa]"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-[#0f1419] group-hover:text-[#1d4ed8] dark:text-[#e2e6eb] dark:group-hover:text-[#60a5fa]">
                {link.title}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#64707d] dark:text-[#848e9a]">
                {pick(link, 'subtitle')}
              </p>
            </div>
            <ExternalLink
              size={13}
              className="shrink-0 text-[#9aa5b1] transition-colors group-hover:text-[#1d4ed8] dark:text-[#5c6573] dark:group-hover:text-[#60a5fa]"
            />
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 border-t border-[#e2e6eb] md:grid-cols-2 lg:grid-cols-3 dark:border-[#232830]">
      {FSB_USEFUL_LINKS.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-4 border-b border-[#e2e6eb] px-2 py-5 transition-colors hover:bg-[#eff1f4]/60 md:px-4 dark:border-[#232830] dark:hover:bg-[#171b21]"
        >
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-[#0f1419] transition-colors group-hover:text-[#1d4ed8] dark:text-[#f1f3f5] dark:group-hover:text-[#60a5fa]">
              {link.title}
            </p>
            <p className="mt-0.5 truncate text-[12px] text-[#64707d] dark:text-[#848e9a]">
              {pick(link, 'subtitle')}
            </p>
          </div>
          <ExternalLink
            size={14}
            className="shrink-0 text-[#9aa5b1] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1d4ed8] dark:text-[#5c6573] dark:group-hover:text-[#60a5fa]"
          />
        </a>
      ))}
    </div>
  );
};

export default OfficialLinksList;

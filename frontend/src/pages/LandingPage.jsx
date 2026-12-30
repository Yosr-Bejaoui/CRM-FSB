import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  ExternalLink,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Moon,
  Phone,
  Printer,
  Sun,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import OfficialDocsModal from '../components/OfficialDocsModal';
import GovernanceModal from '../components/GovernanceModal';
import OfficialLinksList from '../components/OfficialLinksList';
import {
  DIPLOMA_TABS,
  FSB_ANNOUNCEMENTS,
  FSB_DEPARTMENTS,
  FSB_GOVERNANCE,
  FSB_IDENTITY,
  FSB_STATS,
  FSB_USEFUL_DOCUMENTS,
} from '../data/fsbPortalData';

const NEWS_CATEGORIES = [
  { id: 'all', label: 'Tous', labelAr: 'الكل' },
  { id: 'Examens', label: 'Examens', labelAr: 'امتحانات' },
  { id: 'Avis', label: 'Avis', labelAr: 'بلاغات' },
  { id: 'Licences', label: 'Licences', labelAr: 'إجازات' },
  { id: 'Mastères', label: 'Mastères', labelAr: 'ماجستير' },
  { id: 'Événements', label: 'Événements', labelAr: 'تظاهرات' },
];

const LEVEL_LABELS = {
  prepa: { fr: 'Prépa', ar: 'تحضيري' },
  licence: { fr: 'Licence', ar: 'إجازة' },
  master: { fr: 'Mastère', ar: 'ماجستير' },
  doctorat: { fr: 'Doctorat', ar: 'دكتوراه' },
};

const LandingPage = () => {
  const { lang, t, pick } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [newsFilter, setNewsFilter] = useState('all');
  const [diplomaTab, setDiplomaTab] = useState('all');
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [selectedGov, setSelectedGov] = useState(null);
  const [selectedNews, setSelectedNews] = useState(null);
  const [selectedDept, setSelectedDept] = useState(null);
  const [campusImgError, setCampusImgError] = useState(false);

  const filteredNews = useMemo(() => {
    const items =
      newsFilter === 'all'
        ? FSB_ANNOUNCEMENTS
        : FSB_ANNOUNCEMENTS.filter((item) => item.category === newsFilter);
    return [...items].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [newsFilter]);

  const featuredNews = filteredNews[0] || null;
  const secondaryNews = filteredNews.slice(1);

  const filteredDepartments = useMemo(() => {
    if (diplomaTab === 'all') return FSB_DEPARTMENTS;
    return FSB_DEPARTMENTS.filter((dept) => dept.levels.includes(diplomaTab));
  }, [diplomaTab]);

  return (
    <div className="min-h-screen bg-[#f6f7f8] text-[#0f1419] transition-colors duration-200 dark:bg-[#0c0e11] dark:text-[#f1f3f5]">
      {/* Thin official institutional line */}
      <div className="border-b border-[#e2e6eb] bg-[#f6f7f8] text-[#52606d] dark:border-[#232830] dark:bg-[#0c0e11] dark:text-[#848e9a]">
        <div className="mx-auto flex h-9 max-w-[1280px] items-center justify-between gap-4 px-6 text-[11px] lg:px-10">
          <p className="min-w-0 truncate">
            <span className="font-medium text-[#0f1419] dark:text-[#e2e6eb]">{t('republic')}</span>
            <span className="mx-2 hidden opacity-40 sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">{t('ministry')}</span>
            <span className="mx-2 hidden opacity-40 md:inline" aria-hidden="true">·</span>
            <span className="hidden font-medium text-[#1d4ed8] md:inline dark:text-[#60a5fa]">
              {t('university')}
            </span>
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher subtle />
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-[24px] w-[24px] items-center justify-center rounded border border-[#e2e6eb] bg-[#ffffff] text-[#52606d] transition-colors hover:border-[#cbd2d9] hover:text-[#0f1419] dark:border-[#2a303a] dark:bg-[#13161b] dark:text-[#c5cbd3] dark:hover:text-white"
              aria-label={isDark ? 'Mode clair' : 'Mode sombre'}
              title={isDark ? 'Mode clair' : 'Mode sombre'}
            >
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
            </button>
          </div>
        </div>
      </div>

      {/* Clean 3-zone sticky header */}
      <header className="sticky top-0 z-30 border-b border-[#e2e6eb] bg-[#ffffff]/95 backdrop-blur-sm dark:border-[#232830] dark:bg-[#0c0e11]/95">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
          <Link
            to="/"
            className="font-display shrink-0 whitespace-nowrap text-[16px] font-bold tracking-[-0.025em] text-[#0f1419] dark:text-[#f1f3f5]"
          >
            {t('facultyShort')}
            <span className="ms-1.5 font-normal text-[#64707d] dark:text-[#848e9a]">Bizerte</span>
          </Link>

          <nav className="hidden items-center gap-7 text-[13px] font-medium text-[#52606d] lg:flex dark:text-[#9ca5b0]">
            <a href="#actualites" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0f1419] dark:hover:text-white">
              {t('navNews')}
            </a>
            <a href="#formations" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0f1419] dark:hover:text-white">
              {t('navPrograms')}
            </a>
            <a href="#documents" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0f1419] dark:hover:text-white">
              {t('navDocuments')}
            </a>
            <a href="#gouvernance" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0f1419] dark:hover:text-white">
              {t('navGovernance')}
            </a>
            <a href="#liens" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0f1419] dark:hover:text-white">
              {t('navLinks')}
            </a>
          </nav>

          <Link
            to="/login"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#0f1419] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1d4ed8] dark:bg-[#f1f3f5] dark:text-[#0f1419] dark:hover:bg-white"
          >
            {t('signIn')}
            <ArrowRight size={14} className="rtl:rotate-180" />
          </Link>
        </div>
      </header>

      {/* Editorial Split Hero — open canvas, zero card soup */}
      <section className="mx-auto max-w-[1280px] px-6 pb-12 pt-12 lg:px-10 lg:pb-16 lg:pt-16">
        <div className="grid items-stretch gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="flex flex-col justify-between gap-10">
            <div className="space-y-6">
              <p className="text-[13px] font-medium text-[#1d4ed8] dark:text-[#60a5fa]">
                {t('university')} · {lang === 'ar' ? 'تأسست سنة 1990' : 'Fondée en 1990'}
              </p>

              <h1
                className="font-display max-w-2xl text-[clamp(2.4rem,4.4vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0f1419] dark:text-[#f1f3f5]"
                style={{ textWrap: 'balance' }}
              >
                {lang === 'ar'
                  ? 'كلية العلوم ببنزرت — البوابة الجامعية'
                  : 'Faculté des Sciences de Bizerte'}
              </h1>

              <p className="max-w-[56ch] text-[16px] leading-[1.65] text-[#3e4852] sm:text-[17px] dark:text-[#a1aab5]">
                {lang === 'ar'
                  ? 'المنصة الأكاديمية الرسمية للبلاغات، الأقسام العلمية الستة، الوثائق الإدارية، والولوج الموحّد إلى فضاءات الطلبة والأساتذة والإدارة.'
                  : 'La plateforme académique officielle réunissant les avis de scolarité, les 6 départements, les formulaires téléchargeables et les espaces numériques.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/app"
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#1d4ed8] px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#2563eb] dark:hover:bg-[#3b82f6]"
                >
                  {t('openPortal')}
                  <ArrowRight size={15} className="rtl:rotate-180" />
                </Link>
                <a
                  href="#documents"
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap border-b border-[#0f1419]/30 px-1 py-2 text-[14px] font-medium text-[#0f1419] transition-colors hover:border-[#1d4ed8] hover:text-[#1d4ed8] dark:border-[#f1f3f5]/30 dark:text-[#e2e6eb] dark:hover:border-[#60a5fa] dark:hover:text-[#60a5fa]"
                >
                  {t('navDocuments')}
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>

            {/* Quiet hairline-ruled quick access */}
            <div className="border-t border-[#e2e6eb] pt-5 dark:border-[#232830]">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64707d] dark:text-[#848e9a]">
                {lang === 'ar' ? 'روابط سريعة' : 'Accès rapide'}
              </p>
              <div className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-3">
                <a
                  href="#actualites"
                  className="group flex items-center justify-between border-b border-[#e2e6eb] py-2 text-[13px] font-medium text-[#0f1419] transition-colors hover:text-[#1d4ed8] sm:border-b-0 sm:py-0 dark:border-[#232830] dark:text-[#e2e6eb] dark:hover:text-[#60a5fa]"
                >
                  <span>{lang === 'ar' ? 'البلاغات والامتحانات' : 'Avis & examens'}</span>
                  <ArrowRight size={13} className="text-[#9aa5b1] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1d4ed8] rtl:rotate-180" />
                </a>
                <a
                  href="#formations"
                  className="group flex items-center justify-between border-b border-[#e2e6eb] py-2 text-[13px] font-medium text-[#0f1419] transition-colors hover:text-[#1d4ed8] sm:border-b-0 sm:py-0 dark:border-[#232830] dark:text-[#e2e6eb] dark:hover:text-[#60a5fa]"
                >
                  <span>{lang === 'ar' ? 'الأقسام الستة' : '6 départements'}</span>
                  <ArrowRight size={13} className="text-[#9aa5b1] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1d4ed8] rtl:rotate-180" />
                </a>
                <a
                  href="#gouvernance"
                  className="group flex items-center justify-between py-2 text-[13px] font-medium text-[#0f1419] transition-colors hover:text-[#1d4ed8] sm:py-0 dark:text-[#e2e6eb] dark:hover:text-[#60a5fa]"
                >
                  <span>{lang === 'ar' ? 'الحوكمة والتنظيم' : 'Gouvernance FSB'}</span>
                  <ArrowRight size={13} className="text-[#9aa5b1] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1d4ed8] rtl:rotate-180" />
                </a>
              </div>
            </div>
          </div>

          {/* Borderless architectural campus photograph */}
          <figure className="m-0 flex flex-col justify-between">
            <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-md bg-[#e2e6eb] dark:bg-[#171b21]">
              {!campusImgError ? (
                <img
                  src="/images/fsb-campus-real.png"
                  alt={t('faculty')}
                  referrerPolicy="no-referrer"
                  onError={() => setCampusImgError(true)}
                  className="h-full w-full object-cover object-[50%_22%]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
                  <GraduationCap size={36} className="text-[#1d4ed8]" />
                  <p className="text-sm font-semibold text-[#0f1419] dark:text-[#f1f3f5]">
                    {t('faculty')}
                  </p>
                </div>
              )}
            </div>
            <figcaption className="mt-3 flex items-center justify-between gap-4 text-[12px] text-[#64707d] dark:text-[#848e9a]">
              <span className="truncate">{pick(FSB_IDENTITY, 'address')}</span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums">37.266° N, 9.882° E</span>
            </figcaption>
          </figure>
        </div>

        {/* Open typographic key figures band (no box wrapper) */}
        <div className="mt-14 grid grid-cols-2 border-y border-[#d5dbe2] sm:grid-cols-3 lg:grid-cols-6 dark:border-[#232830]">
          {FSB_STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={`py-6 ${idx > 0 ? 'lg:border-s lg:border-[#e2e6eb] lg:ps-6 dark:lg:border-[#232830]' : ''}`}
            >
              <p className="font-display text-[30px] font-bold leading-none tracking-[-0.03em] text-[#0f1419] tabular-nums dark:text-[#f1f3f5]">
                {stat.value}
              </p>
              <p className="mt-2 text-[12px] font-medium text-[#64707d] dark:text-[#848e9a]">
                {pick(stat, 'label')}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Actualités — Asymmetric Editorial Layout */}
      <section
        id="actualites"
        className="bg-[#ffffff] py-20 dark:bg-[#101317]"
      >
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-[#e2e6eb] pb-5 lg:flex-row lg:items-end dark:border-[#232830]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64707d] dark:text-[#848e9a]">
                {lang === 'ar' ? 'مصلحة الشؤون الطلابية' : 'Scolarité & Administration'}
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#0f1419] sm:text-[32px] dark:text-[#f1f3f5]">
                {lang === 'ar' ? 'المستجدات والبلاغات الرسمية' : 'Actualités & Avis officiels'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-[13px]">
              {NEWS_CATEGORIES.map((cat) => {
                const active = newsFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNewsFilter(cat.id)}
                    className={`relative whitespace-nowrap pb-2 font-medium transition-colors ${
                      active
                        ? 'text-[#0f1419] after:absolute after:bottom-0 after:start-0 after:h-[2px] after:w-full after:bg-[#1d4ed8] dark:text-white dark:after:bg-[#3b82f6]'
                        : 'text-[#64707d] hover:text-[#0f1419] dark:text-[#848e9a] dark:hover:text-white'
                    }`}
                  >
                    {pick(cat, 'label')}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Featured Lead Notice */}
            {featuredNews && (
              <div className="lg:col-span-5">
                <button
                  type="button"
                  onClick={() => setSelectedNews(featuredNews)}
                  className="group flex h-full w-full flex-col justify-between rounded-md bg-[#f6f7f8] p-7 text-start transition-colors hover:bg-[#eff1f4] dark:bg-[#171b21] dark:hover:bg-[#1c2129]"
                >
                  <div>
                    <div className="flex items-center gap-2 text-[12px] text-[#64707d] dark:text-[#848e9a]">
                      <span className="font-semibold text-[#1d4ed8] dark:text-[#60a5fa]">
                        {pick(featuredNews, 'category')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time className="font-mono tabular-nums">{featuredNews.date}</time>
                    </div>
                    <h3 className="font-display mt-4 text-[22px] font-bold leading-snug tracking-[-0.02em] text-[#0f1419] transition-colors group-hover:text-[#1d4ed8] dark:text-[#f1f3f5] dark:group-hover:text-[#60a5fa]">
                      {pick(featuredNews, 'title')}
                    </h3>
                    <p className="mt-3 text-[14px] leading-relaxed text-[#3e4852] dark:text-[#9ca5b0]">
                      {pick(featuredNews, 'summary')}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-[#e2e6eb] pt-4 text-[13px] dark:border-[#2a303a]">
                    {featuredNews.deadline ? (
                      <span className="font-medium text-rose-700 dark:text-rose-400">
                        {lang === 'ar' ? 'آخر أجل: ' : 'Échéance : '}
                        <span className="font-mono tabular-nums">{featuredNews.deadline}</span>
                      </span>
                    ) : (
                      <span className="text-[#64707d] dark:text-[#848e9a]">
                        {lang === 'ar' ? 'بلاغ مثبّت' : 'Communiqué à la une'}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0f1419] group-hover:text-[#1d4ed8] dark:text-[#f1f3f5] dark:group-hover:text-[#60a5fa]">
                      {lang === 'ar' ? 'قراءة' : 'Lire'}
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
                    </span>
                  </div>
                </button>
              </div>
            )}

            {/* Hairline-ruled Editorial News Feed */}
            <div className="divide-y divide-[#e2e6eb] border-t border-[#e2e6eb] lg:col-span-7 lg:border-t-0 dark:divide-[#232830] dark:border-[#232830]">
              {secondaryNews.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedNews(item)}
                  className="group flex w-full flex-col gap-2 py-5 text-start transition-colors hover:bg-[#fafbfc] sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-3 dark:hover:bg-[#171b21]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#64707d] dark:text-[#848e9a]">
                      <span className="font-medium text-[#0f1419] dark:text-[#e2e6eb]">
                        {pick(item, 'category')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time className="font-mono tabular-nums">{item.date}</time>
                      {item.deadline && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-rose-700 dark:text-rose-400">
                            {lang === 'ar' ? 'آخر أجل ' : 'Limite '}
                            <span className="font-mono tabular-nums">{item.deadline}</span>
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-[#0f1419] transition-colors group-hover:text-[#1d4ed8] dark:text-[#f1f3f5] dark:group-hover:text-[#60a5fa]">
                      {pick(item, 'title')}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#64707d] dark:text-[#848e9a]">
                      {pick(item, 'summary')}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="mt-1 hidden shrink-0 text-[#9aa5b1] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1d4ed8] sm:block dark:text-[#5c6573] dark:group-hover:text-[#60a5fa]"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Formations & 6 Départements — Clean Architectural Index */}
      <section
        id="formations"
        className="border-t border-[#e2e6eb] bg-[#f6f7f8] py-20 dark:border-[#232830] dark:bg-[#0c0e11]"
      >
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64707d] dark:text-[#848e9a]">
                {lang === 'ar' ? 'العرض البيداغوجي' : 'Offre de formation'}
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#0f1419] sm:text-[32px] dark:text-[#f1f3f5]">
                {lang === 'ar' ? 'الأقسام العلمية الستة' : 'Six départements scientifiques'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-5 border-b border-[#e2e6eb] text-[13px] dark:border-[#232830]">
              {DIPLOMA_TABS.map((tab) => {
                const active = diplomaTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDiplomaTab(tab.id)}
                    className={`relative whitespace-nowrap pb-2.5 font-medium transition-colors ${
                      active
                        ? 'text-[#0f1419] after:absolute after:bottom-0 after:start-0 after:h-[2px] after:w-full after:bg-[#1d4ed8] dark:text-white dark:after:bg-[#3b82f6]'
                        : 'text-[#64707d] hover:text-[#0f1419] dark:text-[#848e9a] dark:hover:text-white'
                    }`}
                  >
                    {pick(tab, 'label')}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-[#d5dbe2] border-y border-[#d5dbe2] dark:divide-[#232830] dark:border-[#232830]">
            {filteredDepartments.map((dept, idx) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className="group grid w-full grid-cols-1 items-center gap-3 px-2 py-5 text-start transition-colors hover:bg-[#ffffff] md:grid-cols-[72px_1.1fr_1.4fr_auto] md:gap-6 md:px-4 dark:hover:bg-[#13161b]"
              >
                <span className="font-mono text-[13px] font-medium text-[#7b8794] tabular-nums dark:text-[#687382]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#0f1419] transition-colors group-hover:text-[#1d4ed8] dark:text-[#f1f3f5] dark:group-hover:text-[#60a5fa]">
                    {pick(dept, 'name')}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-[#7b8794] dark:text-[#687382]">
                    {dept.code}
                  </p>
                </div>
                <p className="text-[13px] leading-relaxed text-[#52606d] dark:text-[#9ca5b0]">
                  {dept.levels.map((lvl) => LEVEL_LABELS[lvl]?.[lang] || lvl).join(' · ')}
                  <span className="mx-2 text-[#cbd2d9] dark:text-[#3b4452]" aria-hidden="true">|</span>
                  <span className="line-clamp-1">{pick(dept, 'programs')}</span>
                </p>
                <ArrowRight
                  size={16}
                  className="hidden shrink-0 text-[#9aa5b1] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#1d4ed8] md:block rtl:rotate-180 rtl:group-hover:-translate-x-1 dark:text-[#5c6573] dark:group-hover:text-[#60a5fa]"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Documents utiles — Structured Registrar Directory Table */}
      <section
        id="documents"
        className="border-t border-[#e2e6eb] bg-[#ffffff] py-20 dark:border-[#232830] dark:bg-[#101317]"
      >
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 pb-8 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64707d] dark:text-[#848e9a]">
                {lang === 'ar' ? 'الخدمات الإدارية' : 'Guichet de scolarité'}
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#0f1419] sm:text-[32px] dark:text-[#f1f3f5]">
                {lang === 'ar' ? 'وثائق واستمارات رسمية' : 'Documents & formulaires officiels'}
              </h2>
            </div>
            <Link
              to="/login"
              className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-[#1d4ed8] hover:text-[#1e40af] dark:text-[#60a5fa]"
            >
              {lang === 'ar' ? 'متابعة مطالبي' : 'Suivre mes demandes'}
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
            </Link>
          </div>

          <div className="overflow-x-auto border-y border-[#d5dbe2] dark:border-[#232830]">
            <table className="w-full min-w-[640px] border-collapse text-start">
              <thead>
                <tr className="border-b border-[#e2e6eb] text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64707d] dark:border-[#232830] dark:text-[#848e9a]">
                  <th className="py-3 pe-4 text-start font-medium">{lang === 'ar' ? 'الرمز' : 'Code'}</th>
                  <th className="py-3 pe-6 text-start font-medium">{lang === 'ar' ? 'الاستمارة' : 'Formulaire'}</th>
                  <th className="py-3 pe-4 text-start font-medium">{lang === 'ar' ? 'المدة' : 'Délai'}</th>
                  <th className="py-3 text-end font-medium">{lang === 'ar' ? 'إجراء' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e6eb] dark:divide-[#232830]">
                {FSB_USEFUL_DOCUMENTS.map((doc) => (
                  <tr
                    key={doc.id}
                    className="group transition-colors hover:bg-[#f6f7f8] dark:hover:bg-[#171b21]"
                  >
                    <td className="py-4 pe-4 font-mono text-[12px] font-medium text-[#64707d] dark:text-[#848e9a]">
                      {doc.code}
                    </td>
                    <td className="py-4 pe-6">
                      <p className="text-[14px] font-semibold text-[#0f1419] dark:text-[#f1f3f5]">
                        {pick(doc, 'title')}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#64707d] dark:text-[#848e9a]">
                        {pick(doc, 'description')}
                      </p>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-4 font-mono text-[12px] text-[#52606d] dark:text-[#9ca5b0]">
                      {doc.delay}
                    </td>
                    <td className="whitespace-nowrap py-4 text-end">
                      <button
                        type="button"
                        onClick={() => setSelectedDoc(doc)}
                        className="inline-flex items-center gap-1.5 rounded border border-[#d5dbe2] bg-[#ffffff] px-3 py-1.5 text-[12px] font-medium text-[#0f1419] transition-colors hover:border-[#1d4ed8] hover:text-[#1d4ed8] dark:border-[#2a303a] dark:bg-[#13161b] dark:text-[#e2e6eb] dark:hover:border-[#60a5fa] dark:hover:text-[#60a5fa]"
                      >
                        <FileText size={13} />
                        {lang === 'ar' ? 'فتح PDF' : 'Pré-remplir PDF'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Gouvernance — Clean 2×2 Architectural Hairline Grid */}
      <section
        id="gouvernance"
        className="border-t border-[#e2e6eb] bg-[#f6f7f8] py-20 dark:border-[#232830] dark:bg-[#0c0e11]"
      >
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="mb-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64707d] dark:text-[#848e9a]">
              {lang === 'ar' ? 'عن الكلية' : 'Institution'}
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#0f1419] sm:text-[32px] dark:text-[#f1f3f5]">
              {lang === 'ar' ? 'الحوكمة والتنظيم الإداري' : 'Gouvernance & Organisation'}
            </h2>
          </div>

          <div className="grid grid-cols-1 border-t border-[#d5dbe2] md:grid-cols-2 dark:border-[#232830]">
            {FSB_GOVERNANCE.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedGov(item)}
                className={`group flex flex-col items-start justify-between border-b border-[#d5dbe2] py-8 text-start transition-colors hover:bg-[#ffffff] md:px-8 dark:border-[#232830] dark:hover:bg-[#13161b] ${
                  idx % 2 === 0 ? 'md:border-e' : ''
                }`}
              >
                <div>
                  <span className="font-mono text-[12px] font-medium text-[#7b8794] tabular-nums dark:text-[#687382]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display mt-3 text-[19px] font-semibold tracking-[-0.015em] text-[#0f1419] transition-colors group-hover:text-[#1d4ed8] dark:text-[#f1f3f5] dark:group-hover:text-[#60a5fa]">
                    {pick(item, 'title')}
                  </h3>
                  <p className="mt-2 max-w-[46ch] text-[14px] leading-relaxed text-[#52606d] dark:text-[#9ca5b0]">
                    {pick(item, 'summary')}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1d4ed8] dark:text-[#60a5fa]">
                  {lang === 'ar' ? 'اطّلع' : 'Consulter'}
                  <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Liens utiles officiels */}
      <section
        id="liens"
        className="border-t border-[#e2e6eb] bg-[#ffffff] py-20 dark:border-[#232830] dark:bg-[#101317]"
      >
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="mb-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64707d] dark:text-[#848e9a]">
              {lang === 'ar' ? 'المنصات الوطنية' : 'Écosystème universitaire'}
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#0f1419] sm:text-[32px] dark:text-[#f1f3f5]">
              {lang === 'ar' ? 'روابط مفيدة رسمية' : 'Liens utiles officiels'}
            </h2>
          </div>

          <OfficialLinksList />

          <p className="mt-8 text-[13px] leading-relaxed text-[#64707d] dark:text-[#848e9a]">
            <span className="font-semibold text-[#0f1419] dark:text-[#e2e6eb]">{t('faculty')} — </span>
            {pick(FSB_IDENTITY, 'foundedNote')}
          </p>
        </div>
      </section>

      {/* Dignified Institutional Footer */}
      <footer className="border-t border-[#232830] bg-[#0f1419] text-[#c5cbd3]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 py-14 md:grid-cols-3 lg:px-10">
          <div className="space-y-3">
            <p className="font-display text-[16px] font-bold tracking-[-0.02em] text-white">
              {t('faculty')}
            </p>
            <p className="text-[12px] leading-relaxed text-[#848e9a]">
              {t('republic')} · {t('ministry')} · {t('university')}
            </p>
          </div>

          <div className="space-y-2.5 text-[12px]">
            <p className="font-semibold text-white">{t('contactTitle')}</p>
            <p className="flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 shrink-0 text-[#848e9a]" />
              <span>{pick(FSB_IDENTITY, 'address')}</span>
            </p>
            <p className="flex items-center gap-2 font-mono tabular-nums">
              <Phone size={13} className="shrink-0 text-[#848e9a]" />
              <span dir="ltr">{FSB_IDENTITY.phones.join(' / ')}</span>
            </p>
            <p className="flex items-center gap-2 font-mono tabular-nums">
              <Printer size={13} className="shrink-0 text-[#848e9a]" />
              <span dir="ltr">{FSB_IDENTITY.fax}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail size={13} className="shrink-0 text-[#848e9a]" />
              <a href={`mailto:${FSB_IDENTITY.email}`} className="hover:text-white">
                {FSB_IDENTITY.email}
              </a>
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5 text-[12px] md:items-end">
            <p className="font-semibold text-white">{t('navLinks')}</p>
            <a href="#actualites" className="text-[#9ca5b0] transition-colors hover:text-white">{t('navNews')}</a>
            <a href="#formations" className="text-[#9ca5b0] transition-colors hover:text-white">{t('navPrograms')}</a>
            <a href="#documents" className="text-[#9ca5b0] transition-colors hover:text-white">{t('navDocuments')}</a>
            <a
              href={FSB_IDENTITY.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-white hover:underline"
            >
              www.fsb.rnu.tn
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        <div className="border-t border-[#1e242c]">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-6 py-4 text-[11px] text-[#848e9a] lg:px-10">
            <span>© {new Date().getFullYear()} {t('faculty')} ({FSB_IDENTITY.shortName})</span>
            <Link to="/login" className="font-medium text-white hover:underline">
              {t('signIn')}
            </Link>
          </div>
        </div>
      </footer>

      {/* Announcement Detail Modal */}
      {selectedNews && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0f1419]/50 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedNews(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fsb-modal-in w-full max-w-lg rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-6 shadow-2xl dark:border-[#2a303a] dark:bg-[#13161b]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64707d] dark:text-[#848e9a]">
                <span className="font-semibold text-[#1d4ed8] dark:text-[#60a5fa]">
                  {pick(selectedNews, 'category')}
                </span>
                <span aria-hidden="true">·</span>
                <time className="font-mono tabular-nums">{selectedNews.date}</time>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                className="rounded p-1 text-[#7b8794] hover:bg-[#eff1f4] hover:text-[#0f1419] dark:hover:bg-[#1e232b] dark:hover:text-white"
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>
            <h3 className="font-display mt-3 text-lg font-bold leading-snug text-[#0f1419] dark:text-[#f1f3f5]">
              {pick(selectedNews, 'title')}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#3e4852] dark:text-[#c5cbd3]">
              {pick(selectedNews, 'summary')}
            </p>
            {selectedNews.deadline && (
              <div className="mt-4 flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
                <CalendarClock size={14} />
                <span>
                  {lang === 'ar' ? 'آخر أجل: ' : 'Date limite : '}
                  <span className="font-mono tabular-nums">{selectedNews.deadline}</span>
                </span>
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                className="rounded-md border border-[#d5dbe2] px-4 py-2 text-xs font-medium text-[#3e4852] hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#e2e6eb] dark:hover:bg-[#1e232b]"
              >
                {lang === 'ar' ? 'إغلاق' : 'Fermer'}
              </button>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af]"
              >
                {lang === 'ar' ? 'الدخول للفضاء الرقمي' : 'Accéder au portail'}
                <ArrowRight size={13} className="rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Department Detail Modal */}
      {selectedDept && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0f1419]/50 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedDept(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fsb-modal-in w-full max-w-lg rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-6 shadow-2xl dark:border-[#2a303a] dark:bg-[#13161b]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-semibold text-[#1d4ed8] dark:text-[#60a5fa]">
                  {selectedDept.code}
                </p>
                <h3 className="font-display mt-1 text-lg font-bold text-[#0f1419] dark:text-[#f1f3f5]">
                  {pick(selectedDept, 'name')}
                </h3>
                <p className="mt-0.5 text-xs text-[#64707d] dark:text-[#848e9a]">
                  {selectedDept.levels.map((lvl) => LEVEL_LABELS[lvl]?.[lang] || lvl).join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDept(null)}
                className="rounded p-1 text-[#7b8794] hover:bg-[#eff1f4] hover:text-[#0f1419] dark:hover:bg-[#1e232b] dark:hover:text-white"
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mt-5 border-t border-[#e2e6eb] pt-4 text-sm leading-relaxed text-[#3e4852] dark:border-[#232830] dark:text-[#c5cbd3]">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64707d] dark:text-[#848e9a]">
                {lang === 'ar' ? 'المسارات والشهادات' : 'Parcours & diplômes'}
              </p>
              <p>{pick(selectedDept, 'programs')}</p>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedDept(null)}
                className="rounded-md border border-[#d5dbe2] px-4 py-2 text-xs font-medium text-[#3e4852] hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#e2e6eb] dark:hover:bg-[#1e232b]"
              >
                {lang === 'ar' ? 'إغلاق' : 'Fermer'}
              </button>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af]"
              >
                {lang === 'ar' ? 'فضاء القسم' : 'Espace département'}
                <ArrowRight size={13} className="rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <OfficialDocsModal
        doc={selectedDoc}
        user={null}
        onClose={() => setSelectedDoc(null)}
        onSubmitRequest={null}
      />
      <GovernanceModal item={selectedGov} onClose={() => setSelectedGov(null)} />
    </div>
  );
};

export default LandingPage;

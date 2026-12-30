import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const LanguageContext = createContext(null);

const TRANSLATIONS = {
  fr: {
    republic: 'République Tunisienne',
    ministry: 'Ministère de l’Enseignement Supérieur et de la Recherche Scientifique',
    university: 'Université de Carthage',
    faculty: 'Faculté des Sciences de Bizerte',
    facultyShort: 'FSB',
    navNews: 'Actualités',
    navPrograms: 'Formations',
    navDocuments: 'Documents utiles',
    navGovernance: 'Gouvernance',
    navLinks: 'Liens utiles',
    signIn: 'Se connecter',
    openPortal: 'Accéder au portail',
    searchPlaceholder: 'Rechercher…',
    notifications: 'Notifications',
    studentSpace: 'Espace étudiant',
    quickActions: 'Actions rapides',
    latestNotices: 'Derniers avis officiels',
    upcomingSessions: 'Prochaines séances',
    myDocRequests: 'Mes demandes de documents',
    newRequest: 'Nouvelle demande',
    downloadPdf: 'Télécharger PDF',
    submitRequest: 'Soumettre en ligne',
    viewAll: 'Voir tout',
    timetable: 'Emploi du temps',
    all: 'Tous',
    statusSubmitted: 'Soumis',
    statusInProgress: 'En traitement',
    statusReady: 'Prêt à retirer',
    contactTitle: 'Contact & Accès',
    address: 'Campus Universitaire, Jarzouna 7021, Bizerte, Tunisie',
  },
  ar: {
    republic: 'الجمهورية التونسية',
    ministry: 'وزارة التعليم العالي والبحث العلمي',
    university: 'جامعة قرطاج',
    faculty: 'كلية العلوم ببنزرت',
    facultyShort: 'ك.ع.ب',
    navNews: 'المستجدات',
    navPrograms: 'التكوين',
    navDocuments: 'وثائق مفيدة',
    navGovernance: 'الحوكمة',
    navLinks: 'روابط مفيدة',
    signIn: 'تسجيل الدخول',
    openPortal: 'الدخول إلى البوابة',
    searchPlaceholder: 'بحث…',
    notifications: 'الإشعارات',
    studentSpace: 'فضاء الطالب',
    quickActions: 'إجراءات سريعة',
    latestNotices: 'آخر البلاغات الرسمية',
    upcomingSessions: 'الحصص القادمة',
    myDocRequests: 'مطالب الوثائق الخاصة بي',
    newRequest: 'مطلب جديد',
    downloadPdf: 'تحميل PDF',
    submitRequest: 'إرسال المطلب',
    viewAll: 'عرض الكل',
    timetable: 'جدول الأوقات',
    all: 'الكل',
    statusSubmitted: 'مُودَع',
    statusInProgress: 'بصدد المعالجة',
    statusReady: 'جاهز للسحب',
    contactTitle: 'الاتصال والعنوان',
    address: 'المركب الجامعي، جرزونة 7021، بنزرت، تونس',
  },
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('fsb-lang') === 'ar' ? 'ar' : 'fr';
    } catch {
      return 'fr';
    }
  });

  useEffect(() => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem('fsb-lang', lang);
    } catch {
      // ignore storage quota errors
    }
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'fr' ? 'ar' : 'fr'));
  }, []);

  const t = useCallback(
    (key) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.fr[key] ?? key,
    [lang],
  );

  const pick = useCallback(
    (obj, field) => {
      if (!obj) return '';
      if (lang === 'ar' && obj[`${field}Ar`]) return obj[`${field}Ar`];
      return obj[field] ?? '';
    },
    [lang],
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, isRTL: lang === 'ar', t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};

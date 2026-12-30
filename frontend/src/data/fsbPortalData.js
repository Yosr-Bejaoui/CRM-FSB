export const FSB_IDENTITY = {
  republic: 'République Tunisienne',
  republicAr: 'الجمهورية التونسية',
  ministry: 'Ministère de l’Enseignement Supérieur et de la Recherche Scientifique',
  ministryAr: 'وزارة التعليم العالي والبحث العلمي',
  university: 'Université de Carthage',
  universityAr: 'جامعة قرطاج',
  name: 'Faculté des Sciences de Bizerte',
  nameAr: 'كلية العلوم ببنزرت',
  shortName: 'FSB',
  website: 'https://www.fsb.rnu.tn/',
  address: 'Campus Universitaire, Jarzouna 7021, Bizerte, Tunisie',
  addressAr: 'المركب الجامعي، جرزونة 7021، بنزرت، تونس',
  phones: ['+216 72 590 175', '+216 72 591 906'],
  fax: '+216 72 590 566',
  email: 'fsb@fsb.rnu.tn',
  foundedNote:
    'Créée en 1990 (loi n°106 du 26 novembre 1990), la FSB succède à l’École Normale Supérieure créée en 1956 à Tunis et transférée à Bizerte en octobre 1980.',
  foundedNoteAr:
    'أُحدثت كلية العلوم ببنزرت سنة 1990 (القانون عدد 106 المؤرخ في 26 نوفمبر 1990)، خلفاً للمدرسة العليا للأساتذة التي تأسست سنة 1956 بتونس ونُقلت إلى بنزرت في أكتوبر 1980.',
};

export const FSB_STATS = [
  { value: '3 428', label: 'Étudiants', labelAr: 'طالب' },
  { value: '344', label: 'Enseignants', labelAr: 'أستاذ' },
  { value: '17', label: 'Licences', labelAr: 'إجازة' },
  { value: '15', label: 'Mastères', labelAr: 'ماجستير' },
  { value: '5', label: 'Doctorats', labelAr: 'دكتوراه' },
  { value: '6', label: 'Départements', labelAr: 'أقسام' },
];

export const FSB_DEPARTMENTS = [
  {
    id: 'math',
    code: 'MATH',
    name: 'Mathématiques',
    nameAr: 'الرياضيات',
    levels: ['prepa', 'licence', 'master', 'doctorat'],
    programs: 'Licence en Mathématiques, Mastère de Recherche en Mathématiques, Doctorat',
    programsAr: 'الإجازة في الرياضيات، ماجستير البحث في الرياضيات، الدكتوراه',
  },
  {
    id: 'phys',
    code: 'PHYS',
    name: 'Physique',
    nameAr: 'الفيزياء',
    levels: ['prepa', 'licence', 'master', 'doctorat'],
    programs: 'Licence Physique-Chimie, Licence EEA, Mastères Énergies & Matériaux',
    programsAr: 'إجازة فيزياء-كيمياء، إجازة إلكترونيك وآلية، ماجستير الطاقات والمواد',
  },
  {
    id: 'chim',
    code: 'CHIM',
    name: 'Chimie',
    nameAr: 'الكيمياء',
    levels: ['prepa', 'licence', 'master', 'doctorat'],
    programs: 'Licences Chimie Fine / Industrielle, Mastères APCAI, Pétrole & Gaz',
    programsAr: 'إجازة كيمياء دقيقة وصناعية، ماجستير مهني وبحثي في الكيمياء',
  },
  {
    id: 'info',
    code: 'INFO',
    name: 'Informatique',
    nameAr: 'الإعلامية',
    levels: ['licence', 'master', 'doctorat'],
    programs: 'Licences Informatique & Génie Logiciel, Mastères Ingénierie & Data',
    programsAr: 'الإجازة في الإعلامية وهندسة البرمجيات، ماجستير الهندسة والبيانات',
  },
  {
    id: 'sv',
    code: 'SV',
    name: 'Sciences de la Vie',
    nameAr: 'علوم الحياة',
    levels: ['licence', 'master', 'doctorat'],
    programs: 'Licences Biologie, Biotechnologie, Mastères Sciences du Vivant',
    programsAr: 'إجازة البيولوجيا والبيوتكنولوجيا، ماجستير علوم الحياة',
  },
  {
    id: 'st',
    code: 'ST',
    name: 'Sciences de la Terre',
    nameAr: 'علوم الأرض',
    levels: ['licence', 'master'],
    programs: 'Licences Géologie & Environnement, Mastères Ressources & Hydrologie',
    programsAr: 'إجازة الجيولوجيا والمحيط، ماجستير الموارد المائية والجيولوجية',
  },
];

export const DIPLOMA_TABS = [
  { id: 'all', label: 'Toutes les formations', labelAr: 'جميع المسارات' },
  { id: 'prepa', label: 'Cycles préparatoires', labelAr: 'المراحل التحضيرية' },
  { id: 'licence', label: 'Licences', labelAr: 'الإجازات' },
  { id: 'master', label: 'Mastères', labelAr: 'الماجستير' },
  { id: 'doctorat', label: 'Doctorats', labelAr: 'الدكتوراه' },
];

export const FSB_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    category: 'Examens',
    categoryAr: 'امتحانات',
    badgeVariant: 'warning',
    pinned: true,
    date: '2026-05-18',
    deadline: '2026-06-15',
    title: 'Inscriptions à la session de rattrapage',
    titleAr: 'التسجيل في دورة المراقبة',
    summary:
      'Les étudiants concernés sont invités à vérifier leurs unités non validées et confirmer leur inscription via le portail avant la date limite.',
    summaryAr:
      'يُدعى الطلبة المعنيون إلى التثبت من الوحدات غير المصادق عليها وتأكيد التسجيل عبر البوابة قبل الأجل المحدد.',
  },
  {
    id: 'ann-2',
    category: 'Avis',
    categoryAr: 'بلاغ',
    badgeVariant: 'brand',
    pinned: true,
    date: '2026-05-14',
    title: 'Calendrier de retrait des attestations et relevés de notes',
    titleAr: 'رزنامة سحب شهادات الحضور وبطاقات الأعداد',
    summary:
      'Le service de scolarité délivre les documents signés du lundi au vendredi (08h30 – 13h00) sur présentation de la carte d’étudiant.',
    summaryAr:
      'تُسلَّم الوثائق الممضاة بمصلحة الشؤون الطلابية من الإثنين إلى الجمعة (08:30 – 13:00) بالاستظهار ببطاقة الطالب.',
  },
  {
    id: 'ann-3',
    category: 'Licences',
    categoryAr: 'إجازات',
    badgeVariant: 'success',
    date: '2026-05-09',
    deadline: '2026-05-30',
    title: 'Dépôt des rapports de stage et PFE — Licences L3',
    titleAr: 'إيداع تقارير التربص ومشاريع ختم الدروس — السنة الثالثة إجازة',
    summary:
      'Les versions PDF validées par l’encadrant doivent être déposées dans l’espace documents avant la clôture des soutenances.',
    summaryAr:
      'يتعين إيداع النسخ الرقمية بصيغة PDF المصادق عليها من قبل المؤطر قبل غلق باب المناقشات.',
  },
  {
    id: 'ann-4',
    category: 'Mastères',
    categoryAr: 'ماجستير',
    badgeVariant: 'neutral',
    date: '2026-05-04',
    deadline: '2026-06-30',
    title: 'Appel à candidatures — Mastères de Recherche et Professionnels',
    titleAr: 'فتح باب الترشح — الماجستير البحثي والمهني',
    summary:
      'Le dépôt des dossiers de candidature pour la rentrée 2026–2027 s’effectue exclusivement en ligne via l’espace Candidats.',
    summaryAr:
      'يتم إيداع ملفات الترشح للسنة الجامعية 2026–2027 حصرياً عبر الإنترنت من خلال فضاء المترشحين.',
  },
  {
    id: 'ann-5',
    category: 'Événements',
    categoryAr: 'تظاهرات',
    badgeVariant: 'success',
    date: '2026-04-27',
    title: 'Journée Scientifique & Rencontres Entreprises — FSB',
    titleAr: 'اليوم العلمي ولقاء المؤسسات الاقتصادية — كلية العلوم ببنزرت',
    summary:
      'Présentations des laboratoires, offres de stages d’été et tables rondes réunissant enseignants, étudiants et partenaires industriels.',
    summaryAr:
      'عروض لمخابر البحث، عروض تربصات صيفية ومائدة مستديرة تجمع الأساتذة والطلبة والشركاء الصناعيين.',
  },
];

// Official forms directly matching http://www.fsb.rnu.tn/documents-utiles
export const FSB_USEFUL_DOCUMENTS = [
  {
    id: 'doc-presence',
    code: 'ATT-PRES',
    title: 'Attestation de présence',
    titleAr: 'شهادة حضور',
    description: 'Justificatif officiel d’inscription et de présence pour l’année universitaire en cours.',
    descriptionAr: 'وثيقة رسمية تثبت التسجيل والحضور خلال السنة الجامعية الجارية.',
    delay: '24–48 h',
  },
  {
    id: 'doc-retrait',
    code: 'RET-INS',
    title: 'Retrait d’inscription',
    titleAr: 'سحب ترسيم',
    description: 'Demande de retrait temporaire ou définitif d’inscription auprès de la scolarité.',
    descriptionAr: 'مطلب سحب تسجيل وقتي أو نهائي لدى مصلحة الشؤون الطلابية.',
    delay: '3–5 jours',
  },
  {
    id: 'doc-depart',
    code: 'ATT-DEP',
    title: 'Attestation de départ / quitus',
    titleAr: 'شهادة مغادرة',
    description: 'Document requis en cas de mutation, réorientation ou fin de cycle.',
    descriptionAr: 'وثيقة مطلوبة في حالات النقلة أو إعادة التوجيه أو التخرج.',
    delay: '3–5 jours',
  },
  {
    id: 'doc-exam',
    code: 'DEM-EXAM',
    title: 'Demande de passage d’examens',
    titleAr: 'مطلب اجتياز امتحانات',
    description: 'Formulaire de régularisation ou d’autorisation exceptionnelle de passage d’épreuves.',
    descriptionAr: 'استمارة ترخيص أو تسوية وضعية لاجتياز الامتحانات.',
    delay: '2–3 jours',
  },
  {
    id: 'doc-credits',
    code: 'DEM-CRED',
    title: 'Demande de relevé de crédits',
    titleAr: 'مطلب في الحصول على أرصدة',
    description: 'État récapitulatif des crédits ECTS acquis par semestre et unité d’enseignement.',
    descriptionAr: 'كشف مفصل للأرصدة المكتسبة حسب السداسي والوحدة التعليمية.',
    delay: '48 h',
  },
  {
    id: 'doc-rang',
    code: 'ATT-RANG',
    title: 'Attestation de classement',
    titleAr: 'مطلب في الحصول على شهادة في الترتيب',
    description: 'Certificat indiquant le rang de l’étudiant dans sa promotion (bourses, concours, mobilité).',
    descriptionAr: 'شهادة تحدد ترتيب الطالب ضمن دفعته (المنح، المناظرات، الحركية).',
    delay: '3–5 jours',
  },
  {
    id: 'doc-duplicata',
    code: 'DUP-DIP',
    title: 'Duplicata de diplôme / réussite / notes',
    titleAr: 'نظير من شهادة علمية - نجاح - بطاقة أعداد',
    description: 'Demande de copie certifiée conforme d’un diplôme, attestation de réussite ou relevé officiel.',
    descriptionAr: 'مطلب نظير مطابق للأصل من شهادة علمية أو شهادة نجاح أو بطاقة أعداد.',
    delay: '5–7 jours',
  },
];

// Official links directly matching http://www.fsb.rnu.tn/liens-utiles
export const FSB_USEFUL_LINKS = [
  {
    id: 'mesrs',
    title: 'MESRS',
    subtitle: 'Ministère de l’Enseignement Supérieur',
    subtitleAr: 'وزارة التعليم العالي والبحث العلمي',
    url: 'https://www.mes.tn/',
  },
  {
    id: 'ucar',
    title: 'Université de Carthage',
    subtitle: 'Université de tutelle',
    subtitleAr: 'الجامعة الراجعة إليها بالنظر',
    url: 'https://www.ucar.rnu.tn/',
  },
  {
    id: 'uvt',
    title: 'Université Virtuelle de Tunis',
    subtitle: 'Enseignement à distance & cours en ligne',
    subtitleAr: 'التعليم عن بُعد والدروس الرقمية',
    url: 'https://www.uvt.rnu.tn/',
  },
  {
    id: 'inscription',
    title: 'Inscription.tn',
    subtitle: 'Portail national d’inscription universitaire',
    subtitleAr: 'البوابة الوطنية للتسجيل الجامعي',
    url: 'https://www.inscription.tn/',
  },
  {
    id: 'cnudst',
    title: 'CNUDST',
    subtitle: 'Centre National Universitaire de Documentation',
    subtitleAr: 'المركز الوطني الجامعي للتوثيق العلمي والتقني',
    url: 'https://www.cnudst.rnrt.tn/',
  },
  {
    id: 'fsb-official',
    title: 'Site officiel FSB',
    subtitle: 'www.fsb.rnu.tn',
    subtitleAr: 'الموقع الرسمي لكلية العلوم ببنزرت',
    url: 'https://www.fsb.rnu.tn/',
  },
];

export const FSB_GOVERNANCE = [
  {
    id: 'dean',
    title: 'Mot du Doyen',
    titleAr: 'كلمة العميد',
    summary: 'Bienvenue sur le portail numérique modernisé de la Faculté des Sciences de Bizerte.',
    summaryAr: 'مرحباً بكم في البوابة الرقمية المحدّثة لكلية العلوم ببنزرت.',
    paragraphs: [
      'La Faculté des Sciences de Bizerte met à disposition de ses étudiants, enseignants et personnels administratifs une plateforme unifiée pour faciliter les démarches académiques au quotidien.',
      'Rattachée à l’Université de Carthage, notre faculté poursuit son engagement en faveur de la qualité de l’enseignement scientifique, de la recherche appliquée et de l’ouverture sur l’environnement socio-économique.',
    ],
    paragraphsAr: [
      'تضع كلية العلوم ببنزرت على ذمة طلبتها وأساتذتها وإطاراتها الإدارية منصة موحدة لتسهيل الإجراءات الأكاديمية اليومية.',
      'تواصل كليتنا، الراجعة بالنظر إلى جامعة قرطاج، التزامها بجودة التعليم العلمي والبحث التطبيقي والانفتاح على المحيط الاجتماعي والاقتصادي.',
    ],
  },
  {
    id: 'council',
    title: 'Conseil Scientifique',
    titleAr: 'المجلس العلمي',
    summary: 'Instance consultative et délibérative pour les orientations pédagogiques et de recherche.',
    summaryAr: 'هيئة استشارية وتداولية للتوجهات البيداغوجية والعلمية.',
    paragraphs: [
      'Le Conseil Scientifique réunit le Doyen, le Vice-Doyen, les directeurs de départements, les représentants élus des enseignants, des étudiants et du personnel administratif.',
      'Il examine les programmes de formation, la création de parcours, les jurys de délibération et la politique scientifique des laboratoires.',
    ],
    paragraphsAr: [
      'يضم المجلس العلمي العميد ونائب العميد ورؤساء الأقسام وممثلي الأساتذة والطلبة والإداريين المنتخبين.',
      'ينظر المجلس في برامج التكوين وإحداث المسارات ولجان المداولات والسياسة العلمية لمخابر البحث.',
    ],
  },
  {
    id: 'org',
    title: 'Organigramme',
    titleAr: 'الهيكل التنظيمي',
    summary: 'Organisation administrative, scolarité et coordination des 6 départements.',
    summaryAr: 'التنظيم الإداري ومصلحة الشؤون الطلابية وتنسيق الأقسام الستة.',
    paragraphs: [
      'Direction : Décanat, Vice-Décanat aux études et aux stages, Secrétariat Général.',
      'Services étudiants : Scolarité (inscriptions, diplômes, attestations), Examens & Planning, Stages & Partenariats.',
      'Départements : Mathématiques, Physique, Chimie, Informatique, Sciences de la Vie et Sciences de la Terre.',
    ],
    paragraphsAr: [
      'الإدارة: العمادة، نيابة العمادة للدراسات والتربصات، الكتابة العامة.',
      'الخدمات الطلابية: الشؤون الطلابية، الامتحانات وجداول الأوقات، التربصات والشراكات.',
      'الأقسام: الرياضيات، الفيزياء، الكيمياء، الإعلامية، علوم الحياة وعلوم الأرض.',
    ],
  },
  {
    id: 'rules',
    title: 'Règlement Intérieur',
    titleAr: 'النظام الداخلي',
    summary: 'Règles de vie universitaire, d’assiduité, d’examens et de respect des locaux.',
    summaryAr: 'قواعد الحياة الجامعية والمواظبة والامتحانات واحترام الفضاءات.',
    paragraphs: [
      'La présence aux travaux dirigés (TD) et travaux pratiques (TP) est obligatoire. Toute absence doit être justifiée auprès du service de scolarité dans un délai de 48 heures ouvrables.',
      'Les étudiants sont tenus de présenter leur carte universitaire lors des contrôles et examens, et de respecter la charte d’utilisation des salles informatiques et laboratoires.',
    ],
    paragraphsAr: [
      'الحضور في الأشغال المسيرة والتطبيقية إجباري، ويجب تبرير كل غياب لدى مصلحة الشؤون الطلابية في أجل 48 ساعة عمل.',
      'يلتزم الطلبة بالاستظهار ببطاقة الطالب عند إجراء الفروض والامتحانات وباحترام ميثاق استعمال قاعات الإعلامية والمخابر.',
    ],
  },
];

// Lightweight localStorage store for self-service document requests
const REQUESTS_KEY = 'fsb-useful-doc-requests';

export function loadDocRequests() {
  try {
    const raw = localStorage.getItem(REQUESTS_KEY);
    if (!raw) {
      return [
        {
          id: 'req-seed-1',
          docId: 'doc-presence',
          code: 'ATT-PRES',
          title: 'Attestation de présence',
          titleAr: 'شهادة حضور',
          studentName: 'Amira Trabelsi',
          cin: '12345678',
          group: 'GL-31',
          note: 'Pour dossier de transport universitaire',
          status: 'ready', // 'submitted' | 'in_progress' | 'ready'
          createdAt: '2026-05-12',
        },
        {
          id: 'req-seed-2',
          docId: 'doc-credits',
          code: 'DEM-CRED',
          title: 'Demande de relevé de crédits',
          titleAr: 'مطلب في الحصول على أرصدة',
          studentName: 'Amira Trabelsi',
          cin: '12345678',
          group: 'GL-31',
          note: 'Candidature mobilité semestre prochain',
          status: 'in_progress',
          createdAt: '2026-05-16',
        },
      ];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDocRequests(list) {
  try {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

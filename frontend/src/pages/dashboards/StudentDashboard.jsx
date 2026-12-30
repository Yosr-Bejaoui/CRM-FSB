import { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Calendar,
  CalendarClock,
  CalendarOff,
  Check,
  Clock,
  FileText,
  GraduationCap,
  MapPin,
  Plus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../contexts/LanguageContext';
import SparkStatCard from '../../components/ui/SparkStatCard';
import Badge from '../../components/ui/Badge';
import OfficialDocsModal from '../../components/OfficialDocsModal';
import OfficialLinksList from '../../components/OfficialLinksList';
import {
  FSB_ANNOUNCEMENTS,
  FSB_USEFUL_DOCUMENTS,
  loadDocRequests,
  saveDocRequests,
} from '../../data/fsbPortalData';

const STATUS_META = {
  submitted: { variant: 'neutral', key: 'statusSubmitted', step: 0 },
  in_progress: { variant: 'warning', key: 'statusInProgress', step: 1 },
  ready: { variant: 'success', key: 'statusReady', step: 2 },
};

const UPCOMING_SESSIONS = [
  { course: 'Base de données avancées', type: 'Cours', day: 'Lundi', dayAr: 'الإثنين', time: '08:30 – 10:00', room: 'Amphi A', prof: 'Dr. H. Mansouri' },
  { course: 'Java & POO', type: 'TD', day: 'Mardi', dayAr: 'الثلاثاء', time: '10:00 – 11:30', room: 'Salle B12', prof: 'Dr. K. Ben Ali' },
  { course: 'Réseaux & Protocoles', type: 'TP', day: 'Mercredi', dayAr: 'الأربعاء', time: '14:00 – 16:00', room: 'Labo Info 1', prof: 'Dr. K. Ben Ali' },
  { course: 'Développement Web', type: 'TP', day: 'Jeudi', dayAr: 'الخميس', time: '10:15 – 12:15', room: 'Labo Info 2', prof: 'Mme S. Gharbi' },
];

const MODULE_GRADES = [
  { name: 'Base de données', code: 'BDD-301', ects: 6, ds: 15.5, exam: 16.0, avg: 15.8, status: 'valid' },
  { name: 'Java & Architecture', code: 'POO-302', ects: 5, ds: 14.0, exam: 14.5, avg: 14.3, status: 'valid' },
  { name: 'Algorithmique avancée', code: 'ALG-303', ects: 6, ds: 13.5, exam: 15.0, avg: 14.5, status: 'valid' },
  { name: 'Développement Web', code: 'WEB-304', ects: 5, ds: 16.5, exam: null, avg: 16.5, status: 'progress' },
  { name: 'Réseaux & Sécurité', code: 'RES-305', ects: 4, ds: 12.0, exam: 13.0, avg: 12.7, status: 'valid' },
  { name: 'Systèmes d’exploitation', code: 'SYS-306', ects: 4, ds: 8.5, exam: 9.0, avg: 8.8, status: 'retake' },
];

const UPCOMING_DEADLINES = [
  { date: '30 Mai', title: 'Dépôt rapport de stage / PFE', titleAr: 'إيداع تقرير التربص / مشروع ختم الدروس', tag: 'PFE', tone: 'warning' },
  { date: '08 Juin', title: 'Examen final — Développement Web', titleAr: 'امتحان نهائي — تطوير الويب', tag: 'Exam', tone: 'brand' },
  { date: '15 Juin', title: 'Clôture inscription rattrapage', titleAr: 'غلق التسجيل في دورة المراقبة', tag: 'Rattrap.', tone: 'danger' },
];

const CARD = 'rounded-lg border border-[#e2e6eb] bg-[#ffffff] dark:border-[#232830] dark:bg-[#13161b]';

const RequestStepper = ({ status, t }) => {
  const current = STATUS_META[status]?.step ?? 0;
  const steps = [t('statusSubmitted'), t('statusInProgress'), t('statusReady')];

  return (
    <div className="mt-3 flex items-center gap-2">
      {steps.map((label, idx) => {
        const done = idx < current;
        const active = idx === current;
        return (
          <div key={label} className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                done
                  ? 'bg-emerald-600 text-white'
                  : active
                    ? 'bg-[#1d4ed8] text-white dark:bg-[#3b82f6]'
                    : 'bg-[#e2e6eb] text-[#64707d] dark:bg-[#1e232b] dark:text-[#848e9a]'
              }`}
            >
              {done ? <Check size={10} strokeWidth={3} /> : idx + 1}
            </span>
            <span
              className={`truncate text-[11px] font-medium ${
                active
                  ? 'text-[#1d4ed8] dark:text-[#60a5fa]'
                  : done
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-[#848e9a] dark:text-[#6e7681]'
              }`}
            >
              {label}
            </span>
            {idx < steps.length - 1 && (
              <span
                className={`h-0.5 flex-1 rounded-full ${
                  done ? 'bg-emerald-600' : 'bg-[#e2e6eb] dark:bg-[#232830]'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const { lang, t, pick } = useLanguage();
  const [docRequests, setDocRequests] = useState(() => loadDocRequests());
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [showPicker, setShowPicker] = useState(false);

  const displayName = user?.prenom || (lang === 'ar' ? 'طالب' : 'Étudiant');
  const niveau = user?.niveau || 'L3';
  const specialite = user?.specialite || 'GL';
  const groupe = user?.groupe || 'GL-31';

  const activeRequestsCount = docRequests.filter((r) => r.status !== 'ready').length;
  const readyCount = docRequests.length - activeRequestsCount;
  const validatedCredits = MODULE_GRADES.filter((m) => m.status === 'valid').reduce((s, m) => s + m.ects, 0);
  const totalCredits = MODULE_GRADES.reduce((s, m) => s + m.ects, 0);
  const retakeCount = MODULE_GRADES.filter((m) => m.status === 'retake').length;
  const nextSession = UPCOMING_SESSIONS[0];

  const handleAddRequest = (req) => {
    setDocRequests((prev) => {
      const next = [req, ...prev];
      saveDocRequests(next);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {/* Compact Header & Next Class Bar */}
      <div className={`${CARD} flex flex-col justify-between gap-4 px-5 py-4 lg:flex-row lg:items-center`}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[17px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              {lang === 'ar' ? `مرحباً، ${displayName}` : `Bonjour, ${displayName}`}
            </h1>
            <Badge variant="brand">
              {niveau} {specialite} · {groupe}
            </Badge>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-[#9ca3af]">
            <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-[#d1d5db]">
              <Clock size={12} className="text-[#1d4ed8] dark:text-[#60a5fa]" />
              {lang === 'ar' ? 'الحصة القادمة:' : 'Prochaine séance :'} {nextSession.course}
            </span>
            <span className="font-mono">
              {lang === 'ar' ? nextSession.dayAr : nextSession.day} · {nextSession.time}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} />
              {nextSession.room}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/app/absences"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#d5dbe2] px-3 py-2 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b]"
          >
            <CalendarOff size={13} />
            {lang === 'ar' ? 'غياباتي' : 'Mes absences'}
          </Link>
          <Link
            to="/app/planning"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#d5dbe2] px-3 py-2 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b]"
          >
            <Calendar size={13} />
            {t('timetable')}
          </Link>
          <button
            type="button"
            onClick={() => setShowPicker((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
          >
            <Plus size={14} />
            {t('newRequest')}
          </button>
        </div>
      </div>

      {/* Quick official form picker drawer */}
      {showPicker && (
        <div className={`${CARD} border-[#1d4ed8]/40 p-5 dark:border-[#3b82f6]/40`}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f3f4f6]">
                {lang === 'ar' ? 'اختر وثيقة رسمية (كلية العلوم ببنزرت)' : 'Choisir un formulaire officiel FSB'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                {lang === 'ar'
                  ? 'تُملأ بياناتك تلقائياً للتحميل أو الإرسال إلى مصلحة الشؤون الطلابية.'
                  : 'Vos coordonnées sont pré-remplies pour téléchargement PDF ou dépôt en ligne.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPicker(false)}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-[#64707d] hover:bg-[#f6f7f8] dark:text-[#848e9a] dark:hover:bg-[#1e232b]"
            >
              {lang === 'ar' ? 'إغلاق' : 'Fermer'}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {FSB_USEFUL_DOCUMENTS.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => {
                  setSelectedDoc(doc);
                  setShowPicker(false);
                }}
                className="flex flex-col items-start rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3 text-start transition-colors hover:border-[#1d4ed8] dark:border-[#232830] dark:bg-[#171b21] dark:hover:border-[#3b82f6]"
              >
                <span className="rounded bg-[#eff4ff] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#1d4ed8] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa]">
                  {doc.code}
                </span>
                <span className="mt-2 text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">
                  {pick(doc, 'title')}
                </span>
                <span className="mt-0.5 text-[11px] text-slate-500 dark:text-[#9ca3af]">
                  {doc.delay}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4 Essential Student KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SparkStatCard
          title={lang === 'ar' ? 'المعدل العام' : 'Moyenne générale'}
          value="14.2"
          subtitle={lang === 'ar' ? 'من 20 · حسن' : '/ 20 · Mention Bien'}
          delta="+0.6"
          icon={GraduationCap}
          accent="blue"
          to="/app/notes"
        />
        <SparkStatCard
          title={lang === 'ar' ? 'الأرصدة المكتسبة' : 'Crédits ECTS validés'}
          value={`${validatedCredits} / ${totalCredits}`}
          subtitle={retakeCount > 0 ? `${retakeCount} module à rattraper` : 'Tous validés'}
          delta={`${Math.round((validatedCredits / totalCredits) * 100)}%`}
          icon={FileText}
          accent="green"
          to="/app/notes"
        />
        <SparkStatCard
          title={lang === 'ar' ? 'الغيابات المسجلة' : 'Absences (seuil 6)'}
          value="3 / 6"
          subtitle={lang === 'ar' ? '3 حصص متبقية قبل الإقصاء' : '3 restantes avant alerte'}
          delta="50%"
          deltaTone="negative"
          icon={CalendarOff}
          accent="red"
          to="/app/absences"
        />
        <SparkStatCard
          title={lang === 'ar' ? 'مطالب الوثائق' : 'Demandes de documents'}
          value={String(activeRequestsCount)}
          subtitle={
            lang === 'ar'
              ? `${readyCount} جاهز للسحب`
              : `${readyCount} prêt(s) au retrait`
          }
          delta={`${docRequests.length} total`}
          deltaTone="muted"
          icon={CalendarClock}
          accent="amber"
          onClick={() => setShowPicker(true)}
        />
      </div>

      {/* Main Informative Workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {/* Grades & ECTS Table */}
          <div className={`${CARD} overflow-hidden`}>
            <div className="flex items-center justify-between border-b border-[#e2e6eb] px-5 py-3.5 dark:border-[#232830]">
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                  {lang === 'ar' ? 'كشف المواد والأعداد' : 'Modules & résultats du semestre'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                  {lang === 'ar' ? 'تفاصيل الفروض والأرصدة حسب الوحدة' : 'Notes DS, Examen, moyenne et statut ECTS'}
                </p>
              </div>
              <Link to="/app/notes" className="text-xs font-semibold text-[#1d4ed8] hover:underline dark:text-[#60a5fa]">
                {t('viewAll')}
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#e2e6eb] bg-[#f6f7f8] text-[11px] font-semibold uppercase tracking-wide text-[#64707d] dark:border-[#232830] dark:bg-[#101317] dark:text-[#848e9a]">
                    <th className="px-5 py-2.5 text-start">{lang === 'ar' ? 'المادة' : 'Module'}</th>
                    <th className="px-4 py-2.5 text-center">ECTS</th>
                    <th className="px-4 py-2.5 text-end">DS</th>
                    <th className="px-4 py-2.5 text-end">Exam</th>
                    <th className="px-4 py-2.5 text-end">{lang === 'ar' ? 'المعدل' : 'Moy.'}</th>
                    <th className="px-5 py-2.5 text-end">{lang === 'ar' ? 'الحالة' : 'Statut'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e6eb] dark:divide-[#232830]">
                  {MODULE_GRADES.map((m) => (
                    <tr key={m.code} className="transition-colors hover:bg-[#f6f7f8] dark:hover:bg-[#171b21]">
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900 dark:text-[#f3f4f6]">{m.name}</p>
                        <p className="font-mono text-[10px] text-slate-400 dark:text-[#6e7681]">{m.code}</p>
                      </td>
                      <td className="tabular-nums px-4 py-3 text-center text-xs text-slate-500 dark:text-[#9ca3af]">
                        {m.ects}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-end text-xs text-slate-700 dark:text-[#d1d5db]">
                        {m.ds.toFixed(1)}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-end text-xs text-slate-700 dark:text-[#d1d5db]">
                        {m.exam !== null ? m.exam.toFixed(1) : '—'}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-end text-xs font-bold">
                        <span
                          className={
                            m.avg >= 10
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }
                        >
                          {m.avg.toFixed(1)}/20
                        </span>
                      </td>
                      <td className="px-5 py-3 text-end">
                        <Badge
                          dot
                          variant={
                            m.status === 'valid'
                              ? 'success'
                              : m.status === 'retake'
                                ? 'danger'
                                : 'warning'
                          }
                        >
                          {m.status === 'valid'
                            ? lang === 'ar' ? 'مكتسبة' : 'Validé'
                            : m.status === 'retake'
                              ? lang === 'ar' ? 'استدراك' : 'Rattrapage'
                              : lang === 'ar' ? 'قيد الدراسة' : 'En cours'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Document Requests Tracker */}
          <div className={`${CARD} p-5`}>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                  {t('myDocRequests')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                  {lang === 'ar'
                    ? 'متابعة حالة مطالبك لدى مصلحة الشؤون الطلابية'
                    : 'Suivi auprès du service de scolarité (retrait 08h30–13h00)'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="inline-flex items-center gap-1 rounded-md bg-[#eff4ff] px-3 py-1.5 text-xs font-semibold text-[#1d4ed8] hover:bg-[#dbeafe] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa] dark:hover:bg-[#1d4ed8]/25"
              >
                <Plus size={13} />
                {t('newRequest')}
              </button>
            </div>
            <div className="space-y-3">
              {docRequests.slice(0, 4).map((req) => {
                const meta = STATUS_META[req.status] || STATUS_META.submitted;
                const matchDoc = FSB_USEFUL_DOCUMENTS.find((d) => d.id === req.docId);
                return (
                  <div
                    key={req.id}
                    className="rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-4 dark:border-[#232830] dark:bg-[#171b21]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#f3f4f6]">
                          {pick(req, 'title')}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-[#8b949e]">
                          {req.code} · {req.createdAt}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge variant={meta.variant} dot>
                          {t(meta.key)}
                        </Badge>
                        {matchDoc && (
                          <button
                            type="button"
                            onClick={() => setSelectedDoc(matchDoc)}
                            className="rounded-md border border-[#d5dbe2] bg-[#ffffff] p-1.5 text-[#64707d] transition-colors hover:border-[#1d4ed8] hover:text-[#1d4ed8] dark:border-[#2a303a] dark:bg-[#13161b] dark:text-[#c5cbd3] dark:hover:border-[#3b82f6] dark:hover:text-[#60a5fa]"
                            title={t('downloadPdf')}
                            aria-label={t('downloadPdf')}
                          >
                            <FileText size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                    <RequestStepper status={req.status} t={t} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upcoming Sessions */}
          <div className={`${CARD} p-5`}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                {t('upcomingSessions')}
              </h2>
              <Link
                to="/app/planning"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d4ed8] hover:underline dark:text-[#60a5fa]"
              >
                {t('timetable')}
                <ArrowRight size={13} className="rtl:rotate-180" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {UPCOMING_SESSIONS.map((s) => (
                <div
                  key={`${s.day}-${s.course}`}
                  className="flex items-start justify-between gap-3 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3.5 dark:border-[#232830] dark:bg-[#171b21]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#f3f4f6]">
                      {s.course}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-[#9ca3af]">
                      {lang === 'ar' ? s.dayAr : s.day} · {s.time}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400 dark:text-[#8b949e]">
                      {s.room} · {s.prof}
                    </p>
                  </div>
                  <Badge variant={s.type === 'TP' ? 'warning' : s.type === 'TD' ? 'success' : 'brand'}>
                    {s.type}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right rail: Deadlines, Official Notices, Links & Assistant */}
        <div className="space-y-4 lg:col-span-4">
          <div className={`${CARD} p-5`}>
            <h2 className="mb-3 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              {lang === 'ar' ? 'المواعيد والامتحانات القادمة' : 'Échéances & examens'}
            </h2>
            <div className="space-y-2.5">
              {UPCOMING_DEADLINES.map((d) => (
                <div
                  key={d.title}
                  className="flex items-center gap-3 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3 dark:border-[#232830] dark:bg-[#171b21]"
                >
                  <div className="flex w-14 shrink-0 flex-col items-center rounded border border-[#e2e6eb] bg-[#ffffff] py-1.5 text-center dark:border-[#2a303a] dark:bg-[#13161b]">
                    <span className="font-mono text-[11px] font-semibold text-[#0f1419] dark:text-[#f1f3f5]">{d.date}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">
                      {lang === 'ar' ? d.titleAr : d.title}
                    </p>
                    <div className="mt-1">
                      <Badge variant={d.tone}>{d.tag}</Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${CARD} p-5`}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                {t('latestNotices')}
              </h2>
              <Link to="/app/alerts" className="text-xs font-semibold text-[#1d4ed8] hover:underline dark:text-[#60a5fa]">
                {t('viewAll')}
              </Link>
            </div>
            <div className="divide-y divide-[#e2e6eb] dark:divide-[#232830]">
              {FSB_ANNOUNCEMENTS.slice(0, 4).map((notice) => (
                <div key={notice.id} className="py-3 first:pt-1 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={notice.badgeVariant} dot>
                      {pick(notice, 'category')}
                    </Badge>
                    <span className="font-mono text-[10px] text-slate-400 dark:text-[#6e7681]">
                      {notice.date}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold leading-snug text-slate-800 dark:text-[#e5e7eb]">
                    {pick(notice, 'title')}
                  </p>
                  {notice.deadline && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      {lang === 'ar' ? 'آخر أجل: ' : 'Échéance : '}
                      <span className="font-mono">{notice.deadline}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className={`${CARD} p-5`}>
            <h2 className="mb-2 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              {t('navLinks')}
            </h2>
            <OfficialLinksList compact />
          </div>

          <Link
            to="/app/assistant"
            className={`${CARD} flex items-center justify-between gap-3 p-4 transition-colors hover:border-[#1d4ed8] dark:hover:border-[#3b82f6]`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#eff4ff] text-[#1d4ed8] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa]">
                <Bot size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-[#f3f4f6]">
                  {lang === 'ar' ? 'المساعد الإداري' : 'Assistant administratif'}
                </p>
                <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                  {lang === 'ar' ? 'إجابات سريعة حول الإجراءات' : 'Questions sur vos démarches FSB'}
                </p>
              </div>
            </div>
            <ArrowRight size={16} className="shrink-0 text-[#1d4ed8] dark:text-[#60a5fa] rtl:rotate-180" />
          </Link>
        </div>
      </div>

      <OfficialDocsModal
        doc={selectedDoc}
        user={user}
        onClose={() => setSelectedDoc(null)}
        onSubmitRequest={handleAddRequest}
      />
    </div>
  );
};

export default StudentDashboard;

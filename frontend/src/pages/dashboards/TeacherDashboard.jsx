import {
  ArrowRight,
  Calendar,
  CalendarOff,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../contexts/LanguageContext';
import SparkStatCard from '../../components/ui/SparkStatCard';
import Badge from '../../components/ui/Badge';

const WEEKLY_SCHEDULE = [
  {
    day: 'Lun',
    dayFull: 'Lundi',
    dayAr: 'الإثنين',
    sessions: [
      { time: '08:30–10:00', module: 'Base de données', type: 'Cours', room: 'Amphi A', group: 'GL-31' },
      { time: '10:15–12:15', module: 'Java avancé', type: 'TD', room: 'Salle B12', group: 'GL-32' },
      { time: '14:00–16:00', module: 'Réseaux', type: 'TP', room: 'Labo Info', group: 'GL-33' },
    ],
  },
  {
    day: 'Mar',
    dayFull: 'Mardi',
    dayAr: 'الثلاثاء',
    sessions: [
      { time: '08:30–10:00', module: 'Web Development', type: 'Cours', room: 'Amphi B', group: 'GL-31' },
      { time: '14:00–16:00', module: 'Base de données', type: 'TP', room: 'Labo Info', group: 'GL-32' },
    ],
  },
  {
    day: 'Mer',
    dayFull: 'Mercredi',
    dayAr: 'الأربعاء',
    sessions: [
      { time: '10:15–12:15', module: 'Java avancé', type: 'TD', room: 'Salle B12', group: 'GL-31' },
      { time: '14:00–16:00', module: 'Réseaux', type: 'Cours', room: 'Amphi A', group: 'GL-33' },
    ],
  },
  {
    day: 'Jeu',
    dayFull: 'Jeudi',
    dayAr: 'الخميس',
    sessions: [
      { time: '08:30–10:00', module: 'Base de données', type: 'Cours', room: 'Amphi A', group: 'GL-32' },
      { time: '10:15–12:15', module: 'Web Development', type: 'TP', room: 'Labo Info', group: 'GL-31' },
    ],
  },
  {
    day: 'Ven',
    dayFull: 'Vendredi',
    dayAr: 'الجمعة',
    sessions: [
      { time: '14:00–16:00', module: 'Java avancé', type: 'Cours', room: 'Amphi B', group: 'GL-33' },
    ],
  },
];

const GROUPS_OVERVIEW = [
  { group: 'GL-31', module: 'Base de données & Web', students: 31, attendance: 92, avg: 14.1, atRisk: 1 },
  { group: 'GL-32', module: 'Java avancé & BDD', students: 29, attendance: 86, avg: 12.6, atRisk: 3 },
  { group: 'GL-33', module: 'Réseaux & Java', students: 28, attendance: 83, avg: 11.9, atRisk: 4 },
];

const PENDING_TASKS = [
  {
    title: 'Justificatifs d’absence — GL-32',
    meta: '3 certificats médicaux reçus',
    badge: 'Urgent',
    variant: 'danger',
    to: '/app/absences',
  },
  {
    title: 'Saisie des notes DS — Réseaux (GL-33)',
    meta: '24 / 28 étudiants saisis · échéance 22 mai',
    badge: '86%',
    variant: 'warning',
    to: '/app/notes',
  },
  {
    title: 'Validation rapport PFE — Y. Khelifi',
    meta: 'Version finale PDF prête pour signature',
    badge: 'PFE',
    variant: 'brand',
    to: '/app/documents',
  },
  {
    title: 'Saisie des notes TP — Web Dev (GL-31)',
    meta: '31 / 31 complètes — prêt à publier',
    badge: 'Prêt',
    variant: 'success',
    to: '/app/notes',
  },
];

const UPCOMING_JURIES = [
  { date: '02 Juin', title: 'Soutenance PFE — Refonte CRM', room: 'Salle Conf. B', group: 'GL-31' },
  { date: '05 Juin', title: 'Surveillance examen — Algorithmes', room: 'Amphi A', group: 'L2 Info' },
  { date: '11 Juin', title: 'Conseil pédagogique du département', room: 'Salle Réunion Dép.', group: 'Info' },
];

const SESSION_BADGE = { Cours: 'brand', TD: 'success', TP: 'warning' };
const SESSION_STRIPE = {
  Cours: 'border-s-[#1d4ed8] dark:border-s-[#3b82f6]',
  TD: 'border-s-emerald-700 dark:border-s-emerald-500',
  TP: 'border-s-slate-400 dark:border-s-slate-500',
};

const CARD = 'rounded-lg border border-[#e2e6eb] bg-[#ffffff] dark:border-[#232830] dark:bg-[#13161b]';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const { lang } = useLanguage();

  const totalSessions = WEEKLY_SCHEDULE.reduce((acc, d) => acc + d.sessions.length, 0);
  const totalStudents = GROUPS_OVERVIEW.reduce((acc, g) => acc + g.students, 0);
  const nextSession = WEEKLY_SCHEDULE[0].sessions[0];

  return (
    <div className="space-y-4">
      {/* Actionable Header Strip */}
      <div className={`${CARD} flex flex-col justify-between gap-4 px-5 py-4 lg:flex-row lg:items-center`}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[17px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              {lang === 'ar' ? `مرحباً، د. ${user?.nom || 'أستاذ'}` : `Bonjour, Dr. ${user?.nom || 'Enseignant'}`}
            </h1>
            <Badge variant="neutral">
              {user?.grade || 'Enseignant'} · {user?.departement || 'Informatique'}
            </Badge>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-[#9ca3af]">
            <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-[#d1d5db]">
              <Clock size={12} className="text-[#1d4ed8] dark:text-[#60a5fa]" />
              {lang === 'ar' ? 'الحصة القادمة:' : 'Prochain cours :'} {nextSession.module}
            </span>
            <span className="font-mono">{nextSession.time}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} />
              {nextSession.room} · {nextSession.group}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/app/absences"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
          >
            <CalendarOff size={14} />
            {lang === 'ar' ? 'تسجيل الحضور' : 'Faire l’appel'}
          </Link>
          <Link
            to="/app/notes"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#d5dbe2] px-3 py-2 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b]"
          >
            <GraduationCap size={14} />
            {lang === 'ar' ? 'إدخال الأعداد' : 'Saisir les notes'}
          </Link>
        </div>
      </div>

      {/* 4 Teaching KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SparkStatCard
          title={lang === 'ar' ? 'الأفواج المسندة' : 'Groupes suivis'}
          value={String(GROUPS_OVERVIEW.length)}
          subtitle={`${totalStudents} étudiants au total`}
          delta="GL-31..33"
          deltaTone="muted"
          icon={Users}
          accent="blue"
          to="/app/students"
        />
        <SparkStatCard
          title={lang === 'ar' ? 'حصص الأسبوع' : 'Charge hebdomadaire'}
          value={`${totalSessions}`}
          subtitle="15h Cours / TD / TP"
          delta="Sem. active"
          deltaTone="muted"
          icon={Calendar}
          accent="cyan"
          to="/app/planning"
        />
        <SparkStatCard
          title={lang === 'ar' ? 'تبريرات بانتظار القرار' : 'Justificatifs en attente'}
          value="5"
          subtitle="GL-32 et GL-33"
          delta="À valider"
          deltaTone="negative"
          icon={CalendarOff}
          accent="red"
          to="/app/absences"
        />
        <SparkStatCard
          title={lang === 'ar' ? 'كشوف أعداد متبقية' : 'Notes à publier'}
          value="2"
          subtitle="Échéance 22 mai"
          delta="4/6 prêts"
          icon={GraduationCap}
          accent="green"
          to="/app/notes"
        />
      </div>

      {/* Actionable Split: Pending Tasks + Groups Table + Juries */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {/* Group tracking table */}
          <div className={`${CARD} overflow-hidden`}>
            <div className="flex items-center justify-between border-b border-[#e2e6eb] px-5 py-3.5 dark:border-[#232830]">
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                  {lang === 'ar' ? 'متابعة الأفواج' : 'Suivi des groupes'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                  Effectifs, assiduité, moyenne courante et étudiants signalés
                </p>
              </div>
              <Link to="/app/students" className="text-xs font-semibold text-[#1d4ed8] hover:underline dark:text-[#60a5fa]">
                Voir liste
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#e2e6eb] bg-[#f6f7f8] text-[11px] font-semibold uppercase tracking-wide text-[#64707d] dark:border-[#232830] dark:bg-[#101317] dark:text-[#848e9a]">
                    <th className="px-5 py-2.5 text-start">Groupe</th>
                    <th className="px-4 py-2.5 text-end">Étud.</th>
                    <th className="px-4 py-2.5 text-start">Assiduité</th>
                    <th className="px-4 py-2.5 text-end">Moyenne</th>
                    <th className="px-5 py-2.5 text-end">À risque</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e6eb] dark:divide-[#232830]">
                  {GROUPS_OVERVIEW.map((g) => (
                    <tr key={g.group} className="transition-colors hover:bg-[#f6f7f8] dark:hover:bg-[#171b21]">
                      <td className="px-5 py-3">
                        <p className="font-mono text-xs font-bold text-slate-900 dark:text-[#f3f4f6]">{g.group}</p>
                        <p className="text-[11px] text-slate-500 dark:text-[#9ca3af]">{g.module}</p>
                      </td>
                      <td className="tabular-nums px-4 py-3 text-end text-xs text-slate-700 dark:text-[#d1d5db]">
                        {g.students}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#eff1f4] dark:bg-[#1e232b]">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${g.attendance}%`,
                                backgroundColor: g.attendance >= 88 ? '#15803d' : '#be123c',
                              }}
                            />
                          </div>
                          <span className="tabular-nums text-xs font-medium text-slate-700 dark:text-[#d1d5db]">
                            {g.attendance}%
                          </span>
                        </div>
                      </td>
                      <td className="tabular-nums px-4 py-3 text-end text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">
                        {g.avg.toFixed(1)}/20
                      </td>
                      <td className="px-5 py-3 text-end">
                        <Badge variant={g.atRisk >= 3 ? 'danger' : 'warning'} dot>
                          {g.atRisk}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Juries / Exams */}
          <div className={`${CARD} p-5`}>
            <h2 className="mb-3 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              {lang === 'ar' ? 'المناقشات والمراقبات القادمة' : 'Soutenances, surveillances & réunions'}
            </h2>
            <div className="space-y-2.5">
              {UPCOMING_JURIES.map((j) => (
                <div
                  key={j.title}
                  className="flex items-center justify-between gap-3 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3 dark:border-[#232830] dark:bg-[#171b21]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-16 shrink-0 rounded border border-[#e2e6eb] bg-[#ffffff] py-1.5 text-center font-mono text-[11px] font-semibold text-[#0f1419] dark:border-[#2a303a] dark:bg-[#13161b] dark:text-[#f1f3f5]">
                      {j.date}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">{j.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-[#9ca3af]">{j.room}</p>
                    </div>
                  </div>
                  <Badge variant="neutral">{j.group}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Checklist */}
        <div className={`${CARD} p-5 lg:col-span-5`}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              {lang === 'ar' ? 'مهام تتطلب متابعتك' : 'À traiter en priorité'}
            </h2>
            <CheckCircle2 size={16} className="text-[#8b949e]" />
          </div>
          <div className="space-y-2.5">
            {PENDING_TASKS.map((task) => (
              <Link
                key={task.title}
                to={task.to}
                className="flex items-center justify-between gap-3 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3.5 transition-colors hover:border-[#1d4ed8] dark:border-[#232830] dark:bg-[#171b21] dark:hover:border-[#3b82f6]"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">
                    {task.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-[#9ca3af]">
                    {task.meta}
                  </p>
                </div>
                <Badge variant={task.variant} dot>
                  {task.badge}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mon–Fri Weekly Timetable Grid */}
      <div className={`${CARD} p-5`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
            {lang === 'ar' ? 'الجدول الأسبوعي' : 'Emploi du temps hebdomadaire'}
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-[#9ca3af]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#1d4ed8] dark:bg-[#3b82f6]" /> Cours
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-700 dark:bg-emerald-500" /> TD
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500" /> TP
              </span>
            </div>
            <Link
              to="/app/planning"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d4ed8] hover:underline dark:text-[#60a5fa]"
            >
              {lang === 'ar' ? 'عرض الكل' : 'Tout voir'}
              <ArrowRight size={13} className="rtl:rotate-180" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {WEEKLY_SCHEDULE.map((day) => (
            <div
              key={day.day}
              className="flex flex-col rounded-md border border-[#e2e6eb] bg-[#f6f7f8] dark:border-[#232830] dark:bg-[#101317]"
            >
              <div className="flex items-center justify-between border-b border-[#e2e6eb] px-3 py-2 dark:border-[#232830]">
                <span className="text-xs font-semibold text-[#0f1419] dark:text-[#f1f3f5]">
                  {lang === 'ar' ? day.dayAr : day.dayFull}
                </span>
                <span className="rounded bg-[#ffffff] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#64707d] dark:bg-[#1e232b] dark:text-[#c5cbd3]">
                  {day.sessions.length}
                </span>
              </div>
              <div className="space-y-2 p-2.5">
                {day.sessions.map((session) => (
                  <div
                    key={`${day.day}-${session.time}-${session.group}`}
                    className={`rounded-md border border-[#e2e6eb] border-s-[3px] bg-[#ffffff] p-2.5 dark:border-[#232830] dark:bg-[#13161b] ${
                      SESSION_STRIPE[session.type] || 'border-s-slate-400'
                    }`}
                  >
                    <p className="font-mono text-[10px] font-semibold text-slate-400 dark:text-[#8b949e]">
                      {session.time}
                    </p>
                    <p className="mt-1 text-xs font-semibold leading-snug text-slate-900 dark:text-[#f3f4f6]">
                      {session.module}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-1">
                      <span className="truncate text-[10px] text-slate-500 dark:text-[#9ca3af]">
                        {session.room}
                      </span>
                      <Badge variant={SESSION_BADGE[session.type] || 'neutral'}>
                        {session.group}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;

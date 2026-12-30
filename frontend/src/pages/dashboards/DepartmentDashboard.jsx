import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarOff,
  CheckCircle2,
  GraduationCap,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { apiGet } from '../../api/client';
import SparkStatCard from '../../components/ui/SparkStatCard';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import EmptyState from '../../components/ui/EmptyState';
import { DashboardSkeleton } from '../../components/ui/Skeleton';
import { MOCK_STUDENTS, MOCK_ABSENCES } from '../../data/mockData';

const DEPT_PRIORITIES = [
  { date: '22 Mai', title: 'Clôture de saisie des notes DS', meta: '2 modules restants à valider', variant: 'warning' },
  { date: '30 Mai', title: 'Validation des sujets de stage L3', meta: 'Dépôt final des conventions', variant: 'brand' },
  { date: '06 Juin', title: 'Affectation des surveillances', meta: 'Session principale S2', variant: 'neutral' },
  { date: '18 Juin', title: 'Conseil de délibération', meta: 'Commission pédagogique du dép.', variant: 'danger' },
];

const ChartTooltip = ({ active, payload, label, isDark }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className={`rounded-md border px-3 py-2 text-xs shadow-lg ${
        isDark
          ? 'border-[#2a303a] bg-[#13161b] text-[#f1f3f5]'
          : 'border-[#e2e6eb] bg-[#ffffff] text-[#0f1419]'
      }`}
    >
      {label && <p className="mb-1 font-semibold">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4">
          <span className="text-slate-500 dark:text-[#9ca3af]">{entry.name}</span>
          <span className="tabular-nums font-semibold">
            {entry.value}
            {entry.unit || ''}
          </span>
        </div>
      ))}
    </div>
  );
};

const DepartmentDashboard = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { lang } = useLanguage();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const deptName = user?.departement || 'Informatique';

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [stuRes, absRes] = await Promise.allSettled([
          apiGet('/students'),
          apiGet('/absences'),
        ]);
        const apiStudents =
          stuRes.status === 'fulfilled' && Array.isArray(stuRes.value) ? stuRes.value : [];
        const apiAbsences =
          absRes.status === 'fulfilled' && Array.isArray(absRes.value) ? absRes.value : [];

        const absByStudent = {};
        apiAbsences.forEach((a) => {
          const sid = String(a.etudiantId?._id || a.etudiantId || '');
          if (!sid) return;
          if (!absByStudent[sid]) absByStudent[sid] = [];
          absByStudent[sid].push(a);
        });

        const normalizedApi = apiStudents
          .filter((s) => !s.departement || s.departement.toLowerCase() === deptName.toLowerCase())
          .map((s) => {
            const sid = String(s._id || s.id);
            const list = absByStudent[sid] || [];
            const grade = typeof s.moyenne === 'number' ? s.moyenne : null;
            const unjust = list.filter((a) => !a.justifiee).length;
            const isRisk = s.statut === 'RISQUE' || (grade !== null && grade < 10) || unjust >= 3;
            return {
              id: sid,
              name: `${s.prenom || ''} ${s.nom || ''}`.trim() || 'Étudiant',
              group: s.groupe || s.groupeId?.nom || '—',
              niveau: s.niveau || 'L3',
              specialite: s.specialite || '',
              grade,
              totalAbs: list.length,
              unjustAbs: unjust,
              status: isRisk ? 'À risque' : 'Actif',
            };
          });

        if (!cancelled) {
          if (normalizedApi.length > 0) {
            setStudents(normalizedApi);
          } else {
            const fallback = MOCK_STUDENTS.filter((s) => s.departement === deptName).map((s) => {
              const list = MOCK_ABSENCES[s.id] || [];
              const grade = parseFloat(s.grade);
              return {
                id: s.id,
                name: s.name,
                group: s.group,
                niveau: s.niveau,
                specialite: s.specialite,
                grade: Number.isNaN(grade) ? null : grade,
                totalAbs: list.length,
                unjustAbs: list.filter((a) => !a.justifie).length,
                status: s.status,
              };
            });
            setStudents(fallback);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [deptName]);

  const metrics = useMemo(() => {
    const atRisk = students.filter((s) => s.status === 'À risque');
    const graded = students.filter((s) => s.grade !== null);
    const avgGrade = graded.length
      ? graded.reduce((sum, s) => sum + s.grade, 0) / graded.length
      : 0;
    const successRate = graded.length
      ? Math.round((graded.filter((s) => s.grade >= 10).length / graded.length) * 100)
      : 0;
    const totalAbs = students.reduce((sum, s) => sum + s.totalAbs, 0);
    const absRate = students.length
      ? Math.min(100, Number(((totalAbs / (students.length * 6)) * 100).toFixed(1)))
      : 0;

    const groupMap = {};
    students.forEach((s) => {
      if (!groupMap[s.group]) {
        groupMap[s.group] = { group: s.group, count: 0, risk: 0, grades: [], abs: 0 };
      }
      groupMap[s.group].count += 1;
      groupMap[s.group].abs += s.unjustAbs;
      if (s.status === 'À risque') groupMap[s.group].risk += 1;
      if (s.grade !== null) groupMap[s.group].grades.push(s.grade);
    });

    const groups = Object.values(groupMap)
      .sort((a, b) => a.group.localeCompare(b.group))
      .map((g) => ({
        ...g,
        avg: g.grades.length
          ? Number((g.grades.reduce((acc, v) => acc + v, 0) / g.grades.length).toFixed(1))
          : 0,
        passRate: g.grades.length
          ? Math.round((g.grades.filter((v) => v >= 10).length / g.grades.length) * 100)
          : 0,
      }));

    return { atRisk, avgGrade, successRate, absRate, groups };
  }, [students]);

  if (loading) return <DashboardSkeleton />;

  const gridStroke = isDark ? '#232830' : '#e2e6eb';
  const axisTick = isDark ? '#848e9a' : '#64707d';
  const cardCls = 'rounded-lg border border-[#e2e6eb] bg-[#ffffff] dark:border-[#232830] dark:bg-[#13161b]';

  return (
    <div className="space-y-4">
      {/* Compact Header Strip */}
      <div className={`${cardCls} flex flex-wrap items-center justify-between gap-3 px-5 py-3.5`}>
        <div>
          <h1 className="text-[17px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
            {lang === 'ar' ? `قسم ${deptName}` : `Département ${deptName}`}
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
            {lang === 'ar'
              ? 'متابعة المجموعات، نسب النجاح، والطلبة المعرّضين للخطر'
              : 'Pilotage des groupes, suivi des étudiants à risque et échéances du département'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/app/alerts"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#d5dbe2] px-3 py-1.5 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b]"
          >
            <AlertTriangle size={13} className="text-rose-600 dark:text-rose-400" />
            {metrics.atRisk.length} alerte(s)
          </Link>
          <Link
            to="/app/analytics"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
          >
            {lang === 'ar' ? 'إحصائيات مفصلة' : 'Analytics'}
            <ArrowRight size={13} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>

      {/* 4 Department KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SparkStatCard
          title={lang === 'ar' ? 'الطلبة المسجلون' : 'Étudiants inscrits'}
          value={students.length}
          subtitle={`${metrics.groups.length} groupes actifs`}
          delta={`${metrics.groups.length} grp`}
          deltaTone="muted"
          icon={Users}
          accent="blue"
          to="/app/students"
        />
        <SparkStatCard
          title={lang === 'ar' ? 'نسبة النجاح' : 'Taux de réussite'}
          value={`${metrics.successRate}%`}
          subtitle={`Moyenne dép. : ${metrics.avgGrade.toFixed(1)}/20`}
          delta={`${metrics.avgGrade.toFixed(1)}/20`}
          icon={GraduationCap}
          accent="green"
          to="/app/notes"
        />
        <SparkStatCard
          title={lang === 'ar' ? 'نسبة الغياب' : 'Taux d’absence'}
          value={`${metrics.absRate}%`}
          subtitle="Sur base du seuil semestriel"
          delta={metrics.absRate > 20 ? 'Élevé' : 'Normal'}
          deltaTone={metrics.absRate > 20 ? 'negative' : 'muted'}
          icon={CalendarOff}
          accent="amber"
          to="/app/absences"
        />
        <SparkStatCard
          title={lang === 'ar' ? 'طلبة معرّضون للخطر' : 'Étudiants à risque'}
          value={metrics.atRisk.length}
          subtitle="Moy. < 10 ou ≥ 3 abs. non just."
          delta={metrics.atRisk.length > 0 ? 'À suivre' : 'OK'}
          deltaTone={metrics.atRisk.length > 0 ? 'negative' : 'positive'}
          icon={AlertTriangle}
          accent="red"
          to="/app/alerts"
        />
      </div>

      {/* Actionable Centerpiece: At-risk students + Department priorities */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className={`${cardCls} overflow-hidden lg:col-span-8`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e6eb] px-5 py-3.5 dark:border-[#232830]">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                {lang === 'ar' ? 'طلبة يحتاجون متابعة فورية' : 'Étudiants nécessitant un suivi immédiat'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                Accès direct au dossier 360° pour intervention pédagogique
              </p>
            </div>
            <Badge variant={metrics.atRisk.length > 0 ? 'danger' : 'success'} dot>
              {metrics.atRisk.length} {lang === 'ar' ? 'حالة' : 'signalé(s)'}
            </Badge>
          </div>

          {metrics.atRisk.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title={lang === 'ar' ? 'لا توجد حالات حرجة' : 'Aucun étudiant à risque'}
              description="Tous les étudiants suivis présentent des indicateurs satisfaisants."
            />
          ) : (
            <div className="divide-y divide-[#e2e6eb] dark:divide-[#232830]">
              {metrics.atRisk.slice(0, 6).map((student) => {
                const reasons = [];
                if (student.grade !== null && student.grade < 10) {
                  reasons.push(`Moy. ${student.grade.toFixed(1)}/20`);
                }
                if (student.unjustAbs >= 3) {
                  reasons.push(`${student.unjustAbs} abs. non justifiées`);
                }
                if (!reasons.length) reasons.push('Suivi préventif');

                return (
                  <div
                    key={student.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[#f6f7f8] dark:hover:bg-[#171b21]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={student.name} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-[#f3f4f6]">
                          {student.name}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-[#9ca3af]">
                          {reasons.join(' · ')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Badge variant="neutral">{student.group}</Badge>
                      <Badge variant="danger" dot>
                        {lang === 'ar' ? 'خطر' : 'À risque'}
                      </Badge>
                      <Link
                        to={`/app/students/${student.id}`}
                        className="text-xs font-semibold text-[#1d4ed8] hover:underline dark:text-[#60a5fa]"
                      >
                        Dossier 360°
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={`${cardCls} p-5 lg:col-span-4`}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              {lang === 'ar' ? 'أولويات القسم' : 'Échéances du département'}
            </h2>
            <CheckCircle2 size={16} className="text-[#8b949e]" />
          </div>
          <div className="space-y-2.5">
            {DEPT_PRIORITIES.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3 dark:border-[#232830] dark:bg-[#171b21]"
              >
                <span className="w-14 shrink-0 rounded border border-[#e2e6eb] bg-[#ffffff] py-1 text-center font-mono text-[10px] font-semibold text-[#0f1419] dark:border-[#2a303a] dark:bg-[#13161b] dark:text-[#f1f3f5]">
                  {item.date}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#9ca3af]">
                    {item.meta}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Group Comparison Table + Pass Rate Chart */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className={`${cardCls} overflow-hidden lg:col-span-7`}>
          <div className="border-b border-[#e2e6eb] px-5 py-3.5 dark:border-[#232830]">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              {lang === 'ar' ? 'مقارنة الأفواج' : 'Performance par groupe'}
            </h2>
          </div>
          {metrics.groups.length === 0 ? (
            <EmptyState icon={Users} title="Aucun groupe disponible" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#e2e6eb] bg-[#f6f7f8] text-[11px] font-semibold uppercase tracking-wide text-[#64707d] dark:border-[#232830] dark:bg-[#101317] dark:text-[#848e9a]">
                    <th className="px-5 py-2.5 text-start">Groupe</th>
                    <th className="px-4 py-2.5 text-end">Étud.</th>
                    <th className="px-4 py-2.5 text-end">Moyenne</th>
                    <th className="px-4 py-2.5 text-start">Réussite</th>
                    <th className="px-5 py-2.5 text-end">À risque</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e6eb] dark:divide-[#232830]">
                  {metrics.groups.map((g) => (
                    <tr key={g.group} className="hover:bg-[#f6f7f8] dark:hover:bg-[#171b21]">
                      <td className="px-5 py-3 font-mono text-xs font-bold text-slate-900 dark:text-[#f3f4f6]">
                        {g.group}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-end text-xs text-slate-600 dark:text-[#d1d5db]">
                        {g.count}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-end text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">
                        {g.avg}/20
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#eff1f4] dark:bg-[#1e232b]">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${g.passRate}%`,
                                backgroundColor: g.passRate >= 75 ? '#15803d' : '#be123c',
                              }}
                            />
                          </div>
                          <span className="tabular-nums text-xs font-semibold text-slate-700 dark:text-[#d1d5db]">
                            {g.passRate}%
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-end">
                        <Badge variant={g.risk > 0 ? 'danger' : 'success'} dot>
                          {g.risk}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className={`${cardCls} p-5 lg:col-span-5`}>
          <h2 className="mb-3 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
            {lang === 'ar' ? 'نسبة النجاح حسب الفوج' : 'Taux de réussite par groupe'}
          </h2>
          {metrics.groups.length > 0 ? (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.groups} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={gridStroke} />
                  <XAxis dataKey="group" axisLine={false} tickLine={false} tick={{ fill: axisTick, fontSize: 11 }} />
                  <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: axisTick, fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.03)' }}
                    content={<ChartTooltip isDark={isDark} />}
                  />
                  <Bar
                    dataKey="passRate"
                    name="Réussite"
                    unit="%"
                    fill={isDark ? '#3b82f6' : '#1d4ed8'}
                    barSize={26}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState icon={Users} title="Aucune donnée de groupe" />
          )}
        </div>
      </div>
    </div>
  );
};

export default DepartmentDashboard;

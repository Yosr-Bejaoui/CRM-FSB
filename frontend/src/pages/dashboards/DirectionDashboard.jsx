import { GraduationCap, CalendarOff, Users, Building2, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import { MOCK_STUDENTS, MOCK_ABSENCES } from '../../data/mockData';

// Compute live stats grouped by department
const buildDeptStats = () => {
  const depts = {};
  MOCK_STUDENTS.forEach(s => {
    if (!depts[s.departement]) {
      depts[s.departement] = { name: s.departement, students: [], absences: 0 };
    }
    depts[s.departement].students.push(s);
    depts[s.departement].absences += MOCK_ABSENCES[s.id]?.length ?? 0;
  });

  return Object.values(depts).map(d => {
    const grades      = d.students.map(s => parseFloat(s.grade)).filter(g => !isNaN(g));
    const successRate = grades.length
      ? Math.round((grades.filter(g => g >= 10).length / grades.length) * 100)
      : 0;
    const absenceRate = d.students.length > 0
      ? ((d.absences / (d.students.length * 10)) * 100).toFixed(1)
      : '0';
    const atRisk = d.students.filter(s => s.status === 'À risque').length;
    return { name: d.name, count: d.students.length, success: successRate, absence: parseFloat(absenceRate), atRisk };
  });
};

const departments = buildDeptStats();

const totalStudents = MOCK_STUDENTS.length;
const totalAtRisk   = MOCK_STUDENTS.filter(s => s.status === 'À risque').length;
const allGrades     = MOCK_STUDENTS.map(s => parseFloat(s.grade)).filter(g => !isNaN(g));
const globalSuccess = allGrades.length
  ? Math.round((allGrades.filter(g => g >= 10).length / allGrades.length) * 100)
  : 0;
const totalAbsences = Object.values(MOCK_ABSENCES).flat().length;
const globalAbsRate = ((totalAbsences / (totalStudents * 10)) * 100).toFixed(1);

const DirectionDashboard = () => (
  <div className="space-y-8">
    <PageHeader
      title="Tableau de bord — Direction"
      description="Indicateurs stratégiques et performance des départements"
      actions={
        <Link to="/app/analytics" className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
          Voir Analytics complets
        </Link>
      }
    />

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Total étudiants"        value={totalStudents}    icon={Users}         iconBg="bg-blue-50"    iconColor="text-blue-600"    />
      <StatCard title="Taux de réussite global" value={`${globalSuccess}%`} change="+1.2%" trend="up" icon={GraduationCap} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
      <StatCard title="Taux d'absence global"  value={`${globalAbsRate}%`}  icon={CalendarOff}   iconBg="bg-amber-50"   iconColor="text-amber-600"   />
      <StatCard title="Étudiants à risque"     value={totalAtRisk}      icon={AlertTriangle} iconBg="bg-rose-50"    iconColor="text-rose-600"    />
    </div>

    {/* At-risk students list */}
    {totalAtRisk > 0 && (
      <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-rose-800">⚠ Étudiants nécessitant une attention immédiate</h2>
          <Link to="/app/students" className="text-xs text-rose-600 hover:underline">Voir tous</Link>
        </div>
        <div className="flex flex-wrap gap-3">
          {MOCK_STUDENTS.filter(s => s.status === 'À risque').map(s => (
            <Link
              key={s.id}
              to={`/app/students/${s.id}`}
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm hover:border-rose-400 transition-colors"
            >
              <span className="font-medium text-slate-800">{s.name}</span>
              <Badge variant="neutral">{s.group}</Badge>
              <span className="font-bold text-rose-600">{s.grade}/20</span>
            </Link>
          ))}
        </div>
      </div>
    )}

    {/* Department performance table */}
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-4">
        <h2 className="text-base font-semibold text-slate-900">Performance par département</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Département</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Étudiants</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Réussite</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Absences</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">À risque</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {departments.map((dept) => (
              <tr key={dept.name} className="hover:bg-slate-50/50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Building2 size={16} className="text-slate-400" />
                    <span className="font-medium text-slate-800">{dept.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">{dept.count}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold ${dept.success >= 80 ? 'text-emerald-600' : dept.success >= 75 ? 'text-amber-600' : 'text-rose-600'}`}>
                      {dept.success}%
                    </span>
                    {dept.success >= 80
                      ? <TrendingUp size={14} className="text-emerald-500" />
                      : <TrendingDown size={14} className="text-rose-500" />
                    }
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">{dept.absence}%</td>
                <td className="px-6 py-4">
                  {dept.atRisk > 0
                    ? <span className="font-semibold text-rose-600">{dept.atRisk}</span>
                    : <span className="text-emerald-600">—</span>
                  }
                </td>
                <td className="px-6 py-4">
                  <Badge variant={dept.success >= 80 ? 'success' : dept.absence > 12 ? 'danger' : 'warning'}>
                    {dept.success >= 80 ? 'Bon' : dept.absence > 12 ? 'Attention' : 'Moyen'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default DirectionDashboard;

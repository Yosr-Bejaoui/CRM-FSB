import { Users, AlertTriangle, GraduationCap, CalendarOff, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { MOCK_STUDENTS, MOCK_NOTES, MOCK_ABSENCES } from '../../data/mockData';

const DepartmentDashboard = () => {
  const { user } = useAuth();

  // Derive live stats from mock data filtered by department
  const deptStudents  = MOCK_STUDENTS.filter(s => s.departement === user.departement);
  const atRisk        = deptStudents.filter(s => s.status === 'À risque');
  const active        = deptStudents.filter(s => s.status === 'Actif');

  // Average grade across all dept students who have notes
  const allGrades = deptStudents
    .map(s => parseFloat(s.grade))
    .filter(g => !isNaN(g));
  const avgGrade = allGrades.length
    ? (allGrades.reduce((a, b) => a + b, 0) / allGrades.length).toFixed(1)
    : '—';
  const successRate = allGrades.length
    ? Math.round((allGrades.filter(g => g >= 10).length / allGrades.length) * 100)
    : 0;

  // Total absence count across dept students
  const totalAbsences = deptStudents.reduce((sum, s) => {
    return sum + (MOCK_ABSENCES[s.id]?.length ?? 0);
  }, 0);
  const absenceRate = deptStudents.length > 0
    ? ((totalAbsences / (deptStudents.length * 10)) * 100).toFixed(1)
    : '0';

  // Students needing attention: at-risk or with many absences
  const needsAttention = deptStudents
    .filter(s => s.status === 'À risque' || (MOCK_ABSENCES[s.id]?.filter(a => !a.justifie).length ?? 0) >= 3)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Département ${user.departement}`}
        description="Vue d'ensemble académique et suivi des étudiants à risque"
        actions={
          <Link to="/app/analytics" className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            Statistiques détaillées
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Étudiants inscrits" value={deptStudents.length}   icon={Users}          iconBg="bg-blue-50"    iconColor="text-blue-600"    />
        <StatCard title="Taux de réussite"   value={`${successRate}%`}     icon={GraduationCap}  iconBg="bg-emerald-50" iconColor="text-emerald-600" change="+2%" trend="up" />
        <StatCard title="Taux d'absence"     value={`${absenceRate}%`}     icon={CalendarOff}    iconBg="bg-amber-50"   iconColor="text-amber-600"   />
        <StatCard title="Étudiants à risque" value={atRisk.length}         icon={AlertTriangle}  iconBg="bg-rose-50"    iconColor="text-rose-600"    />
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Étudiants nécessitant une attention</h2>
          <p className="mt-0.5 text-sm text-slate-500">Notes basses, absences élevées ou documents manquants</p>
        </div>

        {needsAttention.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-400">
            Aucun étudiant à risque dans ce département. 🎉
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {needsAttention.map((student) => {
              const unjust = MOCK_ABSENCES[student.id]?.filter(a => !a.justifie).length ?? 0;
              const grade  = parseFloat(student.grade);
              const reasons = [];
              if (grade < 10) reasons.push(`Moyenne ${student.grade}/20`);
              if (unjust >= 3) reasons.push(`${unjust} absences non justifiées`);
              if (reasons.length === 0) reasons.push('Statut à risque signalé');

              return (
                <div key={student.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/80">
                  <Avatar name={student.name} size="sm" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">{student.name}</p>
                    <p className="text-xs text-slate-500">{reasons.join(' · ')}</p>
                  </div>
                  <Badge variant="neutral">{student.niveau} {student.specialite}</Badge>
                  <Badge variant="danger">À risque</Badge>
                  <Link
                    to={`/students/${student.id}`}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    Dossier 360°
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick summary bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Répartition par groupe</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[...new Set(deptStudents.map(s => s.group))].sort().map(group => {
            const groupStudents = deptStudents.filter(s => s.group === group);
            const groupRisk     = groupStudents.filter(s => s.status === 'À risque').length;
            return (
              <div key={group} className="rounded-xl border border-slate-100 p-4 text-center">
                <p className="text-sm font-semibold text-slate-800">{group}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{groupStudents.length}</p>
                <p className="mt-1 text-xs text-slate-500">étudiants</p>
                {groupRisk > 0 && (
                  <span className="mt-2 inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-600">
                    {groupRisk} à risque
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DepartmentDashboard;

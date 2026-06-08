import { Users, AlertTriangle, GraduationCap, CalendarOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';

const DepartmentDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Département ${user.departement}`}
        description="Vue d'ensemble académique et suivi des étudiants à risque"
        actions={
          <Link to="/analytics" className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            Statistiques détaillées
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Étudiants inscrits" value="412" icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Taux de réussite" value="78%" change="+2%" trend="up" icon={GraduationCap} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
        <StatCard title="Taux d'absence" value="12%" change="+1.5%" trend="up" icon={CalendarOff} iconBg="bg-amber-50" iconColor="text-amber-600" />
        <StatCard title="Étudiants à risque" value="23" icon={AlertTriangle} iconBg="bg-rose-50" iconColor="text-rose-600" />
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Étudiants nécessitant une attention</h2>
          <p className="text-sm text-slate-500">Alertes IA — notes basses, absences élevées</p>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            { name: 'Charlie Bernard', reason: 'Moyenne < 10 + 5 absences', niveau: 'L3 GL' },
            { name: 'Frank Dubois', reason: '3 modules non validés', niveau: 'L2 RT' },
            { name: 'Grace Moreau', reason: 'Documents administratifs manquants', niveau: 'M1 GL' },
          ].map((student) => (
            <div key={student.name} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/80">
              <Avatar name={student.name} size="sm" />
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">{student.name}</p>
                <p className="text-xs text-slate-500">{student.reason}</p>
              </div>
              <Badge variant="neutral">{student.niveau}</Badge>
              <Badge variant="danger">À risque</Badge>
              <Link to="/students" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                Dossier 360°
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DepartmentDashboard;

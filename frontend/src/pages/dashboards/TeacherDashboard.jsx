import { Users, CalendarOff, GraduationCap, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';

const TeacherDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Bonjour, Dr. ${user.nom}`}
        description={`${user.grade} · Département ${user.departement}`}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Groupes assignés" value="3" icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Séances cette semaine" value="8" icon={Calendar} iconBg="bg-violet-50" iconColor="text-violet-600" />
        <StatCard title="Absences à valider" value="5" change="urgent" trend="up" icon={CalendarOff} iconBg="bg-amber-50" iconColor="text-amber-600" />
        <StatCard title="Notes à saisir" value="2" icon={GraduationCap} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Mes modules</h2>
          <div className="space-y-3">
            {user.modules?.map((module) => (
              <div key={module} className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                <div>
                  <p className="text-sm font-medium text-slate-800">{module}</p>
                  <p className="text-xs text-slate-500">GL-31, GL-32</p>
                </div>
                <div className="flex gap-2">
                  <Link to="/absences" className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-100">
                    Absences
                  </Link>
                  <Link to="/notes" className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">
                    Notes
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Séances du jour</h2>
          <div className="space-y-3">
            {[
              { time: '08:30 - 10:00', module: 'Base de données', type: 'Cours', group: 'GL-31' },
              { time: '10:15 - 12:15', module: 'Java avancé', type: 'TD', group: 'GL-32' },
            ].map((session) => (
              <div key={session.time} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <div className="text-center">
                  <p className="text-xs font-medium text-slate-500">{session.time.split(' - ')[0]}</p>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800">{session.module}</p>
                  <p className="text-xs text-slate-500">Groupe {session.group}</p>
                </div>
                <Badge variant="brand">{session.type}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;

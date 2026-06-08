import { useAuth } from '../hooks/useAuth';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import DirectionDashboard from './dashboards/DirectionDashboard';
import { GraduationCap, CalendarOff, Users, AlertTriangle } from 'lucide-react';
import Badge from '../components/ui/Badge';

const DepartmentAnalytics = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Analytics — ${user.departement}`}
        description="Statistiques détaillées et performance du département"
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Étudiants inscrits" value="412" icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Taux de réussite" value="78%" change="+2%" trend="up" icon={GraduationCap} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
        <StatCard title="Taux d'absence" value="12%" change="+1.5%" trend="up" icon={CalendarOff} iconBg="bg-amber-50" iconColor="text-amber-600" />
        <StatCard title="À risque" value="23" icon={AlertTriangle} iconBg="bg-rose-50" iconColor="text-rose-600" />
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Répartition par niveau</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">
          {[
            { niveau: 'L1', count: 98, taux: 85 },
            { niveau: 'L2', count: 112, taux: 80 },
            { niveau: 'L3', count: 102, taux: 72 },
            { niveau: 'M1', count: 56, taux: 78 },
            { niveau: 'M2', count: 44, taux: 82 },
          ].map((item) => (
            <div key={item.niveau} className="rounded-xl border border-slate-100 p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">{item.niveau}</span>
                <Badge variant="brand">{item.count} étudiants</Badge>
              </div>
              <p className="mt-2 text-sm text-slate-500">Taux de réussite : <span className="font-medium text-slate-700">{item.taux}%</span></p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Analytics = () => {
  const { can } = useAuth();

  if (can('analytics.direction')) {
    return <DirectionDashboard />;
  }

  return <DepartmentAnalytics />;
};

export default Analytics;

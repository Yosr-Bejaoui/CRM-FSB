import { GraduationCap, CalendarOff, Users, Building2 } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';

const departments = [
  { name: 'Informatique', students: 412, success: 78, absence: 12 },
  { name: 'Mathématiques', students: 298, success: 82, absence: 9 },
  { name: 'Physique', students: 245, success: 75, absence: 14 },
  { name: 'Chimie', students: 293, success: 80, absence: 11 },
];

const DirectionDashboard = () => (
  <div className="space-y-8">
    <PageHeader
      title="Tableau de bord — Direction"
      description="Indicateurs stratégiques et performance des départements"
    />

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Total étudiants" value="1 248" icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />
      <StatCard title="Taux de réussite global" value="79%" change="+1.2%" trend="up" icon={GraduationCap} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
      <StatCard title="Taux d'absence global" value="11.5%" change="+0.8%" trend="up" icon={CalendarOff} iconBg="bg-amber-50" iconColor="text-amber-600" />
      <StatCard title="Étudiants à risque" value="47" icon={Users} iconBg="bg-rose-50" iconColor="text-rose-600" />
    </div>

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
                <td className="px-6 py-4 text-slate-600">{dept.students}</td>
                <td className="px-6 py-4">
                  <span className={`font-semibold ${dept.success >= 80 ? 'text-emerald-600' : dept.success >= 75 ? 'text-amber-600' : 'text-rose-600'}`}>
                    {dept.success}%
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-600">{dept.absence}%</td>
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

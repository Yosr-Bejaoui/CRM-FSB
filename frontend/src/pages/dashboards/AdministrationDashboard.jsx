import { Users, FileText, AlertTriangle, Search, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';

const AdministrationDashboard = () => (
  <div className="space-y-8">
    <PageHeader
      title="Tableau de bord — Administration"
      description="Gestion académique et administrative des étudiants"
      actions={
        <Link
          to="/students"
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          Gérer les étudiants
          <ArrowUpRight size={14} />
        </Link>
      }
    />

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Étudiants actifs" value="1 248" change="+42" trend="up" icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />
      <StatCard title="Demandes en attente" value="18" icon={FileText} iconBg="bg-violet-50" iconColor="text-violet-600" />
      <StatCard title="Documents à traiter" value="7" icon={FileText} iconBg="bg-amber-50" iconColor="text-amber-600" />
      <StatCard title="Alertes actives" value="12" change="-3" trend="down" icon={AlertTriangle} iconBg="bg-rose-50" iconColor="text-rose-600" />
    </div>

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Dernières inscriptions</h2>
          <Link to="/students" className="text-sm font-medium text-blue-600">Voir tout</Link>
        </div>
        <div className="space-y-3">
          {[
            { name: 'Yasmine Ferchichi', cin: '98765432', group: 'GL-33', date: 'Aujourd\'hui' },
            { name: 'Omar Jebali', cin: '87654321', group: 'RT-21', date: 'Hier' },
            { name: 'Leila Hammami', cin: '76543210', group: 'GL-31', date: 'Hier' },
          ].map((student) => (
            <div key={student.cin} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 hover:bg-slate-50">
              <Avatar name={student.name} size="sm" />
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">{student.name}</p>
                <p className="text-xs text-slate-500">CIN {student.cin}</p>
              </div>
              <Badge variant="brand">{student.group}</Badge>
              <span className="text-xs text-slate-400">{student.date}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Actions rapides</h2>
        <div className="space-y-2">
          {[
            { label: 'Recherche par CIN', icon: Search, to: '/students' },
            { label: 'Générer attestation', icon: FileText, to: '/documents' },
            { label: 'Voir les alertes', icon: AlertTriangle, to: '/alerts' },
          ].map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-sm font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700"
            >
              <action.icon size={16} className="text-slate-400" />
              {action.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default AdministrationDashboard;

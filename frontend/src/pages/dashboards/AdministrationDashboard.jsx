import { useEffect, useState } from 'react';
import { Users, FileText, AlertTriangle, Search, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { apiGet } from '../../api/client';

const AdministrationDashboard = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const data = await apiGet('/students');
        setStudents(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'Impossible de charger les données');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const studentCount = students.length;
  const recentStudents = students.slice(0, 3).map((s) => ({
    cin: s.CIN,
    name: `${s.prenom} ${s.nom}`,
    group: s.groupeId?.nom || '—',
    date: 'Récemment',
  }));

  if (error) {
    return <div className="text-sm text-rose-600">{error}</div>;
  }
  return (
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
        <StatCard title="Étudiants actifs" value={studentCount.toString()} change="+42" trend="up" icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />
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
          {loading ? (
            <div className="text-sm text-slate-500">Chargement...</div>
          ) : (
            <div className="space-y-3">
              {recentStudents.map((student) => (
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
          )}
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
};

export default AdministrationDashboard;



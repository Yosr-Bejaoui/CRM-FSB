import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { apiGet } from '../../api/client';

export default function NotificationsDashboard() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await apiGet('/notifications');
        setNotifications(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const stats = {
    total: notifications.length,
    lues: notifications.filter((n) => n.lue).length,
    nonLues: notifications.filter((n) => !n.lue).length,
    alertes: notifications.filter((n) => n.type === 'alerte').length,
  };

  const recentNotifications = [...notifications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <p className="text-sm text-slate-500">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tableau de bord - Notifications</h1>
        <p className="text-sm text-slate-500">Vue d'ensemble des notifications et communications</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashCard label="Total" value={stats.total} accent="blue" />
        <DashCard label="Non lues" value={stats.nonLues} accent="amber" />
        <DashCard label="Lues" value={stats.lues} accent="emerald" />
        <DashCard label="Alertes" value={stats.alertes} accent="rose" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Répartition par type</h3>
          <div className="space-y-3">
            <TypeBar label="Alerte" count={stats.alertes} total={stats.total} color="bg-rose-500" />
            <TypeBar label="Info" count={notifications.filter((n) => n.type === 'info').length} total={stats.total} color="bg-blue-500" />
            <TypeBar label="Rappel" count={notifications.filter((n) => n.type === 'rappel').length} total={stats.total} color="bg-amber-500" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Dernières notifications</h3>
          {recentNotifications.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">Aucune notification</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentNotifications.map((n) => (
                <li key={n._id} className="flex items-start justify-between py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-800 truncate">{n.titre}</p>
                    <p className="text-xs text-slate-500 truncate">{n.message}</p>
                    <p className="mt-1 text-xs text-slate-400">{new Date(n.createdAt).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <span className={`ml-3 h-2 w-2 shrink-0 rounded-full ${n.lue ? 'bg-slate-300' : 'bg-blue-500'}`} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function DashCard({ label, value, accent }) {
  const colors = {
    blue: 'text-blue-600',
    amber: 'text-amber-600',
    emerald: 'text-emerald-600',
    rose: 'text-rose-600',
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${colors[accent] || 'text-slate-900'}`}>{value}</p>
    </div>
  );
}

function TypeBar({ label, count, total, color }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs text-slate-600">{label}</span>
        <span className="text-xs font-medium text-slate-500">{count} ({pct}%)</span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100">
        <div className={`h-2 rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

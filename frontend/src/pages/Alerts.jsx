import { useState, useEffect } from 'react';
import PageHeader from '../components/ui/PageHeader';
import { Bell, AlertTriangle, Info, CheckCircle2, MoreHorizontal } from 'lucide-react';
import Badge from '../components/ui/Badge';
import { apiGet, apiPost } from '../api/client';
import { useAuth } from '../hooks/useAuth';

const alertIcons = {
  warning: <AlertTriangle size={20} className="text-amber-600" />,
  danger: <AlertTriangle size={20} className="text-rose-600" />,
  info: <Info size={20} className="text-blue-600" />,
  success: <CheckCircle2 size={20} className="text-emerald-600" />
};

const alertBg = {
  warning: 'bg-amber-50 border-amber-100',
  danger: 'bg-rose-50 border-rose-100',
  info: 'bg-blue-50 border-blue-100',
  success: 'bg-emerald-50 border-emerald-100'
};

const Alerts = () => {
  const { user } = useAuth();
  const userId = user?._id || user?.id;
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiGet(`/dashboard-config/alerts?userId=${userId || ''}`);
        setAlerts(data.map(a => ({
          id: a._id,
          title: a.titre,
          message: a.contenu,
          type: a.type === 'alerte' ? 'danger' : 'info',
          date: new Date(a.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }),
          read: a.read,
        })));
      } catch (err) {
        console.error('Failed to load alerts:', err);
      } finally {
        setLoading(false);
      }
    };
    if (userId) {
      load();
    } else {
      setLoading(false);
    }
  }, [userId]);

  const filteredAlerts = alerts.filter(a => filter === 'all' || !a.read);

  const markAsRead = async (id) => {
    try {
      await apiPost(`/dashboard-config/alerts/${id}/read`, { userId });
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
    } catch (err) {
      console.error('Failed to mark alert as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiPost('/dashboard-config/alerts/read-all', { userId });
      setAlerts(prev => prev.map(a => ({ ...a, read: true })));
    } catch (err) {
      console.error('Failed to mark all alerts as read:', err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <PageHeader
          title="Notifications et Alertes"
          description="Restez informé des mises à jour importantes concernant votre parcours"
        />
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-center py-16 px-4 text-center">
            <p className="text-sm text-slate-500">Chargement...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Notifications et Alertes"
        description="Restez informé des mises à jour importantes concernant votre parcours"
        actions={
          <button onClick={markAllAsRead} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            <CheckCircle2 size={16} className="text-slate-400" />
            Tout marquer comme lu
          </button>
        }
      />

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center gap-6 border-b border-slate-100 px-6 pt-4">
          <button
            onClick={() => setFilter('all')}
            className={`pb-4 text-sm font-medium transition-colors relative ${filter === 'all' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Toutes les notifications
            {filter === 'all' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full"></span>}
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`pb-4 text-sm font-medium transition-colors relative flex items-center gap-2 ${filter === 'unread' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Non lues
            <Badge variant="brand">{alerts.filter(a => !a.read).length}</Badge>
            {filter === 'unread' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full"></span>}
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredAlerts.map((alert) => (
            <div key={alert.id} className={`flex gap-4 p-6 transition-colors hover:bg-slate-50 ${!alert.read ? 'bg-slate-50/50' : ''}`}>
              <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${alertBg[alert.type]}`}>
                {alertIcons[alert.type]}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className={`text-sm ${!alert.read ? 'font-semibold text-slate-900' : 'font-medium text-slate-700'}`}>
                    {alert.title}
                  </h3>
                  <span className="text-xs text-slate-400 whitespace-nowrap ml-4">{alert.date}</span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{alert.message}</p>
              </div>
              <div className="flex items-start">
                {!alert.read && (
                  <button onClick={() => markAsRead(alert.id)} className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-100 transition-colors" title="Marquer comme lu">
                    <span className="sr-only">Marquer comme lu</span>
                    <div className="h-2 w-2 rounded-full bg-blue-600"></div>
                  </button>
                )}
                <button className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 transition-colors ml-1">
                  <MoreHorizontal size={18} />
                </button>
              </div>
            </div>
          ))}

          {filteredAlerts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-400 mb-4">
                <Bell size={28} />
              </div>
              <h3 className="text-sm font-medium text-slate-900">Aucune notification</h3>
              <p className="mt-1 text-sm text-slate-500">Vous êtes à jour ! Il n'y a pas de nouvelles alertes pour le moment.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Alerts;

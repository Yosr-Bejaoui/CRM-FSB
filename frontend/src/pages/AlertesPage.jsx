import { useState } from 'react';
import { Bell, AlertTriangle, Info, CheckCircle, Trash2, MailOpen } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { useNotifications } from '../contexts/NotificationsContext';
import { useAuth } from '../hooks/useAuth';
import { filterAlertsForUser } from '../utils/alertFilters';
import { ROLES } from '../config/roles';

const iconMap = {
  danger:  <AlertTriangle size={18} className="text-rose-500" />,
  warning: <AlertTriangle size={18} className="text-amber-500" />,
  info:    <Info size={18} className="text-blue-500" />,
  success: <CheckCircle size={18} className="text-emerald-500" />,
};

const bgMap = {
  danger:  'bg-rose-50 border-rose-100',
  warning: 'bg-amber-50 border-amber-100',
  info:    'bg-blue-50 border-blue-100',
  success: 'bg-emerald-50 border-emerald-100',
};

const AlertesPage = () => {
  const { role, user } = useAuth();
  const { alerts, markAsRead, markAllAsRead, deleteAlert } = useNotifications();
  const [filter, setFilter] = useState('all');

  const myAlerts = filterAlertsForUser(alerts, role, user);

  const filteredAlerts = myAlerts.filter((a) => {
    if (filter === 'unread') return !a.lu;
    return true;
  });

  const unreadCount = myAlerts.filter((a) => !a.lu).length;
  const isStudent = role === ROLES.ETUDIANT;

  const handleMarkAllRead = () => {
    myAlerts.filter((a) => !a.lu).forEach((a) => markAsRead(a.id));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isStudent ? 'Mes notifications' : 'Notifications & Alertes'}
        description={
          isStudent
            ? 'Alertes personnelles, rappels administratifs et messages académiques'
            : 'Moteur d\'alertes automatiques et messages système'
        }
        actions={
          unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-700 transition-colors"
            >
              <MailOpen size={16} />
              Tout marquer comme lu
            </button>
          )
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
          <button
            onClick={() => setFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              filter === 'all' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            Toutes ({myAlerts.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              filter === 'unread' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            Non lues ({unreadCount})
          </button>
        </div>

        {filteredAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-slate-500">
            <Bell size={32} className="mb-3 text-slate-300" />
            <p>Aucune notification.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredAlerts.map((alerte) => (
              <div
                key={alerte.id}
                className={`group flex items-start gap-4 p-6 transition-colors ${!alerte.lu ? bgMap[alerte.type] : 'bg-white hover:bg-slate-50/50'}`}
              >
                <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ${!alerte.lu ? 'ring-1 ring-black/5' : 'border border-slate-100'}`}>
                  {iconMap[alerte.type]}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className={`font-semibold ${!alerte.lu ? 'text-slate-900' : 'text-slate-700'}`}>
                      {alerte.title}
                    </h3>
                    {!alerte.lu && (
                      <span className="flex h-2 w-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                  <p className={`mt-1 text-sm ${!alerte.lu ? 'text-slate-800' : 'text-slate-500'}`}>
                    {alerte.message}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(alerte.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>

                <div className="flex items-center gap-2 sm:opacity-100">
                  {!alerte.lu && (
                    <button
                      onClick={() => markAsRead(alerte.id)}
                      title="Marquer comme lu"
                      className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-blue-600 hover:shadow-sm"
                    >
                      <CheckCircle size={18} />
                    </button>
                  )}
                  <button
                    onClick={() => deleteAlert(alerte.id)}
                    title="Supprimer"
                    className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-rose-600 hover:shadow-sm"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertesPage;

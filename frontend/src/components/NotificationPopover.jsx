import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ChevronRight } from 'lucide-react';
import { useNotifications } from '../contexts/NotificationsContext';
import { useAuth } from '../hooks/useAuth';
import { filterAlertsForUser } from '../utils/alertFilters';

const NotificationPopover = () => {
  const { user, role } = useAuth();
  const { alerts, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('unread'); // 'unread' | 'all'
  const wrapRef = useRef(null);

  const myAlerts = filterAlertsForUser(alerts, role, user);
  const unreadCount = myAlerts.filter((a) => !a.lu).length;
  const visible = tab === 'unread' ? myAlerts.filter((a) => !a.lu) : myAlerts;

  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-8 w-8 items-center justify-center rounded-md text-[#52606d] transition-colors hover:bg-[#eff1f4] hover:text-[#0f1419] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b] dark:hover:text-white"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={16} strokeWidth={1.75} />
        {unreadCount > 0 && (
          <span className="tabular-nums absolute right-0.5 top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-[#13161b]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fsb-popover-in absolute right-0 top-10 z-50 w-80 overflow-hidden rounded-lg border border-[#e2e6eb] bg-[#ffffff] shadow-xl sm:w-96 dark:border-[#2a303a] dark:bg-[#13161b]">
          <div className="flex items-center justify-between border-b border-[#e2e6eb] px-4 py-3 dark:border-[#232830]">
            <div className="flex items-center gap-2">
              <p className="text-[13px] font-semibold text-[#0f1419] dark:text-[#f1f3f5]">Notifications</p>
              {unreadCount > 0 && (
                <span className="tabular-nums rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                  {unreadCount}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1d4ed8] transition-colors hover:text-[#1e40af] dark:text-[#60a5fa]"
              >
                <CheckCheck size={13} />
                Tout lire
              </button>
            )}
          </div>

          <div className="flex gap-1 border-b border-[#e2e6eb] px-3 py-2 dark:border-[#232830]">
            {[
              { id: 'unread', label: 'Non lues' },
              { id: 'all', label: 'Toutes' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  tab === t.id
                    ? 'bg-[#eff1f4] text-[#0f1419] dark:bg-[#1e232b] dark:text-white'
                    : 'text-[#64707d] hover:text-[#0f1419] dark:text-[#848e9a] dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="max-h-80 divide-y divide-[#eef0f3] overflow-y-auto dark:divide-[#1e232b]">
            {visible.length === 0 ? (
              <div className="px-4 py-10 text-center text-xs text-[#64707d] dark:text-[#848e9a]">
                {tab === 'unread' ? 'Vous êtes à jour — aucune alerte non lue.' : 'Aucune notification.'}
              </div>
            ) : (
              visible.slice(0, 8).map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => {
                    if (!alert.lu) markAsRead(alert.id);
                  }}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#f6f7f8] dark:hover:bg-[#171b21] ${
                    !alert.lu ? 'bg-[#eff4ff]/60 dark:bg-[#1d4ed8]/8' : ''
                  }`}
                >
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                      alert.lu
                        ? 'bg-transparent'
                        : alert.type === 'danger'
                          ? 'bg-rose-600'
                          : 'bg-[#1d4ed8] dark:bg-[#60a5fa]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#0f1419] dark:text-[#f1f3f5]">
                      {alert.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#64707d] dark:text-[#848e9a]">
                      {alert.message}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#848e9a] dark:text-[#687382]">
                      {alert.date}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          <Link
            to="/app/alerts"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-1 border-t border-[#e2e6eb] bg-[#f6f7f8] px-4 py-2.5 text-xs font-medium text-[#3e4852] transition-colors hover:text-[#1d4ed8] dark:border-[#232830] dark:bg-[#0f1216] dark:text-[#c5cbd3] dark:hover:text-[#60a5fa]"
          >
            Voir toutes les alertes
            <ChevronRight size={13} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationPopover;

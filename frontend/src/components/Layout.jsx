import { Link, Outlet, useLocation, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Bell, ChevronRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../contexts/NotificationsContext';
import { ROUTE_LABELS, ROLE_LABELS, ROLES } from '../config/roles';
import { filterAlertsForUser } from '../utils/alertFilters';

const Layout = () => {
  const location = useLocation();
  const { user, booting, role } = useAuth();
  const { alerts } = useNotifications();

  if (booting) return null;
  if (!user) return <Navigate to="/login" replace />;

  if (location.pathname === '/') {
    return <Navigate to="/login" replace />;
  }

  const myAlerts = filterAlertsForUser(alerts, role, user);
  const unreadCount = myAlerts.filter((a) => !a.lu).length;

  const getPageLabel = () => {
    const appPath = location.pathname.startsWith('/app')
      ? location.pathname.slice(4) || '/dashboard'
      : location.pathname;

    if (appPath.startsWith('/students/') && appPath !== '/students') {
      return 'Dossier étudiant 360°';
    }
    return ROUTE_LABELS[appPath] || ROUTE_LABELS[location.pathname] || 'Module';
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-surface">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/80 px-6 backdrop-blur-md">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400">FSB EduCRM</span>
            <ChevronRight size={14} className="text-slate-300" />
            <span className="font-medium text-slate-700">{getPageLabel()}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-400 lg:inline">{ROLE_LABELS[user.role]}</span>
            <Link to="/alerts" className="relative rounded-xl p-2.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700">
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="mx-auto max-w-350 p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;

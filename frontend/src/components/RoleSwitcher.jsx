import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Settings, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ROLE_LABELS } from '../config/roles';

const RoleSwitcher = ({ collapsed = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!user) return null;
  const initials = `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase() || 'FS';

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={collapsed ? `${user.prenom} ${user.nom}` : undefined}
        className={`flex w-full items-center rounded-md transition-colors hover:bg-[#f4f6f8] dark:hover:bg-[#191d24] ${
          collapsed ? 'justify-center p-1.5' : 'gap-2.5 px-2 py-1.5'
        }`}
      >
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0f1419] text-[10px] font-semibold text-white dark:bg-[#2a303a] dark:text-[#f1f3f5]">
          {initials}
        </div>
        {!collapsed && (
          <>
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate text-[13px] font-medium text-[#0f1419] dark:text-[#f1f3f5]">
                {user.prenom} {user.nom}
              </p>
              <p className="truncate text-[11px] text-[#64707d] dark:text-[#848e9a]">
                {ROLE_LABELS[user.role] || user.role}
              </p>
            </div>
            <ChevronDown
              size={14}
              className={`shrink-0 text-[#7b8794] transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className={`fsb-popover-in absolute bottom-full z-50 mb-2 overflow-hidden rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-1 shadow-lg dark:border-[#2a303a] dark:bg-[#171b21] ${
              collapsed ? 'left-0 w-48' : 'left-0 right-0'
            }`}
          >
            <Link
              to="/app/mon-compte"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#f4f6f8] hover:text-[#0f1419] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b] dark:hover:text-white"
            >
              <User size={14} className="text-[#7b8794]" />
              Mon compte
            </Link>
            <Link
              to="/app/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#f4f6f8] hover:text-[#0f1419] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b] dark:hover:text-white"
            >
              <Settings size={14} className="text-[#7b8794]" />
              Paramètres
            </Link>
            <div className="my-1 border-t border-[#e2e6eb] dark:border-[#232830]" />
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <LogOut size={14} />
              Se déconnecter
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default RoleSwitcher;

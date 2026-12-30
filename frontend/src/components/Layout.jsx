import { useEffect, useState } from 'react';
import { Outlet, useLocation, Navigate, Link } from 'react-router-dom';
import { Menu, Moon, Search, Sun } from 'lucide-react';
import Sidebar from './Sidebar';
import CommandPalette from './CommandPalette';
import NotificationPopover from './NotificationPopover';
import LanguageSwitcher from './LanguageSwitcher';
import Avatar from './ui/Avatar';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { ROLE_LABELS } from '../config/roles';

const Layout = () => {
  const location = useLocation();
  const { user, booting, role } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('fsb-sidebar-collapsed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('fsb-sidebar-collapsed', String(next));
      } catch {}
      return next;
    });
  };

  if (booting) return null;
  if (!user) return <Navigate to="/login" replace />;

  if (location.pathname === '/') {
    return <Navigate to={role === 'PARTENAIRE' ? '/app/partner/offers' : '/app'} replace />;
  }

  const fullName = `${user.prenom || ''} ${user.nom || ''}`.trim() || 'Utilisateur FSB';

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f6f7f8] dark:bg-[#0c0e11]">
      <div className="hidden h-full lg:block">
        <Sidebar collapsed={collapsed} onToggleCollapse={toggleCollapse} />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0f1419]/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#e2e6eb] bg-[#ffffff] px-4 sm:px-6 dark:border-[#232830] dark:bg-[#13161b]">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-[#52606d] hover:bg-[#eff1f4] lg:hidden dark:text-[#9ca5b0] dark:hover:bg-[#1e232b]"
              aria-label="Ouvrir le menu"
            >
              <Menu size={19} />
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden h-8 w-full max-w-[300px] items-center gap-2 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] px-2.5 text-[12px] text-[#64707d] transition-colors hover:border-[#cbd2d9] hover:text-[#0f1419] md:flex dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#848e9a] dark:hover:border-[#3b4452] dark:hover:text-[#e2e6eb]"
              aria-label="Recherche rapide"
            >
              <Search size={14} className="shrink-0" />
              <span className="flex-1 truncate text-start">{t('searchPlaceholder')}</span>
              <kbd className="rounded border border-[#e2e6eb] bg-[#ffffff] px-1 py-0.5 font-mono text-[10px] text-[#7b8794] dark:border-[#2a303a] dark:bg-[#13161b] dark:text-[#848e9a]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[#52606d] hover:bg-[#eff1f4] md:hidden dark:text-[#9ca5b0] dark:hover:bg-[#1e232b]"
              aria-label="Recherche rapide"
            >
              <Search size={16} />
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher subtle />

            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[#52606d] transition-colors hover:bg-[#eff1f4] hover:text-[#0f1419] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b] dark:hover:text-white"
              aria-label={isDark ? 'Activer le mode clair' : 'Activer le mode sombre'}
              title={isDark ? 'Mode clair' : 'Mode sombre'}
            >
              {isDark ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
            </button>

            <NotificationPopover />

            <Link
              to="/app/mon-compte"
              className="ms-1 hidden items-center gap-2 border-s border-[#e2e6eb] ps-3 transition-opacity hover:opacity-80 sm:flex dark:border-[#232830]"
            >
              <Avatar name={fullName} size="sm" />
              <div className="min-w-0 leading-tight">
                <p className="max-w-[140px] truncate text-[12px] font-semibold text-[#0f1419] dark:text-[#f1f3f5]">
                  {fullName}
                </p>
                <p className="max-w-[140px] truncate text-[11px] text-[#64707d] dark:text-[#848e9a]">
                  {ROLE_LABELS[user.role] || user.role}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex flex-1 flex-col overflow-auto">
          <div key={location.pathname} className="fsb-page-enter mx-auto w-full max-w-[1360px] flex-1 p-5 sm:p-6 lg:p-8">
            <Outlet />
          </div>
          <footer className="shrink-0 border-t border-[#e2e6eb] bg-[#ffffff] px-6 py-3 text-center text-[11px] text-[#64707d] dark:border-[#232830] dark:bg-[#13161b] dark:text-[#687382]">
            © {new Date().getFullYear()} Faculté des Sciences de Bizerte · Université de Carthage
          </footer>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
};

export default Layout;

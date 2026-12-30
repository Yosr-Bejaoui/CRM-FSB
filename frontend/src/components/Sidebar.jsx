import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarOff,
  FileText,
  GraduationCap,
  Bell,
  Settings,
  HelpCircle,
  BarChart3,
  Calendar,
  Bot,
  UserCog,
  MapPin,
  BookOpen,
  Book,
  MessageSquareWarning,
  BriefcaseBusiness,
  ClipboardList,
  Shield,
  UserCheck,
  PieChart,
  UserPlus,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getNavForRole, can } from '../config/roles';
import RoleSwitcher from './RoleSwitcher';

const ICONS = {
  '/': LayoutDashboard,
  '/dashboard': LayoutDashboard,
  '/mon-dossier': UserCog,
  '/students': Users,
  '/absences': CalendarOff,
  '/notes': GraduationCap,
  '/documents': FileText,
  '/reclamations': MessageSquareWarning,
  '/stages': BriefcaseBusiness,
  '/alerts': Bell,
  '/analytics': BarChart3,
  '/enseignants': Book,
  '/planning': Calendar,
  '/planning-section': Calendar,
  '/seances': BookOpen,
  '/salles': MapPin,
  '/assistant': Bot,
  '/mon-compte': UserCog,
  '/users': Shield,
  '/forms': ClipboardList,
  '/forms-fill': ClipboardList,
  '/polls': PieChart,
  '/polls-vote': PieChart,
  '/dashboard-builder': LayoutDashboard,
  '/candidates-management': UserPlus,
  '/partner/offers': BriefcaseBusiness,
  '/partner/projects': BookOpen,
  '/partner/interventions': UserCheck,
  '/partner/sponsorship': MessageSquareWarning,
};

const NavItem = ({ item, onNavigate, collapsed }) => {
  const Icon = ICONS[item.path] ?? LayoutDashboard;
  const target = item.path === '/' ? '/app' : `/app${item.path}`;

  return (
    <NavLink
      to={target}
      end={item.path === '/' || item.path === '/dashboard' || item.path === '/mon-dossier'}
      onClick={onNavigate}
      title={collapsed ? item.name : undefined}
      className={({ isActive }) =>
        `group flex items-center rounded-md text-[13px] transition-colors duration-150 ${
          collapsed ? 'justify-center p-2' : 'gap-2.5 px-2.5 py-2'
        } ${
          isActive
            ? 'bg-[#eff1f4] font-semibold text-[#0f1419] dark:bg-[#1e232b] dark:text-[#f1f3f5]'
            : 'font-medium text-[#52606d] hover:bg-[#f4f6f8] hover:text-[#0f1419] dark:text-[#9ca5b0] dark:hover:bg-[#191d24] dark:hover:text-[#f1f3f5]'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={16}
            strokeWidth={isActive ? 2 : 1.7}
            className={`shrink-0 ${
              isActive
                ? 'text-[#1d4ed8] dark:text-[#60a5fa]'
                : 'text-[#7b8794] group-hover:text-[#3e4852] dark:text-[#687382] dark:group-hover:text-[#c5cbd3]'
            }`}
          />
          {!collapsed && <span className="truncate">{item.name}</span>}
        </>
      )}
    </NavLink>
  );
};

const Sidebar = ({ onNavigate, collapsed = false, onToggleCollapse }) => {
  const { role } = useAuth();
  const nav = getNavForRole(role);

  const mainItems = nav.main.filter((item) => can(role, item.permission));
  const secondaryItems = nav.secondary.filter((item) => can(role, item.permission));

  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-e border-[#e2e6eb] bg-[#ffffff] text-[#0f1419] transition-[width] duration-200 dark:border-[#232830] dark:bg-[#13161b] dark:text-[#f1f3f5] ${
        collapsed ? 'w-[64px]' : 'w-[244px]'
      }`}
    >
      {/* Clean brand header */}
      <div
        className={`flex h-14 shrink-0 items-center border-b border-[#e2e6eb] dark:border-[#232830] ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0f1419] text-white dark:bg-[#f1f3f5] dark:text-[#0f1419]">
            <GraduationCap size={15} />
          </div>
          {!collapsed && (
            <p className="font-display truncate text-[14px] font-bold tracking-[-0.02em] text-[#0f1419] dark:text-[#f1f3f5]">
              FSB Portail
            </p>
          )}
        </div>
        {onToggleCollapse && !collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-md p-1 text-[#7b8794] transition-colors hover:bg-[#eff1f4] hover:text-[#0f1419] dark:text-[#687382] dark:hover:bg-[#1e232b] dark:hover:text-[#f1f3f5]"
            aria-label="Réduire la barre latérale"
            title="Réduire"
          >
            <PanelLeftClose size={15} className="rtl:rotate-180" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {onToggleCollapse && collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="mx-auto flex w-full items-center justify-center rounded-md p-2 text-[#7b8794] transition-colors hover:bg-[#eff1f4] hover:text-[#0f1419] dark:text-[#687382] dark:hover:bg-[#1e232b] dark:hover:text-[#f1f3f5]"
            aria-label="Déplier la barre latérale"
            title="Déplier"
          >
            <PanelLeftOpen size={15} className="rtl:rotate-180" />
          </button>
        )}

        <div>
          {!collapsed && (
            <p className="mb-1.5 px-2.5 text-[11px] font-medium text-[#7b8794] dark:text-[#687382]">
              Navigation
            </p>
          )}
          <div className="space-y-0.5">
            {mainItems.map((item) => (
              <NavItem key={item.path} item={item} onNavigate={onNavigate} collapsed={collapsed} />
            ))}
          </div>
        </div>

        {secondaryItems.length > 0 && (
          <div>
            {!collapsed && (
              <p className="mb-1.5 px-2.5 text-[11px] font-medium text-[#7b8794] dark:text-[#687382]">
                Outils
              </p>
            )}
            <div className="space-y-0.5">
              {secondaryItems.map((item) => (
                <NavItem key={item.path} item={item} onNavigate={onNavigate} collapsed={collapsed} />
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-[#e2e6eb] p-2.5 dark:border-[#232830]">
        <div className="space-y-0.5">
          <NavLink
            to="/app/settings"
            onClick={onNavigate}
            title={collapsed ? 'Paramètres' : undefined}
            className={({ isActive }) =>
              `flex items-center rounded-md text-[13px] transition-colors ${
                collapsed ? 'justify-center p-2' : 'gap-2.5 px-2.5 py-2'
              } ${
                isActive
                  ? 'bg-[#eff1f4] font-semibold text-[#0f1419] dark:bg-[#1e232b] dark:text-[#f1f3f5]'
                  : 'font-medium text-[#52606d] hover:bg-[#f4f6f8] hover:text-[#0f1419] dark:text-[#9ca5b0] dark:hover:bg-[#191d24] dark:hover:text-[#f1f3f5]'
              }`
            }
          >
            <Settings size={16} strokeWidth={1.7} className="shrink-0" />
            {!collapsed && <span>Paramètres</span>}
          </NavLink>
          <NavLink
            to="/app/help"
            onClick={onNavigate}
            title={collapsed ? 'Aide' : undefined}
            className={({ isActive }) =>
              `flex items-center rounded-md text-[13px] transition-colors ${
                collapsed ? 'justify-center p-2' : 'gap-2.5 px-2.5 py-2'
              } ${
                isActive
                  ? 'bg-[#eff1f4] font-semibold text-[#0f1419] dark:bg-[#1e232b] dark:text-[#f1f3f5]'
                  : 'font-medium text-[#52606d] hover:bg-[#f4f6f8] hover:text-[#0f1419] dark:text-[#9ca5b0] dark:hover:bg-[#191d24] dark:hover:text-[#f1f3f5]'
              }`
            }
          >
            <HelpCircle size={16} strokeWidth={1.7} className="shrink-0" />
            {!collapsed && <span>Aide</span>}
          </NavLink>
        </div>
        <div className="mt-2 border-t border-[#e2e6eb] pt-2 dark:border-[#232830]">
          <RoleSwitcher collapsed={collapsed} />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

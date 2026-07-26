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
  ChevronRight,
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
  AlertTriangle,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getNavForRole, can, ROLE_LABELS, ROLES } from '../config/roles';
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

const NavItem = ({ item }) => {
  const Icon = ICONS[item.path] ?? LayoutDashboard;

  return (
    <NavLink
      to={`/app${item.path}`}
      end={item.path === '/dashboard' || item.path === '/mon-dossier'}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
          isActive
            ? 'bg-white/10 text-white shadow-sm'
            : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={18} className={isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'} />
          <span className="flex-1">{item.name}</span>
          {isActive && <ChevronRight size={14} className="text-blue-400/70" />}
        </>
      )}
    </NavLink>
  );
};

const Sidebar = () => {
  const { role } = useAuth();
  const nav = getNavForRole(role);

  const mainItems = nav.main.filter((item) => can(role, item.permission));
  const secondaryItems = nav.secondary.filter((item) => can(role, item.permission));

  return (
    <aside className="flex h-full shrink-0 flex-col bg-sidebar text-white" style={{ width: '260px' }}>
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl shadow-lg shadow-blue-500/25"
          style={{ backgroundImage: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
        >
          <GraduationCap size={18} className="text-white" />
        </div>
        <div>
          <h2 className="text-base font-semibold tracking-tight">FSB EduCRM</h2>
          <p className="text-xs text-slate-400">Année 2025–2026</p>
        </div>
      </div>

      <div className="mx-3 mt-4 rounded-lg bg-blue-500/10 px-3 py-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-400">Profil actif</p>
        <p className="text-xs font-medium text-blue-200">{ROLE_LABELS[role]}</p>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Navigation
          </p>
          <div className="space-y-0.5">
            {mainItems.map((item) => (
              <NavItem key={item.path} item={item} />
            ))}
          </div>
        </div>

        {secondaryItems.length > 0 && (
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Ressources
            </p>
            <div className="space-y-0.5">
              {secondaryItems.map((item) => (
                <NavItem key={item.path} item={item} />
              ))}
            </div>
          </div>
        )}
      </nav>

      <div className="border-t border-white/10 p-3">
        {role !== ROLES.ETUDIANT && (
          <>
            <NavLink to="/app/settings" className={({ isActive }) => `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${isActive ? 'bg-white/10 text-white shadow-sm' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}>
              <Settings size={18} />
              Paramètres
            </NavLink>
            <NavLink to="/app/help" className={({ isActive }) => `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${isActive ? 'bg-white/10 text-white shadow-sm' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}>
              <HelpCircle size={18} />
              Aide
            </NavLink>
          </>
        )}
        <div className="mt-2">
          <RoleSwitcher />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

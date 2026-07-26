import { useState } from 'react';
import { ChevronDown, Shield } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ROLE_LABELS, ROLES } from '../config/roles';

const ROLE_EMAILS = {
  [ROLES.ETUDIANT]: 'amira.trabelsi@fsb.tn',
  [ROLES.ENSEIGNANT]: 'karim.benali@fsb.tn',
  [ROLES.ADMIN]: 'admin@fsb.tn',
  [ROLES.AGENT_ADMINISTRATIF]: 'salma.trabelsi@fsb.tn',
  [ROLES.CHEF_DEPARTEMENT]: 'hichem.mansouri@fsb.tn',
  [ROLES.DIRECTION]: 'nadia.gharbi@fsb.tn',
  [ROLES.CANDIDAT]: 'ahmed.bensalah@gmail.com',
};

const RoleSwitcher = () => {
  const { user, switchRole } = useAuth();
  const [open, setOpen] = useState(false);

  const initials = `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 rounded-xl bg-white/5 p-3 transition-colors hover:bg-white/10"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600 text-xs font-bold">
          {initials}
        </div>
        <div className="min-w-0 flex-1 text-left">
          <p className="truncate text-sm font-medium text-white">
            {user.prenom} {user.nom}
          </p>
          <p className="truncate text-xs text-slate-400">{ROLE_LABELS[user.role]}</p>
        </div>
        <ChevronDown size={14} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-xl border border-white/10 bg-slate-800 shadow-xl">
            <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
              <Shield size={14} className="text-blue-400" />
              <span className="text-xs font-medium text-slate-300">Changer de profil (démo)</span>
            </div>
            {Object.values(ROLES).map((role) => (
              <button
                key={role}
                onClick={() => {
                  switchRole(role);
                  setOpen(false);
                }}
                className={`flex w-full flex-col px-3 py-2.5 text-left transition-colors hover:bg-white/5 ${
                  user.role === role ? 'bg-blue-500/10' : ''
                }`}
              >
                <span className="text-sm font-medium text-white">{ROLE_LABELS[role]}</span>
                <span className="text-xs text-slate-400">{ROLE_EMAILS[role] || role}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default RoleSwitcher;

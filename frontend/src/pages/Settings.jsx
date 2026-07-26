import { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Bell,
  Shield,
  User,
  Mail,
  Briefcase,
  Save,
  ChevronRight,
  CheckCircle2,
  BarChart3,
  Monitor,
  Smartphone,
  Globe,
  LogOut,
  Lock,
  Clock,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiGet, apiPost } from '../api/client';
import { ROLE_LABELS, ROLES } from '../config/roles';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';

const MOCK_SESSIONS = [
  { id: 1, device: 'Chrome — Windows', icon: Monitor, ip: '192.168.1.42', lastActive: 'Actif maintenant', current: true },
  { id: 2, device: 'Safari — iPhone', icon: Smartphone, ip: '10.0.0.15', lastActive: 'Il y a 2 heures', current: false },
];

const DEFAULT_NOTIFICATIONS = {
  email: true,
  push: true,
  absences: true,
  notes: false,
  alertes: true,
  messages: true,
};

const Settings = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === ROLES.ADMIN;
  const isDirection = user?.role === ROLES.DIRECTION;
  const isChefDept = user?.role === ROLES.CHEF_DEPARTEMENT;
  const isEnseignant = user?.role === ROLES.ENSEIGNANT;
  const isPartenaire = user?.role === ROLES.PARTENAIRE;

  useEffect(() => {
    if (!user?._id && !user?.id) return;
    const userId = user._id || user.id;
    setLoading(true);
    apiGet(`/dashboard-config/preferences/${userId}`)
      .then((prefs) => {
        if (prefs?.notifications) {
          setNotifications({ ...DEFAULT_NOTIFICATIONS, ...prefs.notifications });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?._id, user?.id]);

  const toggleNotif = (key) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
    setSaved(false);
  };

  const handleSave = async () => {
    const userId = user?._id || user?.id;
    if (!userId) return;
    try {
      await apiPost(`/dashboard-config/preferences/${userId}`, { notifications }, 'PUT');
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setSaved(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paramètres"
        description="Gérez votre profil, vos préférences et les paramètres du système"
      />

      {/* Profile card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <User size={16} className="text-slate-500" />
          Mon profil
        </h2>
        <div className="flex items-start gap-5">
          <Avatar name={`${user?.prenom ?? ''} ${user?.nom ?? ''}`} size="lg" />
          <div className="flex-1 space-y-3">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-slate-500">Nom complet</p>
                <p className="text-sm text-slate-800">{user?.prenom} {user?.nom}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Email</p>
                <p className="flex items-center gap-1.5 text-sm text-slate-800">
                  <Mail size={13} className="text-slate-400" />
                  {user?.email}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Rôle</p>
                <Badge variant="brand">{ROLE_LABELS[user?.role] ?? user?.role}</Badge>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Téléphone</p>
                <p className="text-sm text-slate-800">{user?.telephone || '—'}</p>
              </div>
            </div>
            <Link
              to="/app/mon-compte"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              Modifier mon compte
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Notifications */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Bell size={16} className="text-slate-500" />
            Notifications
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {[
                { key: 'email', label: 'Notifications par email', desc: 'Recevez des résumés quotidiens' },
                { key: 'push', label: 'Notifications push', desc: 'Alertes en temps réel dans le navigateur' },
                { key: 'absences', label: 'Alertes d\'absences', desc: 'Notifié quand de nouvelles absences sont enregistrées' },
                { key: 'notes', label: 'Nouvelles notes', desc: 'Notifié quand des notes sont publiées' },
                { key: 'alertes', label: 'Alertes système', desc: 'Maintenance, mises à jour importantes' },
                { key: 'messages', label: 'Messages internes', desc: 'Messages des autres utilisateurs' },
              ].map(({ key, label, desc }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 p-3 hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{label}</p>
                    <p className="text-xs text-slate-500">{desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifications[key]}
                    onClick={() => toggleNotif(key)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                      notifications[key] ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm ring-0 transition duration-200 ${
                        notifications[key] ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </label>
              ))}
            </div>
          )}
        </section>

        {/* Sessions & Security */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Lock size={16} className="text-slate-500" />
            Sessions & sécurité
          </h2>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-100 p-3">
              <p className="text-xs font-medium text-slate-500">Dernière connexion</p>
              <div className="mt-1 flex items-center gap-2 text-sm text-slate-800">
                <Clock size={14} className="text-slate-400" />
                Aujourd'hui à 09:12 — IP 192.168.1.42
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-slate-500">Sessions actives</p>
              <div className="space-y-2">
                {MOCK_SESSIONS.map((session) => {
                  const Icon = session.icon;
                  return (
                    <div
                      key={session.id}
                      className={`flex items-center justify-between rounded-xl border p-3 ${
                        session.current ? 'border-blue-200 bg-blue-50/50' : 'border-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon size={18} className={session.current ? 'text-blue-500' : 'text-slate-400'} />
                        <div>
                          <p className="text-sm font-medium text-slate-800">{session.device}</p>
                          <p className="text-xs text-slate-500">
                            {session.ip} — {session.lastActive}
                          </p>
                        </div>
                      </div>
                      {session.current ? (
                        <Badge variant="success">Actuelle</Badge>
                      ) : (
                        <button className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors">
                          <LogOut size={12} />
                          Déconnexion
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-800">Double authentification (2FA)</p>
                  <p className="text-xs text-slate-500">Protégez votre compte avec un code supplémentaire</p>
                </div>
                <button
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 bg-slate-200`}
                >
                  <span className="pointer-events-none inline-block h-5 w-5 translate-x-0 rounded-full bg-white shadow-sm ring-0 transition duration-200" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Admin / Direction / Chef sections */}
      {(isAdmin || isDirection || isChefDept || isEnseignant) && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Shield size={16} className="text-slate-500" />
            Accès rapides
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {isAdmin && (
              <>
                <Link to="/app/users" className="flex items-center gap-3 rounded-xl border border-slate-100 p-4 text-sm font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 transition-colors">
                  <User size={18} className="text-slate-400" />
                  Gérer les utilisateurs
                </Link>
                <Link to="/app/students" className="flex items-center gap-3 rounded-xl border border-slate-100 p-4 text-sm font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 transition-colors">
                  <Briefcase size={18} className="text-slate-400" />
                  Gérer les étudiants
                </Link>
              </>
            )}
            {(isAdmin || isDirection) && (
              <Link to="/app/analytics" className="flex items-center gap-3 rounded-xl border border-slate-100 p-4 text-sm font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 transition-colors">
                <BarChart3 size={18} className="text-slate-400" />
                Statistiques
              </Link>
            )}
            {(isAdmin || isChefDept || isEnseignant) && (
              <Link to="/app/alerts" className="flex items-center gap-3 rounded-xl border border-slate-100 p-4 text-sm font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 transition-colors">
                <Bell size={18} className="text-slate-400" />
                Gérer les alertes
              </Link>
            )}
            {isPartenaire && (
              <Link to="/app/partner/offers" className="flex items-center gap-3 rounded-xl border border-slate-100 p-4 text-sm font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 transition-colors">
                <Briefcase size={18} className="text-slate-400" />
                Gérer les offres
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Save button */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors"
        >
          <Save size={16} />
          Enregistrer les préférences
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-emerald-600">
            <CheckCircle2 size={16} />
            Préférences enregistrées
          </span>
        )}
      </div>
    </div>
  );
};

export default Settings;

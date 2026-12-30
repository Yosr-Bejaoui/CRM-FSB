import { useState, useEffect } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import { Search, Plus, Edit2, Trash2, Shield, Mail, Phone, MoreHorizontal, Check, X, Info, Download } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useUI } from '../contexts/UIContext';
import { apiGet, apiPost, apiPut, apiDelete } from '../api/client';
import { downloadCSV } from '../utils/downloadCSV';

const roleColors = {
  ADMIN: 'bg-rose-100 text-rose-800',
  DIRECTION: 'bg-purple-100 text-purple-800',
  CHEF_DEPARTEMENT: 'bg-indigo-100 text-indigo-800',
  AGENT_ADMINISTRATIF: 'bg-emerald-100 text-emerald-800',
  ENSEIGNANT: 'bg-blue-100 text-blue-800',
};

function getDepartment(role) {
  switch ((role || '').toUpperCase()) {
    case 'ADMIN': return 'IT';
    case 'DIRECTION': return 'Direction';
    case 'CHEF_DEPARTEMENT': return 'Informatique';
    case 'AGENT_ADMINISTRATIF': return 'Scolarité';
    case 'ENSEIGNANT': return 'Enseignement';
    default: return '—';
  }
}

const Users = () => {
  const { can } = useAuth();
  const { confirm, toast } = useUI();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentUser, setCurrentUser] = useState(null);
  const [saving, setSaving] = useState(false);

  const canManage = can('users.manage');

  useEffect(() => {
    const load = async () => {
      try {
        const [usersData, studentsData] = await Promise.all([apiGet('/users'), apiGet('/students')]);
        const allUsers = [
          ...(Array.isArray(usersData) ? usersData : []).map(u => ({
            id: u.id || u._id,
            source: 'user',
            nom: u.nom || '',
            prenom: u.prenom || '',
            name: `${u.prenom || ''} ${u.nom || ''}`.trim(),
            email: u.email,
            phone: u.telephone || '—',
            role: (u.role || '').toUpperCase(),
            department: u.departement || getDepartment(u.role),
            status: u.statut === false ? 'Inactif' : 'Actif',
          })),
          ...(Array.isArray(studentsData) ? studentsData : []).map(s => ({
            id: s.id || s._id,
            source: 'student',
            nom: s.nom || '',
            prenom: s.prenom || '',
            name: `${s.prenom || ''} ${s.nom || ''}`.trim(),
            email: s.email,
            phone: s.telephone || '—',
            role: 'ETUDIANT',
            department: s.specialite || '—',
            status: (s.statut || '').toUpperCase() === 'INACTIF' || (s.statut || '').toLowerCase() === 'suspendu' ? 'Inactif' : 'Actif',
          })),
        ];
        setUsers(allUsers);
      } catch (err) {
        console.error('Failed to load users:', err);
        toast(err.message || 'Impossible de charger les utilisateurs', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (!canManage) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-center">
          <Shield size={48} className="mx-auto mb-4 text-slate-300" />
          <h2 className="text-xl font-semibold text-slate-900">Accès refusé</h2>
          <p className="mt-2 text-sm text-slate-500">Vous n'avez pas les permissions nécessaires pour gérer les utilisateurs.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <p className="text-sm text-slate-500">Chargement...</p>
      </div>
    );
  }

  const filtered = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleDelete = async (user) => {
    const ok = await confirm({
      title: 'Désactiver le compte',
      message: `Voulez-vous vraiment désactiver ${user.name} ?`,
      confirmLabel: 'Désactiver',
      danger: true,
    });
    if (!ok) return;
    try {
      if (user.source === 'student') {
        await apiPut(`/students/${user.id}`, { statut: 'INACTIF' });
      } else {
        await apiDelete(`/users/${user.id}`);
      }
      setUsers((prev) => prev.map((u) => (u.id === user.id && u.source === user.source ? { ...u, status: 'Inactif' } : u)));
      toast('Utilisateur désactivé');
    } catch (err) {
      toast(err.message || 'Erreur lors de la désactivation', 'error');
    }
  };

  const handleOpenModal = (mode, user = null) => {
    setModalMode(mode);
    if (mode === 'edit' && user) {
      setCurrentUser(user);
    } else {
      setCurrentUser({ source: 'user', name: '', email: '', phone: '', role: 'ENSEIGNANT', department: 'Informatique', status: 'Actif' });
    }
    setIsModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    const parts = currentUser.name.trim().split(/\s+/);
    const prenom = parts.length > 1 ? parts[0] : currentUser.prenom || '—';
    const nom = parts.length > 1 ? parts.slice(1).join(' ') : parts[0];
    const telephone = currentUser.phone === '—' ? '' : currentUser.phone;
    const isActive = currentUser.status === 'Actif';

    setSaving(true);
    try {
      if (modalMode === 'add') {
        const created = await apiPost('/users', {
          nom,
          prenom,
          email: currentUser.email.trim(),
          telephone,
          role: currentUser.role,
          departement: currentUser.department,
          statut: isActive,
        });
        setUsers((prev) => [
          ...prev,
          {
            id: created.id || created._id,
            source: 'user',
            nom: created.nom,
            prenom: created.prenom,
            name: `${created.prenom} ${created.nom}`.trim(),
            email: created.email,
            phone: created.telephone || '—',
            role: (created.role || '').toUpperCase(),
            department: created.departement || getDepartment(created.role),
            status: created.statut === false ? 'Inactif' : 'Actif',
          },
        ]);
        toast('Utilisateur créé avec succès');
      } else if (currentUser.source === 'student') {
        await apiPut(`/students/${currentUser.id}`, {
          nom,
          prenom,
          email: currentUser.email.trim(),
          telephone,
          specialite: currentUser.department,
          statut: isActive ? 'ACTIF' : 'INACTIF',
        });
        setUsers((prev) => prev.map((u) => (u.id === currentUser.id && u.source === 'student' ? { ...currentUser, nom, prenom } : u)));
        toast('Étudiant mis à jour');
      } else {
        await apiPut(`/users/${currentUser.id}`, {
          nom,
          prenom,
          email: currentUser.email.trim(),
          telephone,
          role: currentUser.role,
          departement: currentUser.department,
          statut: isActive,
        });
        setUsers((prev) => prev.map((u) => (u.id === currentUser.id && u.source === 'user' ? { ...currentUser, nom, prenom } : u)));
        toast('Utilisateur mis à jour');
      }
      setIsModalOpen(false);
    } catch (err) {
      toast(err.message || "Erreur lors de l'enregistrement", 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const headers = ['Nom', 'Email', 'Téléphone', 'Rôle', 'Département', 'Statut'];
    const rows = filtered.map(u => [u.name, u.email, u.phone, u.role, u.department, u.status]);
    downloadCSV(headers, rows, `utilisateurs_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion des Utilisateurs"
        description="Gérez les comptes du personnel administratif et enseignant"
        actions={
          <div className="flex gap-2">
            <button onClick={handleExport} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
              <Download size={16} />
              Exporter
            </button>
            <button onClick={() => handleOpenModal('add')} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
              <Plus size={16} />
              Nouvel utilisateur
            </button>
          </div>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-md flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, email..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">Tous les rôles</option>
              <option value="ADMIN">Admin</option>
              <option value="DIRECTION">Direction</option>
              <option value="CHEF_DEPARTEMENT">Chef de Département</option>
              <option value="AGENT_ADMINISTRATIF">Scolarité</option>
              <option value="ENSEIGNANT">Enseignant</option>
              <option value="ETUDIANT">Étudiant</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80">
              <tr className="border-b border-slate-100">
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Utilisateur</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Contact</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Rôle</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Département</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u.id} className="group hover:bg-blue-50/30">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} size="sm" />
                      <span className="font-medium text-slate-900">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Mail size={12} className="text-slate-400" />
                        <span className="text-xs">{u.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Phone size={12} className="text-slate-400" />
                        <span className="text-xs">{u.phone}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${roleColors[u.role] || 'bg-slate-100 text-slate-800'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{u.department}</td>
                  <td className="px-6 py-4">
                    <Badge variant={u.status === 'Actif' ? 'success' : 'neutral'}>{u.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                      <button onClick={() => handleOpenModal('edit', u)} className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50" title="Modifier">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(u)} disabled={u.status === 'Inactif'} className={`rounded-lg p-1.5 ${u.status === 'Inactif' ? 'text-slate-300 cursor-not-allowed' : 'text-rose-600 hover:bg-rose-50'}`} title="Désactiver">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-500">Aucun utilisateur trouvé.</div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl overflow-hidden animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-lg font-semibold text-slate-900">
                {modalMode === 'add' ? 'Ajouter un utilisateur' : 'Modifier l\'utilisateur'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nom complet</label>
                <input required type="text" value={currentUser.name} onChange={e => setCurrentUser({...currentUser, name: e.target.value})} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email professionnel</label>
                <input required type="email" value={currentUser.email} onChange={e => setCurrentUser({...currentUser, email: e.target.value})} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Téléphone</label>
                  <input type="text" value={currentUser.phone} onChange={e => setCurrentUser({...currentUser, phone: e.target.value})} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Statut</label>
                  <select value={currentUser.status} onChange={e => setCurrentUser({...currentUser, status: e.target.value})} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
                    <option value="Actif">Actif</option>
                    <option value="Inactif">Inactif</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Rôle système</label>
                  <select value={currentUser.role} onChange={e => setCurrentUser({...currentUser, role: e.target.value})} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
                    <option value="ADMIN">Admin</option>
                    <option value="DIRECTION">Direction</option>
                    <option value="CHEF_DEPARTEMENT">Chef de Dép.</option>
                    <option value="AGENT_ADMINISTRATIF">Scolarité</option>
                    <option value="ENSEIGNANT">Enseignant</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Département</label>
                  <input type="text" value={currentUser.department} onChange={e => setCurrentUser({...currentUser, department: e.target.value})} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                </div>
              </div>

              {modalMode === 'add' && (
                <div className="mt-4 rounded-lg bg-blue-50 p-3 text-xs text-blue-700 border border-blue-100 flex gap-2">
                  <Info size={16} className="shrink-0" />
                  <span>Un email contenant un lien de création de mot de passe sera envoyé à l'utilisateur.</span>
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
                  <Check size={16} />
                  {saving ? 'Enregistrement…' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;

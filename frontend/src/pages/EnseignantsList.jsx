import { useState, useEffect } from 'react';
import { useApi } from '../hooks/useApi';
import { useUI } from '../contexts/UIContext';
import PageHeader from '../components/ui/PageHeader';
import { Plus, Edit2, Trash2, Mail, Phone, Book } from 'lucide-react';
import Badge from '../components/ui/Badge';

const emptyForm = { nom: '', prenom: '', email: '', motDePasse: '', grade: '', chargeHoraire: '', telephone: '' };

export default function EnseignantsList() {
  const api = useApi();
  const { toast, confirm } = useUI();
  const [enseignants, setEnseignants] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchEnseignants = async () => {
    try {
      const data = await api.get('/api/enseignants');
      if (Array.isArray(data)) setEnseignants(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchEnseignants();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (e) => {
    setEditing(e);
    setForm({ ...e, motDePasse: '' }); // Don't pre-fill password for security/simplicity
    setModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        await api.patch(`/api/enseignants/${editing._id}`, form);
        toast('Enseignant mis à jour');
      } else {
        await api.post('/api/enseignants', form);
        toast('Enseignant ajouté');
      }
      setModalOpen(false);
      fetchEnseignants();
    } catch (e) {
      toast('Erreur : ' + e.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    const ok = await confirm({
      title: 'Supprimer l’enseignant',
      message: 'Voulez-vous vraiment supprimer cet enseignant ?',
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/api/enseignants/${id}`);
      toast('Enseignant supprimé');
      fetchEnseignants();
    } catch (e) {
      toast('Erreur : ' + e.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion des Enseignants"
        description="Ajouter, modifier ou supprimer des comptes enseignants"
        actions={
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            Ajouter enseignant
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80">
            <tr>
              <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Enseignant</th>
              <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Contact</th>
              <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Grade & Charge</th>
              <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
              <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {enseignants.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center">
                    <Book size={32} className="mb-3 text-slate-300" />
                    Aucun enseignant trouvé.
                  </div>
                </td>
              </tr>
            ) : (
              enseignants.map(ens => (
                <tr key={ens._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-800">{ens.nom} {ens.prenom}</p>
                  </td>
                  <td className="px-6 py-4 space-y-1">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Mail size={14} />
                      <span className="text-xs">{ens.email}</span>
                    </div>
                    {ens.telephone && (
                      <div className="flex items-center gap-2 text-slate-500">
                        <Phone size={14} />
                        <span className="text-xs">{ens.telephone}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-700">{ens.grade}</p>
                    <p className="text-xs text-slate-500">{ens.chargeHoraire ? `${ens.chargeHoraire}h / semaine` : '—'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={ens.statut ? 'success' : 'neutral'}>
                      {ens.statut ? 'Actif' : 'Inactif'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(ens)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-blue-600 transition-colors shadow-sm border border-transparent hover:border-slate-200"
                        title="Modifier"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(ens._id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-rose-600 transition-colors shadow-sm border border-transparent hover:border-slate-200"
                        title="Supprimer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">
                {editing ? 'Modifier l\'enseignant' : 'Ajouter un enseignant'}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Nom"
                  value={form.nom}
                  onChange={e => setForm({ ...form, nom: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
                <input
                  type="text"
                  placeholder="Prénom"
                  value={form.prenom}
                  onChange={e => setForm({ ...form, prenom: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
                <input
                  type="password"
                  placeholder="Mot de passe"
                  value={form.motDePasse}
                  onChange={e => setForm({ ...form, motDePasse: e.target.value })}
                  className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
                <input
                  type="text"
                  placeholder="Grade (ex: Maître de conférences)"
                  value={form.grade}
                  onChange={e => setForm({ ...form, grade: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
                <input
                  type="text"
                  placeholder="Téléphone"
                  value={form.telephone}
                  onChange={e => setForm({ ...form, telephone: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
                <input
                  type="number"
                  placeholder="Charge horaire"
                  value={form.chargeHoraire}
                  onChange={e => setForm({ ...form, chargeHoraire: e.target.value })}
                  className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={handleSave}
                  disabled={!form.nom || !form.prenom || !form.email}
                  className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {editing ? 'Mettre à jour' : 'Enregistrer'}
                </button>
                <button
                  onClick={() => setModalOpen(false)}
                  className="flex-1 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

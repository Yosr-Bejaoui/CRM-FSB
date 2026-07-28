import { useState, useEffect } from 'react';
import { apiGet, apiPost, apiPut, apiDelete } from '../../api/client';

const toast = {
  success: (message) => console.log(message),
  error: (message) => console.error(message),
};

export default function EnseignantsPage() {
  const [enseignants, setEnseignants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    specialite: '',
    departement: '',
  });

  const fetchEnseignants = async () => {
    try {
      setLoading(true);
      const data = await apiGet('/enseignants');
      setEnseignants(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEnseignants(); }, []);

  const resetForm = () => {
    setForm({ nom: '', prenom: '', email: '', telephone: '', specialite: '', departement: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (ens) => {
    setForm({
      nom: ens.nom || '',
      prenom: ens.prenom || '',
      email: ens.email || '',
      telephone: ens.telephone || '',
      specialite: ens.specialite || '',
      departement: ens.departement || '',
    });
    setEditingId(ens._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cet enseignant ?")) return;
    try {
      await apiDelete(`/enseignants/${id}`);
      toast.success('Enseignant supprimé');
      fetchEnseignants();
    } catch (err) {
      toast.error(err.message || 'Erreur lors de la suppression');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nom || !form.prenom || !form.email) {
      toast.error('Les champs nom, prenom et email sont requis');
      return;
    }
    try {
      setSubmitting(true);
      if (editingId) {
        await apiPut(`/enseignants/${editingId}`, form);
        toast.success('Enseignant modifie');
      } else {
        await apiPost('/enseignants', form);
        toast.success('Enseignant cree');
      }
      resetForm();
      fetchEnseignants();
    } catch (err) {
      toast.error(err.message || 'Erreur');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <p className="text-sm text-slate-500">Chargement des enseignants...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Enseignants</h1>
          <p className="text-sm text-slate-500">Gestion du corps enseignant</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          + Nouvel enseignant
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">{editingId ? 'Modifier' : 'Nouvel enseignant'}</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Nom *</label>
              <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Prenom *</label>
              <input value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Email *</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Telephone</label>
              <input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Specialite</label>
              <input value={form.specialite} onChange={(e) => setForm({ ...form, specialite: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Departement</label>
              <input value={form.departement} onChange={(e) => setForm({ ...form, departement: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={resetForm} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Annuler</button>
            <button type="submit" disabled={submitting} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
              {submitting ? '...' : editingId ? 'Modifier' : 'Creer'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Nom</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Prenom</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Email</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Telephone</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Specialite</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enseignants.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500">Aucun enseignant</td></tr>
              ) : (
                enseignants.map((ens) => (
                  <tr key={ens._id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">{ens.nom}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{ens.prenom}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{ens.email}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{ens.telephone || '—'}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{ens.specialite || '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => handleEdit(ens)} className="mr-2 text-xs text-blue-600 hover:underline">Modifier</button>
                      <button onClick={() => handleDelete(ens._id)} className="text-xs text-rose-600 hover:underline">Supprimer</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

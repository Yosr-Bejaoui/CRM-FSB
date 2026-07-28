import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { apiGet, apiPost, apiPut, apiDelete } from '../../api/client';

export default function GroupesPage() {
  const [groupes, setGroupes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    nom: '',
    niveau: '',
    specialite: '',
    anneeUniversitaire: '',
    capacite: '',
  });

  const fetchGroupes = async () => {
    try {
      setLoading(true);
      const data = await apiGet('/groupes');
      setGroupes(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGroupes(); }, []);

  const resetForm = () => {
    setForm({ nom: '', niveau: '', specialite: '', anneeUniversitaire: '', capacite: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (g) => {
    setForm({
      nom: g.nom || '',
      niveau: g.niveau || '',
      specialite: g.specialite || '',
      anneeUniversitaire: g.anneeUniversitaire || '',
      capacite: g.capacite || '',
    });
    setEditingId(g._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce groupe ?')) return;
    try {
      await apiDelete(`/groupes/${id}`);
      toast.success('Groupe supprimé');
      fetchGroupes();
    } catch (err) {
      toast.error(err.message || 'Erreur lors de la suppression');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nom) {
      toast.error('Le nom est requis');
      return;
    }
    try {
      setSubmitting(true);
      const payload = { ...form, capacite: form.capacite ? Number(form.capacite) : undefined };
      if (editingId) {
        await apiPut(`/groupes/${editingId}`, payload);
        toast.success('Groupe modifié');
      } else {
        await apiPost('/groupes', payload);
        toast.success('Groupe créé');
      }
      resetForm();
      fetchGroupes();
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
          <p className="text-sm text-slate-500">Chargement des groupes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Groupes</h1>
          <p className="text-sm text-slate-500">Gestion des groupes et filières</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          + Nouveau groupe
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">{editingId ? 'Modifier le groupe' : 'Nouveau groupe'}</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Nom *</label>
              <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Niveau</label>
              <input value={form.niveau} onChange={(e) => setForm({ ...form, niveau: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Spécialité</label>
              <input value={form.specialite} onChange={(e) => setForm({ ...form, specialite: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Année universitaire</label>
              <input value={form.anneeUniversitaire} onChange={(e) => setForm({ ...form, anneeUniversitaire: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" placeholder="2025-2026" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Capacité</label>
              <input type="number" value={form.capacite} onChange={(e) => setForm({ ...form, capacite: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={resetForm} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Annuler</button>
            <button type="submit" disabled={submitting} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
              {submitting ? '...' : editingId ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groupes.length === 0 ? (
          <div className="col-span-full rounded-xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">
            Aucun groupe trouvé
          </div>
        ) : (
          groupes.map((g) => (
            <div key={g._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{g.nom}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{g.niveau || '—'} · {g.specialite || '—'}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{g.anneeUniversitaire || '—'}</p>
                </div>
                {g.capacite && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {g.capacite} places
                  </span>
                )}
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => handleEdit(g)} className="text-xs text-blue-600 hover:underline">Modifier</button>
                <button onClick={() => handleDelete(g._id)} className="text-xs text-rose-600 hover:underline">Supprimer</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

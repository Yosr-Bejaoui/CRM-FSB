import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { apiGet, apiPost, apiPut, apiDelete } from '../../api/client';

export default function CoursPage() {
  const [cours, setCours] = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    intitule: '',
    code: '',
    coefficient: '',
    heures: '',
    specialite: '',
    enseignantId: '',
    groupeIds: [],
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [coursData, ensData, grpData] = await Promise.all([
        apiGet('/cours'),
        apiGet('/enseignants'),
        apiGet('/groupes'),
      ]);
      setCours(Array.isArray(coursData) ? coursData : []);
      setEnseignants(Array.isArray(ensData) ? ensData : []);
      setGroups(Array.isArray(grpData) ? grpData : []);
    } catch {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const resetForm = () => {
    setForm({ intitule: '', code: '', coefficient: '', heures: '', specialite: '', enseignantId: '', groupeIds: [] });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (c) => {
    setForm({
      intitule: c.intitule || '',
      code: c.code || '',
      coefficient: c.coefficient || '',
      heures: c.heures || '',
      specialite: c.specialite || '',
      enseignantId: c.enseignantId?._id || c.enseignantId || '',
      groupeIds: c.groupeIds?.map((g) => g._id || g) || [],
    });
    setEditingId(c._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce cours ?')) return;
    try {
      await apiDelete(`/cours/${id}`);
      toast.success('Cours supprimé');
      fetchData();
    } catch (err) {
      toast.error(err.message || 'Erreur lors de la suppression');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.intitule) {
      toast.error("L'intitulé est requis");
      return;
    }
    try {
      setSubmitting(true);
      const payload = { ...form, coefficient: form.coefficient ? Number(form.coefficient) : undefined, heures: form.heures ? Number(form.heures) : undefined };
      if (editingId) {
        await apiPut(`/cours/${editingId}`, payload);
        toast.success('Cours modifié');
      } else {
        await apiPost('/cours', payload);
        toast.success('Cours créé');
      }
      resetForm();
      fetchData();
    } catch (err) {
      toast.error(err.message || 'Erreur');
    } finally {
      setSubmitting(false);
    }
  };

  const getEnseignantName = (c) => {
    if (c.enseignantId?.nom && c.enseignantId?.prenom) return `${c.enseignantId.prenom} ${c.enseignantId.nom}`;
    const e = enseignants.find((en) => en._id === (c.enseignantId?._id || c.enseignantId));
    return e ? `${e.prenom} ${e.nom}` : '—';
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <p className="text-sm text-slate-500">Chargement des cours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cours</h1>
          <p className="text-sm text-slate-500">Gestion des cours et matières</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          + Nouveau cours
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">{editingId ? 'Modifier le cours' : 'Nouveau cours'}</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Intitulé *</label>
              <input value={form.intitule} onChange={(e) => setForm({ ...form, intitule: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Code</label>
              <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Spécialité</label>
              <input value={form.specialite} onChange={(e) => setForm({ ...form, specialite: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Coefficient</label>
              <input type="number" value={form.coefficient} onChange={(e) => setForm({ ...form, coefficient: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Heures</label>
              <input type="number" value={form.heures} onChange={(e) => setForm({ ...form, heures: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Enseignant</label>
              <select value={form.enseignantId} onChange={(e) => setForm({ ...form, enseignantId: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500">
                <option value="">—</option>
                {enseignants.map((en) => <option key={en._id} value={en._id}>{en.prenom} {en.nom}</option>)}
              </select>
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

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Intitulé</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Code</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Enseignant</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Coeff.</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Heures</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cours.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500">Aucun cours</td></tr>
              ) : (
                cours.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">{c.intitule}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{c.code || '—'}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{getEnseignantName(c)}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{c.coefficient ?? '—'}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{c.heures ?? '—'}h</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => handleEdit(c)} className="mr-2 text-xs text-blue-600 hover:underline">Modifier</button>
                      <button onClick={() => handleDelete(c._id)} className="text-xs text-rose-600 hover:underline">Supprimer</button>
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

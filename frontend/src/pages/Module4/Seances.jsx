import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../contexts/UIContext';
import { Plus, Trash2, Calendar, Clock } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import { TEACHERS } from '../../data/mockData';

const typeColor = { Cours: 'brand', TD: 'warning', TP: 'success' };

export default function Seances() {
  const api = useApi();
  const { user } = useAuth();
  const { toast, confirm } = useUI();
  const [seances, setSeances] = useState([]);
  const [groupes, setGroupes] = useState(['GL-31', 'GL-32', 'CI1']); // Mocked groups for demo
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ intitule: '', type: 'Cours', dateHeure: '', duree: '', groupeId: '' });

  // Get current teacher
  const teacher = TEACHERS.find(t => t.nom === user.nom && t.prenom === user.prenom) ?? TEACHERS[1];

  const fetchSeances = async () => {
    try {
      const data = await api.get(`/api/cours?enseignantId=${teacher.id}`);
      if (Array.isArray(data)) setSeances(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchSeances();
  }, [teacher.id]);

  const handleSave = async () => {
    try {
      await api.post('/api/cours', { ...form, enseignantId: teacher.id });
      toast('Séance ajoutée');
      setModalOpen(false);
      fetchSeances();
      setForm({ intitule: '', type: 'Cours', dateHeure: '', duree: '', groupeId: '' });
    } catch (e) {
      toast('Erreur : ' + e.message, 'error');
    }
  };

  const handleDelete = async (coursId) => {
    const ok = await confirm({
      title: 'Supprimer la séance',
      message: 'Voulez-vous vraiment supprimer cette séance ?',
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/api/cours/${coursId}`);
      toast('Séance supprimée');
      fetchSeances();
    } catch (e) {
      toast('Erreur : ' + e.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mes Séances"
        description="Gérez vos cours, TD et TP"
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            Ajouter séance
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {seances.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500">
            <Calendar size={32} className="mx-auto mb-3 text-slate-300" />
            <p>Aucune séance planifiée.</p>
          </div>
        ) : (
          seances.map(s => (
            <div key={s._id} className="relative rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
              <div className="mb-3 flex items-start justify-between">
                <Badge variant={typeColor[s.type] ?? 'neutral'}>{s.type}</Badge>
                <button
                  onClick={() => handleDelete(s._id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <h3 className="mb-1 font-semibold text-slate-900">{s.intitule}</h3>
              <div className="space-y-1 mt-3">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Calendar size={14} />
                  <span>{new Date(s.dateHeure).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock size={14} />
                  <span>{s.duree} min</span>
                </div>
                {s.groupeId && (
                  <div className="mt-2 inline-flex rounded-lg bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 border border-slate-100">
                    Groupe: {s.groupeId}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">Ajouter une séance</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Intitulé (ex: Algorithmique Avancée)"
                  value={form.intitule}
                  onChange={e => setForm({ ...form, intitule: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                />
                <select
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                >
                  <option value="Cours">Cours</option>
                  <option value="TD">TD</option>
                  <option value="TP">TP</option>
                </select>
                <input
                  type="datetime-local"
                  value={form.dateHeure}
                  onChange={e => setForm({ ...form, dateHeure: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
                <input
                  type="number"
                  placeholder="Durée (en minutes, ex: 90)"
                  value={form.duree}
                  onChange={e => setForm({ ...form, duree: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                />
                <select
                  value={form.groupeId}
                  onChange={e => setForm({ ...form, groupeId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
                >
                  <option value="">Sélectionner un groupe</option>
                  {groupes.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={handleSave}
                    disabled={!form.intitule || !form.dateHeure}
                    className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Enregistrer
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
          </div>
        </>
      )}
    </div>
  );
}

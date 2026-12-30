import { useState, useEffect } from 'react';
import {
  ClipboardList, Plus, Trash2, GripVertical, ChevronDown, ChevronUp,
  Save, Send, BarChart3, X, Eye, Star, CircleDot, CheckSquare, AlignLeft,
  Download,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useUI } from '../contexts/UIContext';
import { apiGet, apiPost } from '../api/client';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { downloadCSV } from '../utils/downloadCSV';

const QUESTION_TYPES = [
  { type: 'single', label: 'Choix unique', icon: CircleDot },
  { type: 'multiple', label: 'Choix multiple', icon: CheckSquare },
  { type: 'text', label: 'Réponse libre', icon: AlignLeft },
  { type: 'rating', label: 'Évaluation (1-5)', icon: Star },
];

const CIBLES = [
  { value: 'etudiant', label: 'Étudiants' },
  { value: 'enseignant', label: 'Enseignants' },
  { value: 'tous', label: 'Tous' },
];

const emptyQuestion = () => ({
  id: crypto.randomUUID(),
  text: '',
  type: 'single',
  options: ['Oui', 'Non'],
  required: true,
});

const PollBuilder = () => {
  const { user } = useAuth();
  const { toast, confirm } = useUI();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [editingPoll, setEditingPoll] = useState(null);
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [cible, setCible] = useState('tous');
  const [anonymous, setAnonymous] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [expandedQ, setExpandedQ] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => { loadPolls(); }, []);

  const loadPolls = async () => {
    setLoading(true);
    try {
      const data = await apiGet('/polls');
      setPolls(Array.isArray(data) ? data : []);
    } catch { setPolls([]); } finally { setLoading(false); }
  };

  const startNew = () => {
    setEditingPoll(null);
    setTitre('');
    setDescription('');
    setCible('tous');
    setAnonymous(true);
    setQuestions([emptyQuestion()]);
    setView('edit');
  };

  const startEdit = (poll) => {
    setEditingPoll(poll);
    setTitre(poll.titre);
    setDescription(poll.description || '');
    setCible(poll.cible);
    setAnonymous(poll.anonymous);
    setQuestions(poll.questions.map((q) => ({ ...q, id: q.id || crypto.randomUUID() })));
    setView('edit');
  };

  const addQuestion = (type) => {
    const q = { ...emptyQuestion(), type };
    if (['single', 'multiple'].includes(type)) q.options = ['Option 1', 'Option 2'];
    else q.options = [];
    setQuestions([...questions, q]);
    setExpandedQ(q.id);
  };

  const updateQuestion = (id, updates) => {
    setQuestions(questions.map((q) => q.id === id ? { ...q, ...updates } : q));
  };

  const removeQuestion = (id) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const moveQuestion = (id, dir) => {
    const idx = questions.findIndex((q) => q.id === id);
    if (idx < 0) return;
    const arr = [...questions];
    const swap = idx + dir;
    if (swap < 0 || swap >= arr.length) return;
    [arr[idx], arr[swap]] = [arr[swap], arr[idx]];
    setQuestions(arr);
  };

  const savePoll = async () => {
    if (!titre.trim()) return;
    const payload = {
      titre: titre.trim(),
      description: description.trim(),
      cible,
      anonymous,
      questions: questions.map(({ id, ...rest }) => rest),
      createdBy: user?.email,
      statut: editingPoll?.statut || 'brouillon',
    };
    try {
      if (editingPoll) {
        await apiPost(`/polls/${editingPoll._id}`, payload, 'PUT');
      } else {
        await apiPost('/polls', payload);
      }
      setView('list');
      loadPolls();
    } catch { /* silent */ }
  };

  const activatePoll = async (poll) => {
    try { await apiPost(`/polls/${poll._id}`, { statut: 'actif' }, 'PUT'); loadPolls(); } catch {}
  };

  const closePoll = async (poll) => {
    try { await apiPost(`/polls/${poll._id}`, { statut: 'ferme' }, 'PUT'); loadPolls(); } catch {}
  };

  const deletePoll = async (poll) => {
    const ok = await confirm({
      title: 'Supprimer le sondage',
      message: `Voulez-vous vraiment supprimer « ${poll.titre} » ?`,
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    try {
      await apiPost(`/polls/${poll._id}`, {}, 'DELETE');
      toast('Sondage supprimé');
      loadPolls();
    } catch (err) {
      toast(err.message || 'Erreur lors de la suppression', 'error');
    }
  };

  const viewStats = async (poll) => {
    try { const data = await apiGet(`/polls/${poll._id}/stats`); setStats(data); setView('stats'); } catch {}
  };

  const statutBadge = (s) => {
    const m = { brouillon: 'neutral', actif: 'success', ferme: 'danger' };
    const l = { brouillon: 'Brouillon', actif: 'Actif', ferme: 'Fermé' };
    return <Badge variant={m[s] || 'neutral'}>{l[s] || s}</Badge>;
  };

  if (view === 'stats' && stats) {
    const handleExportStats = () => {
      const headers = ['Question', 'Type', 'Total réponses', 'Valeurs'];
      const rows = stats.questionStats.map(qs => {
        const values = qs.counts
          ? Object.entries(qs.counts).map(([k, v]) => `${k}: ${v}`).join('; ')
          : qs.average !== undefined
          ? `Moyenne: ${qs.average}/5`
          : '';
        return [qs.text, qs.type, qs.total, values];
      });
      downloadCSV(headers, rows, `stats_sondage_${stats.titre.replace(/\s+/g, '_')}.csv`);
    };

    return (
      <div className="space-y-6">
        <PageHeader
          title={`Statistiques — ${stats.titre}`}
          description={`${stats.totalResponses} réponse(s) — ${stats.cible}`}
          actions={
            <div className="flex gap-2">
              <button onClick={handleExportStats} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <Download size={16} />
                Exporter CSV
              </button>
              <button onClick={() => { setStats(null); setView('list'); }} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Retour</button>
            </div>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stats.questionStats.map((qs, i) => (
            <div key={i} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <p className="mb-1 text-xs text-slate-500">Question {i + 1}</p>
              <p className="mb-3 text-sm font-semibold text-slate-900">{qs.text}</p>
              <p className="mb-2 text-xs text-slate-500">{qs.total} réponse(s)</p>
              {qs.counts && (
                <div className="space-y-2">
                  {Object.entries(qs.counts).sort((a, b) => b[1] - a[1]).map(([val, count]) => (
                    <div key={val}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-slate-600">{val}</span>
                        <span className="font-medium text-slate-800">{count}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-blue-500" style={{ width: `${(count / qs.total) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {qs.average !== undefined && (
                <div className="flex items-center gap-2">
                  <Star size={16} className="text-amber-500" />
                  <span className="text-2xl font-bold text-slate-900">{qs.average}</span>
                  <span className="text-xs text-slate-500">/ 5</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'edit') {
    return (
      <div className="space-y-6">
        <PageHeader
          title={editingPoll ? 'Modifier le sondage' : 'Nouveau sondage'}
          actions={<button onClick={() => setView('list')} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Annuler</button>}
        />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-sm font-semibold text-slate-900">Informations générales</h2>
              <div className="space-y-4">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-500">Titre *</span>
                  <input value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="Ex: Enquête de satisfaction" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-500">Description</span>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Description optionnelle" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-500">Cible</span>
                    <select value={cible} onChange={(e) => setCible(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500">
                      {CIBLES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </label>
                  <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-2.5">
                    <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="rounded" />
                    <div>
                      <p className="text-sm font-medium text-slate-800">Anonyme</p>
                      <p className="text-xs text-slate-500">Les réponses ne sont pas attribuées</p>
                    </div>
                  </label>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Questions ({questions.length})</h2>
              </div>
              <div className="space-y-3">
                {questions.map((q, idx) => (
                  <div key={q.id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col gap-0.5">
                        <button onClick={() => moveQuestion(q.id, -1)} disabled={idx === 0} className="text-slate-400 hover:text-slate-600 disabled:opacity-30"><ChevronUp size={14} /></button>
                        <button onClick={() => moveQuestion(q.id, 1)} disabled={idx === questions.length - 1} className="text-slate-400 hover:text-slate-600 disabled:opacity-30"><ChevronDown size={14} /></button>
                      </div>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">{idx + 1}</span>
                      <input value={q.text} onChange={(e) => updateQuestion(q.id, { text: e.target.value })} placeholder="Texte de la question" className="flex-1 bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400" />
                      <select value={q.type} onChange={(e) => updateQuestion(q.id, { type: e.target.value, options: ['single', 'multiple'].includes(e.target.value) ? (q.options.length ? q.options : ['Option 1', 'Option 2']) : [] })} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs outline-none">
                        {QUESTION_TYPES.map((qt) => <option key={qt.type} value={qt.type}>{qt.label}</option>)}
                      </select>
                      <label className="flex items-center gap-1 text-xs text-slate-500">
                        <input type="checkbox" checked={q.required} onChange={(e) => updateQuestion(q.id, { required: e.target.checked })} className="rounded" />
                        Obligatoire
                      </label>
                      <button onClick={() => removeQuestion(q.id)} className="text-slate-400 hover:text-rose-500"><Trash2 size={14} /></button>
                    </div>
                    {expandedQ === q.id && (
                      <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                        {['single', 'multiple'].includes(q.type) && (
                          <div className="space-y-1.5">
                            <p className="text-xs font-medium text-slate-500">Options</p>
                            {q.options.map((opt, oi) => (
                              <div key={oi} className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full border-2 border-slate-300" />
                                <input value={opt} onChange={(e) => { const opts = [...q.options]; opts[oi] = e.target.value; updateQuestion(q.id, { options: opts }); }} className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-blue-500" />
                                <button onClick={() => updateQuestion(q.id, { options: q.options.filter((_, i) => i !== oi) })} className="text-slate-400 hover:text-rose-500"><X size={12} /></button>
                              </div>
                            ))}
                            <button onClick={() => updateQuestion(q.id, { options: [...q.options, `Option ${q.options.length + 1}`] })} className="text-xs font-medium text-blue-600 hover:text-blue-800">+ Ajouter une option</button>
                          </div>
                        )}
                        {q.type === 'rating' && (
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={20} className="text-slate-300" />)}
                          </div>
                        )}
                      </div>
                    )}
                    <button onClick={() => setExpandedQ(expandedQ === q.id ? null : q.id)} className="mt-2 text-xs text-slate-400 hover:text-slate-600">
                      {expandedQ === q.id ? 'Réduire' : 'Configurer'}
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {QUESTION_TYPES.map((qt) => {
                  const Icon = qt.icon;
                  return (
                    <button key={qt.type} onClick={() => addQuestion(qt.type)} className="flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-colors">
                      <Icon size={13} />
                      {qt.label}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <div className="space-y-4">
            <button onClick={savePoll} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
              <Save size={16} />
              Enregistrer
            </button>
            {editingPoll && editingPoll.statut === 'brouillon' && (
              <button onClick={async () => { await activatePoll(editingPoll); setView('list'); }} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
                <Send size={16} />
                Activer
              </button>
            )}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <p className="mb-2 text-xs font-medium text-slate-500">Aperçu</p>
              <div className="space-y-2">
                {questions.length === 0 && <p className="text-xs text-slate-400">Aucune question</p>}
                {questions.map((q, i) => (
                  <div key={q.id} className="flex items-start gap-2 text-xs text-slate-600">
                    <span className="mt-0.5 font-bold text-slate-400">{i + 1}.</span>
                    <div>
                      <span>{q.text || 'Question sans texte'}</span>
                      <span className="ml-1 text-slate-400">({QUESTION_TYPES.find((t) => t.type === q.type)?.label})</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sondages"
        description="Créez et gérez les sondages pour étudiants et enseignants"
        actions={
          <button onClick={startNew} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
            <Plus size={16} />
            Nouveau sondage
          </button>
        }
      />
      {loading ? (
        <div className="text-sm text-slate-500">Chargement...</div>
      ) : polls.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm">
          <ClipboardList size={32} className="mx-auto mb-3 text-slate-300" />
          <p className="text-sm text-slate-500">Aucun sondage créé</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {polls.map((poll) => (
            <div key={poll._id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-900">{poll.titre}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{poll.questions?.length || 0} question(s) — {poll.responses?.length || 0} réponse(s)</p>
                </div>
                {statutBadge(poll.statut)}
              </div>
              <div className="mb-3 flex flex-wrap gap-1.5">
                <Badge variant="brand">{CIBLES.find((c) => c.value === poll.cible)?.label || poll.cible}</Badge>
                {poll.anonymous && <Badge variant="neutral">Anonyme</Badge>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(poll)} className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">Modifier</button>
                {poll.statut === 'brouillon' && (
                  <button onClick={() => activatePoll(poll)} className="flex-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">Activer</button>
                )}
                {poll.statut === 'actif' && (
                  <button onClick={() => closePoll(poll)} className="flex-1 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-100">Fermer</button>
                )}
                <button onClick={() => viewStats(poll)} className="rounded-lg bg-blue-50 px-2 py-1.5 text-blue-600 hover:bg-blue-100"><BarChart3 size={14} /></button>
                <button onClick={() => deletePoll(poll)} className="rounded-lg bg-rose-50 px-2 py-1.5 text-rose-600 hover:bg-rose-100"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PollBuilder;

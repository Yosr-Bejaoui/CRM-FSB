import { useState, useEffect } from 'react';
import {
  FileText, Plus, Trash2, GripVertical, ChevronDown, ChevronUp,
  Type, AlignLeft, List, CheckSquare, Calendar, Upload, Hash, Star,
  Save, Eye, Send, BarChart3, X, ArrowUpRight, Download,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useUI } from '../contexts/UIContext';
import { apiGet, apiPost } from '../api/client';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { downloadCSV } from '../utils/downloadCSV';

const FIELD_TYPES = [
  { type: 'text', label: 'Texte court', icon: Type },
  { type: 'textarea', label: 'Texte long', icon: AlignLeft },
  { type: 'select', label: 'Liste déroulante', icon: List },
  { type: 'multiselect', label: 'Sélection multiple', icon: CheckSquare },
  { type: 'radio', label: 'Choix unique', icon: List },
  { type: 'checkbox', label: 'Cases à cocher', icon: CheckSquare },
  { type: 'number', label: 'Nombre', icon: Hash },
  { type: 'date', label: 'Date', icon: Calendar },
  { type: 'rating', label: 'Évaluation (1-5)', icon: Star },
];

const CATEGORIES = [
  { value: 'recrutement', label: 'Recrutement' },
  { value: 'evaluation_etudiant', label: 'Évaluation étudiant' },
  { value: 'evaluation_enseignant', label: 'Évaluation enseignant' },
  { value: 'enquete', label: 'Enquête' },
  { value: 'autre', label: 'Autre' },
];

const CIBLES = [
  { value: 'candidat', label: 'Candidats' },
  { value: 'etudiant', label: 'Étudiants' },
  { value: 'enseignant', label: 'Enseignants' },
  { value: 'tous', label: 'Tous' },
];

const emptyField = () => ({
  id: crypto.randomUUID(),
  type: 'text',
  label: '',
  placeholder: '',
  required: false,
  options: [],
});

const FormBuilder = () => {
  const { user } = useAuth();
  const { toast, confirm } = useUI();
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [editingForm, setEditingForm] = useState(null);
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [categorie, setCategorie] = useState('recrutement');
  const [cible, setCible] = useState('tous');
  const [fields, setFields] = useState([]);
  const [expandedField, setExpandedField] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadForms();
  }, []);

  const loadForms = async () => {
    setLoading(true);
    try {
      const data = await apiGet('/forms');
      setForms(Array.isArray(data) ? data : []);
    } catch {
      setForms([]);
    } finally {
      setLoading(false);
    }
  };

  const startNew = () => {
    setEditingForm(null);
    setTitre('');
    setDescription('');
    setCategorie('recrutement');
    setCible('tous');
    setFields([emptyField()]);
    setView('edit');
  };

  const startEdit = (form) => {
    setEditingForm(form);
    setTitre(form.titre);
    setDescription(form.description || '');
    setCategorie(form.categorie);
    setCible(form.cible);
    setFields(form.fields.map((f) => ({ ...f, id: f.id || crypto.randomUUID() })));
    setView('edit');
  };

  const addField = (type) => {
    const newField = { ...emptyField(), type };
    if (['select', 'multiselect', 'radio', 'checkbox'].includes(type)) {
      newField.options = ['Option 1', 'Option 2'];
    }
    setFields([...fields, newField]);
    setExpandedField(newField.id);
  };

  const updateField = (id, updates) => {
    setFields(fields.map((f) => f.id === id ? { ...f, ...updates } : f));
  };

  const removeField = (id) => {
    setFields(fields.filter((f) => f.id !== id));
  };

  const moveField = (id, dir) => {
    const idx = fields.findIndex((f) => f.id === id);
    if (idx < 0) return;
    const newFields = [...fields];
    const swap = idx + dir;
    if (swap < 0 || swap >= newFields.length) return;
    [newFields[idx], newFields[swap]] = [newFields[swap], newFields[idx]];
    setFields(newFields);
  };

  const saveForm = async () => {
    if (!titre.trim()) return;
    const payload = {
      titre: titre.trim(),
      description: description.trim(),
      categorie,
      cible,
      fields: fields.map(({ id, ...rest }) => rest),
      createdBy: user?.email,
      statut: editingForm?.statut || 'brouillon',
    };
    try {
      if (editingForm) {
        await apiPost(`/forms/${editingForm._id}`, payload, 'PUT');
      } else {
        await apiPost('/forms', payload);
      }
      setView('list');
      loadForms();
    } catch {
      /* silent */
    }
  };

  const publishForm = async (form) => {
    try {
      await apiPost(`/forms/${form._id}`, { statut: 'publie' }, 'PUT');
      loadForms();
    } catch { /* silent */ }
  };

  const closeForm = async (form) => {
    try {
      await apiPost(`/forms/${form._id}`, { statut: 'ferme' }, 'PUT');
      loadForms();
    } catch { /* silent */ }
  };

  const deleteForm = async (form) => {
    const ok = await confirm({
      title: 'Supprimer le formulaire',
      message: `Voulez-vous vraiment supprimer « ${form.titre} » ?`,
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    try {
      await apiPost(`/forms/${form._id}`, {}, 'DELETE');
      toast('Formulaire supprimé');
      loadForms();
    } catch (err) {
      toast(err.message || 'Erreur lors de la suppression', 'error');
    }
  };

  const viewStats = async (form) => {
    try {
      const data = await apiGet(`/forms/${form._id}/stats`);
      setStats(data);
      setView('stats');
    } catch { /* silent */ }
  };

  const statutBadge = (statut) => {
    const m = { brouillon: 'neutral', publie: 'success', ferme: 'danger' };
    const l = { brouillon: 'Brouillon', publie: 'Publié', ferme: 'Fermé' };
    return <Badge variant={m[statut] || 'neutral'}>{l[statut] || statut}</Badge>;
  };

  if (view === 'stats' && stats) {
    const handleExportStats = () => {
      const headers = ['Champ', 'Type', 'Total réponses', 'Valeurs'];
      const rows = stats.fieldStats.map(fs => {
        const values = fs.counts
          ? Object.entries(fs.counts).map(([k, v]) => `${k}: ${v}`).join('; ')
          : fs.average !== undefined
          ? `Moyenne: ${fs.average}/5`
          : '';
        return [fs.label, fs.type, fs.total, values];
      });
      downloadCSV(headers, rows, `stats_formulaire_${stats.titre.replace(/\s+/g, '_')}.csv`);
    };

    return (
      <div className="space-y-6">
        <PageHeader
          title={`Statistiques — ${stats.titre}`}
          description={`${stats.totalResponses} réponse(s)`}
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
          {stats.fieldStats.map((fs, i) => (
            <div key={i} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <p className="mb-3 text-sm font-semibold text-slate-900">{fs.label}</p>
              <p className="mb-2 text-xs text-slate-500">{fs.total} réponse(s)</p>
              {fs.counts && (
                <div className="space-y-2">
                  {Object.entries(fs.counts).sort((a, b) => b[1] - a[1]).map(([val, count]) => (
                    <div key={val}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-slate-600">{val}</span>
                        <span className="font-medium text-slate-800">{count}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-blue-500" style={{ width: `${(count / fs.total) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {fs.average !== undefined && (
                <div className="flex items-center gap-2">
                  <Star size={16} className="text-amber-500" />
                  <span className="text-2xl font-bold text-slate-900">{fs.average}</span>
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
          title={editingForm ? 'Modifier le formulaire' : 'Nouveau formulaire'}
          actions={
            <button onClick={() => setView('list')} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Annuler
            </button>
          }
        />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-sm font-semibold text-slate-900">Informations générales</h2>
              <div className="space-y-4">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-500">Titre *</span>
                  <input value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="Ex: Formulaire de candidature" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-500">Description</span>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Description optionnelle" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-500">Catégorie</span>
                    <select value={categorie} onChange={(e) => setCategorie(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500">
                      {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-500">Cible</span>
                    <select value={cible} onChange={(e) => setCible(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500">
                      {CIBLES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </label>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Champs du formulaire ({fields.length})</h2>
              </div>
              <div className="space-y-3">
                {fields.map((field, idx) => (
                  <div key={field.id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col gap-0.5">
                        <button onClick={() => moveField(field.id, -1)} disabled={idx === 0} className="text-slate-400 hover:text-slate-600 disabled:opacity-30"><ChevronUp size={14} /></button>
                        <button onClick={() => moveField(field.id, 1)} disabled={idx === fields.length - 1} className="text-slate-400 hover:text-slate-600 disabled:opacity-30"><ChevronDown size={14} /></button>
                      </div>
                      <GripVertical size={16} className="text-slate-300" />
                      <div className="flex-1">
                        <input value={field.label} onChange={(e) => updateField(field.id, { label: e.target.value })} placeholder="Nom du champ" className="w-full bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400" />
                      </div>
                      <select value={field.type} onChange={(e) => updateField(field.id, { type: e.target.value, options: ['select', 'multiselect', 'radio', 'checkbox'].includes(e.target.value) ? (field.options.length ? field.options : ['Option 1', 'Option 2']) : [] })} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs outline-none">
                        {FIELD_TYPES.map((ft) => <option key={ft.type} value={ft.type}>{ft.label}</option>)}
                      </select>
                      <label className="flex items-center gap-1.5 text-xs text-slate-500">
                        <input type="checkbox" checked={field.required} onChange={(e) => updateField(field.id, { required: e.target.checked })} className="rounded" />
                        Obligatoire
                      </label>
                      <button onClick={() => removeField(field.id)} className="text-slate-400 hover:text-rose-500"><Trash2 size={14} /></button>
                    </div>
                    {expandedField === field.id && (
                      <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                        <input value={field.placeholder || ''} onChange={(e) => updateField(field.id, { placeholder: e.target.value })} placeholder="Placeholder text" className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-blue-500" />
                        {['select', 'multiselect', 'radio', 'checkbox'].includes(field.type) && (
                          <div className="space-y-1.5">
                            <p className="text-xs font-medium text-slate-500">Options</p>
                            {field.options.map((opt, oi) => (
                              <div key={oi} className="flex items-center gap-2">
                                <input value={opt} onChange={(e) => { const opts = [...field.options]; opts[oi] = e.target.value; updateField(field.id, { options: opts }); }} className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-blue-500" />
                                <button onClick={() => { const opts = field.options.filter((_, i) => i !== oi); updateField(field.id, { options: opts }); }} className="text-slate-400 hover:text-rose-500"><X size={12} /></button>
                              </div>
                            ))}
                            <button onClick={() => updateField(field.id, { options: [...field.options, `Option ${field.options.length + 1}`] })} className="text-xs font-medium text-blue-600 hover:text-blue-800">+ Ajouter une option</button>
                          </div>
                        )}
                      </div>
                    )}
                    <button onClick={() => setExpandedField(expandedField === field.id ? null : field.id)} className="mt-2 text-xs text-slate-400 hover:text-slate-600">
                      {expandedField === field.id ? 'Réduire' : 'Configurer'}
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {FIELD_TYPES.slice(0, 6).map((ft) => {
                  const Icon = ft.icon;
                  return (
                    <button key={ft.type} onClick={() => addField(ft.type)} className="flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-colors">
                      <Icon size={13} />
                      {ft.label}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <div className="space-y-4">
            <button onClick={saveForm} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
              <Save size={16} />
              Enregistrer
            </button>
            {editingForm && editingForm.statut === 'brouillon' && (
              <button onClick={async () => { await publishForm(editingForm); setView('list'); }} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
                <Send size={16} />
                Publier
              </button>
            )}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <p className="mb-2 text-xs font-medium text-slate-500">Aperçu rapide</p>
              <div className="space-y-2">
                {fields.length === 0 && <p className="text-xs text-slate-400">Aucun champ ajouté</p>}
                {fields.map((f) => (
                  <div key={f.id} className="flex items-center gap-2 text-xs text-slate-600">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    {f.label || 'Champ sans nom'}
                    {f.required && <span className="text-rose-400">*</span>}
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
        title="Formulaires"
        description="Créez et gérez les formulaires de recrutement, évaluation et enquêtes"
        actions={
          <button onClick={startNew} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
            <Plus size={16} />
            Nouveau formulaire
          </button>
        }
      />

      {loading ? (
        <div className="text-sm text-slate-500">Chargement...</div>
      ) : forms.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm">
          <FileText size={32} className="mx-auto mb-3 text-slate-300" />
          <p className="text-sm text-slate-500">Aucun formulaire créé</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {forms.map((form) => (
            <div key={form._id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-900">{form.titre}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{form.fields?.length || 0} champ(s) — {form.responses?.length || 0} réponse(s)</p>
                </div>
                {statutBadge(form.statut)}
              </div>
              <div className="mb-3 flex flex-wrap gap-1.5">
                <Badge variant="brand">{CATEGORIES.find((c) => c.value === form.categorie)?.label || form.categorie}</Badge>
                <Badge variant="neutral">{CIBLES.find((c) => c.value === form.cible)?.label || form.cible}</Badge>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(form)} className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">Modifier</button>
                {form.statut === 'brouillon' && (
                  <button onClick={() => publishForm(form)} className="flex-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">Publier</button>
                )}
                {form.statut === 'publie' && (
                  <button onClick={() => closeForm(form)} className="flex-1 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-100">Fermer</button>
                )}
                <button onClick={() => viewStats(form)} className="rounded-lg bg-blue-50 px-2 py-1.5 text-blue-600 hover:bg-blue-100"><BarChart3 size={14} /></button>
                <button onClick={() => deleteForm(form)} className="rounded-lg bg-rose-50 px-2 py-1.5 text-rose-600 hover:bg-rose-100"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FormBuilder;

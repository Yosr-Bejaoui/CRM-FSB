import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  IdCard,
  Building2,
  GraduationCap,
  Calendar,
  FileText,
  Bell,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Printer,
  X,
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { apiGet, apiPost } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../contexts/UIContext';

const formatDate = (d) => {
  if (!d) return '—';
  const dt = new Date(d);
  return dt.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const computeRisk = (moyenne, absences, nonJustifiees, credits) => {
  let score = 0;
  if (moyenne < 10) score += 30 + (10 - Math.max(moyenne, 0)) * 5;
  else if (moyenne < 12) score += 10;
  score += Math.min(absences, 10) * 3;
  score += nonJustifiees * 4;
  if (credits < 20) score += (20 - credits) * 2;
  score = Math.max(0, Math.min(100, Math.round(score)));
  return score;
};

const riskLabel = (s) => (s >= 60 ? 'Élevé' : s >= 30 ? 'Modéré' : 'Faible');

const inputCls = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20';
const selectCls = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20';

const StudentProfile360 = () => {
  const { id } = useParams();
  const { can } = useAuth();
  const { toast: showToast } = useUI();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('notes');
  const [coursList, setCoursList] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [newAbsence, setNewAbsence] = useState({ coursId: '', date: '', type: 'absence', justifiee: false });

  const isAgentOrTeacher = can('absences.manage');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await apiGet(`/dashboard-config/student-profile/${id}`);
        setData(res);
      } catch (err) {
        setError(err.message || 'Impossible de charger le profil');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    apiGet('/cours').then((c) => setCoursList(Array.isArray(c) ? c : [])).catch(() => {});
  }, []);

  const handleAddAbsence = async (e) => {
    e.preventDefault();
    if (!newAbsence.coursId || !newAbsence.date) {
      showToast('Veuillez remplir tous les champs obligatoires', 'error');
      return;
    }
    try {
      setAddLoading(true);
      await apiPost('/absences', {
        etudiantId: id,
        coursId: newAbsence.coursId,
        date: new Date(newAbsence.date).toISOString(),
        type: newAbsence.type,
        justifiee: newAbsence.justifiee,
      });
      setShowAddModal(false);
      setNewAbsence({ coursId: '', date: '', type: 'absence', justifiee: false });
      showToast('Absence ajoutée avec succès');
      const res = await apiGet(`/dashboard-config/student-profile/${id}`);
      setData(res);
    } catch (err) {
      showToast(err.message || "Erreur lors de l'ajout", 'error');
    } finally {
      setAddLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="text-sm text-slate-500">Chargement du dossier…</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <Link to="/app/students" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700">
          <ArrowLeft size={16} />
          Retour à la liste
        </Link>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 shadow-sm">
          {error || 'Profil introuvable'}
        </div>
      </div>
    );
  }

  const { student, notes = [], absences = [], alerts = [] } = data;
  const name = `${student.prenom || ''} ${student.nom || ''}`.trim();
  const nonJustifiees = absences.filter((a) => !a.justifiee).length;
  const riskScore = computeRisk(student.moyenne ?? 0, absences.length, nonJustifiees, student.credits ?? 0);

  const tabs = [
    { key: 'notes', label: 'Notes', icon: GraduationCap, count: notes.length },
    { key: 'absences', label: 'Absences', icon: Calendar, count: absences.length },
    { key: 'alertes', label: 'Alertes', icon: Bell, count: alerts.length },
  ];

  const summaryText = (() => {
    const parts = [];
    parts.push(
      `${name} a une moyenne de ${student.moyenne ?? '—'}/20, ${absences.length} absence(s) dont ${nonJustifiees} non justifiée(s), et ${student.credits ?? '—'} crédits validés.`
    );
    parts.push(
      `Risque académique ${riskLabel(riskScore).toLowerCase()} (score ${riskScore}/100).`
    );
    if (student.moyenne < 10) parts.push("La moyenne est inférieure à la barre de passage.");
    if (nonJustifiees > 0) parts.push(`${nonJustifiees} absence(s) non justifiée(s) nécessitent un suivi.`);
    if (alerts.length > 0) parts.push(`${alerts.length} alerte(s) active(s) à traiter.`);
    if (student.credits < 20) parts.push("Le nombre de crédits est insuffisant.");
    if (riskScore < 30) parts.push("L'étudiant est dans une situation satisfaisante.");
    return parts.join(' ');
  })();

  return (
    <div className="space-y-6">
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => !addLoading && setShowAddModal(false)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Ajouter une absence</h2>
              <button onClick={() => !addLoading && setShowAddModal(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <form onSubmit={handleAddAbsence} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Étudiant</label>
                <input type="text" disabled value={name} className={`${inputCls} opacity-60 cursor-not-allowed`} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Cours *</label>
                <select required value={newAbsence.coursId} onChange={(e) => setNewAbsence({ ...newAbsence, coursId: e.target.value })} className={selectCls}>
                  <option value="">— Sélectionner un cours —</option>
                  {coursList.map((c) => (
                    <option key={c.id} value={c.id}>{c.intitule} ({c.type || 'Cours'})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Date *</label>
                <input type="date" required value={newAbsence.date} onChange={(e) => setNewAbsence({ ...newAbsence, date: e.target.value })} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Type</label>
                  <select value={newAbsence.type} onChange={(e) => setNewAbsence({ ...newAbsence, type: e.target.value })} className={selectCls}>
                    <option value="absence">Absence</option>
                    <option value="retard">Retard</option>
                    <option value="abandon">Abandon</option>
                  </select>
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input type="checkbox" checked={newAbsence.justifiee} onChange={(e) => setNewAbsence({ ...newAbsence, justifiee: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-sm font-medium text-slate-700">Justifiée</span>
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} disabled={addLoading} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50">Annuler</button>
                <button type="submit" disabled={addLoading} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50">
                  {addLoading ? 'Ajout…' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Link to="/app/students" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700">
        <ArrowLeft size={16} />
        Retour à la liste
      </Link>

      <PageHeader
        title="Dossier étudiant 360°"
        description="Vue complète : notes, absences, alertes et suivi de risque"
        actions={
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-md border border-[#d5dbe2] bg-[#ffffff] px-3.5 py-2 text-sm font-medium text-[#3e4852] transition-colors hover:bg-[#f6f7f8] print:hidden dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#e2e6eb] dark:hover:bg-[#1e232b]"
          >
            <Printer size={15} />
            Imprimer / PDF
          </button>
        }
      />

      <div className="rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-6 dark:border-[#232830] dark:bg-[#13161b]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={name} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{name}</h2>
                <Badge dot variant={student.isActive ? 'success' : 'danger'}>
                  {student.statut || (student.isActive ? 'ACTIF' : 'INACTIF')}
                </Badge>
              </div>
              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                CIN {student.CIN || '—'} · {student.groupeId?.nom || '—'} · {student.specialite || '—'} {student.niveau || ''} · {student.anneeUniversitaire || '—'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 sm:gap-6">
            <div className="border-l border-slate-100 pl-4 first:border-l-0 first:pl-0 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Moyenne</p>
              <p className={`tabular-nums mt-0.5 text-xl font-semibold ${student.moyenne < 10 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-100'}`}>
                {student.moyenne ?? '—'}<span className="text-xs font-normal text-slate-400">/20</span>
              </p>
            </div>
            <div className="border-l border-slate-100 pl-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Absences</p>
              <p className={`tabular-nums mt-0.5 text-xl font-semibold ${absences.length > 5 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-100'}`}>
                {absences.length}
              </p>
            </div>
            <div className="border-l border-slate-100 pl-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Crédits</p>
              <p className={`tabular-nums mt-0.5 text-xl font-semibold ${(student.credits ?? 0) < 20 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-slate-100'}`}>
                {student.credits ?? '—'}<span className="text-xs font-normal text-slate-400">/30</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle size={18} className="text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">Évaluation du risque</h3>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative h-20 w-20 shrink-0">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" fill="none" stroke="#e2e8f0" strokeWidth="3" />
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                strokeWidth="3"
                strokeDasharray={`${(riskScore / 100) * 94.25} 94.25`}
                strokeLinecap="round"
                className={riskScore >= 60 ? 'stroke-rose-500' : riskScore >= 30 ? 'stroke-amber-500' : 'stroke-emerald-500'}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-lg font-bold ${riskScore >= 60 ? 'text-rose-600' : riskScore >= 30 ? 'text-amber-600' : 'text-emerald-600'}`}>
                {riskScore}
              </span>
            </div>
          </div>
          <div>
            <p className={`text-base font-semibold ${riskScore >= 60 ? 'text-rose-600' : riskScore >= 30 ? 'text-amber-600' : 'text-emerald-600'}`}>
              Risque {riskLabel(riskScore)}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Score calculé à partir de la moyenne ({student.moyenne ?? '—'}/20), {absences.length} absence(s) dont {nonJustifiees} non justifiée(s), et {student.credits ?? '—'} crédits.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex gap-1 rounded-xl border border-slate-200/80 bg-white p-1 shadow-sm">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  activeTab === t.key
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
              >
                <Icon size={15} />
                {t.label}
                <span
                  className={`ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-semibold ${
                    activeTab === t.key ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {activeTab === 'notes' && (
            <div className="p-5">
              {notes.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">Aucune note disponible</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100">
                        <th className="pb-3 pr-4 text-left font-medium text-slate-500">Cours</th>
                        <th className="pb-3 pr-4 text-center font-medium text-slate-500">Note</th>
                        <th className="pb-3 pr-4 text-left font-medium text-slate-500">Session</th>
                        <th className="pb-3 text-left font-medium text-slate-500">Semestre</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {notes.map((n) => (
                        <tr key={n._id} className="hover:bg-slate-50/50">
                          <td className="py-3 pr-4 font-medium text-slate-800">{n.coursIntitule || '—'}</td>
                          <td className={`py-3 pr-4 text-center font-semibold ${n.valeur < 10 ? 'text-rose-600' : 'text-slate-900'}`}>
                            {n.valeur ?? '—'}/20
                          </td>
                          <td className="py-3 pr-4 text-slate-600">{n.session || '—'}</td>
                          <td className="py-3 text-slate-600">{n.semestre || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'absences' && (
            <div className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-slate-500">{absences.length} absence(s) enregistrée(s)</p>
                {isAgentOrTeacher && (
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
                  >
                    <Plus size={16} />
                    Ajouter une absence
                  </button>
                )}
              </div>
              {absences.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">Aucune absence enregistrée</p>
              ) : (
                <ul className="divide-y divide-slate-50">
                  {absences.map((a) => (
                    <li key={a._id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-medium text-slate-800">{a.coursIntitule || '—'}</p>
                        <p className="text-xs text-slate-500">
                          {formatDate(a.date)} · {a.type || '—'}
                        </p>
                      </div>
                      {a.justifiee ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                          <CheckCircle2 size={14} />
                          Justifiée
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600">
                          <XCircle size={14} />
                          Non justifiée
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === 'alertes' && (
            <div className="p-5">
              {alerts.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">Aucune alerte</p>
              ) : (
                <ul className="space-y-3">
                  {alerts.map((a) => (
                    <li key={a._id} className="rounded-xl border border-slate-100 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-slate-800">{a.titre}</p>
                          <p className="mt-1 text-sm text-slate-500">{a.contenu}</p>
                        </div>
                        <Badge variant={a.type === 'critique' ? 'danger' : a.type === 'attention' ? 'warning' : 'brand'}>
                          {a.type || 'info'}
                        </Badge>
                      </div>
                      <p className="mt-2 text-xs text-slate-400">{formatDate(a.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          {riskScore >= 60 ? (
            <TrendingDown size={18} className="text-rose-400" />
          ) : riskScore >= 30 ? (
            <Clock size={18} className="text-amber-400" />
          ) : (
            <TrendingUp size={18} className="text-emerald-400" />
          )}
          <h3 className="text-sm font-semibold text-slate-900">Résumé IA</h3>
        </div>
        <p className="text-sm leading-relaxed text-slate-600">{summaryText}</p>
      </div>
    </div>
  );
};

export default StudentProfile360;

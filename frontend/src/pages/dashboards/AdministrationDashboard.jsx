import { useEffect, useState, useRef } from 'react';
import {
  Users, FileText, AlertTriangle, Search, ArrowUpRight, Brain, Play,
  Download, RefreshCw, Settings, Trash2, GripVertical, CheckCircle2,
  ArrowLeft, ArrowUp, ArrowDown, LayoutDashboard, Eye, EyeOff, ClipboardList, PieChart,
  CalendarDays, Award, UserX, Briefcase,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { useAuth } from '../../hooks/useAuth';
import { apiGet, apiPost } from '../../api/client';
import { downloadRiskReportPdf } from '../../utils/pdfDownload';

const COLS = 4;

const WIDGET_TYPES = {
  stat_students: { label: 'Étudiants actifs', category: 'stat', icon: Users, iconBg: 'bg-blue-50', iconColor: 'text-blue-600', permission: 'students.list' },
  stat_absences: { label: 'Absences totales', category: 'stat', icon: UserX, iconBg: 'bg-orange-50', iconColor: 'text-orange-600', permission: 'absences.view' },
  stat_notes: { label: 'Notes publiées', category: 'stat', icon: Award, iconBg: 'bg-green-50', iconColor: 'text-green-600', permission: 'notes.view' },
  stat_pending: { label: 'Formulaires actifs', category: 'stat', icon: ClipboardList, iconBg: 'bg-violet-50', iconColor: 'text-violet-600', permission: 'forms.view' },
  stat_documents: { label: 'Documents', category: 'stat', icon: FileText, iconBg: 'bg-amber-50', iconColor: 'text-amber-600', permission: 'documents.manage' },
  stat_alerts: { label: 'Alertes actives', category: 'stat', icon: AlertTriangle, iconBg: 'bg-rose-50', iconColor: 'text-rose-600', permission: 'alerts.view' },
  stat_candidats: { label: 'Candidats', category: 'stat', icon: Briefcase, iconBg: 'bg-cyan-50', iconColor: 'text-cyan-600', permission: 'candidates.manage' },
  recent_students: { label: 'Dernières inscriptions', category: 'content', icon: Users, iconBg: 'bg-blue-50', iconColor: 'text-blue-600', permission: 'students.list' },
  quick_actions: { label: 'Recherche rapide', category: 'content', icon: Search, iconBg: 'bg-slate-100', iconColor: 'text-slate-600', permission: 'dashboard.view' },
  risk_agent: { label: 'Agent IA — Analyse de risque', category: 'content', icon: Brain, iconBg: 'bg-violet-50', iconColor: 'text-violet-600', permission: 'analytics.direction' },
  absences_list: { label: 'Dernières absences', category: 'content', icon: UserX, iconBg: 'bg-orange-50', iconColor: 'text-orange-600', permission: 'absences.view' },
  notes_list: { label: 'Dernières notes', category: 'content', icon: Award, iconBg: 'bg-green-50', iconColor: 'text-green-600', permission: 'notes.view' },
  candidats_list: { label: 'Candidats récents', category: 'content', icon: Briefcase, iconBg: 'bg-cyan-50', iconColor: 'text-cyan-600', permission: 'candidates.manage' },
  forms_list: { label: 'Formulaires', category: 'content', icon: ClipboardList, iconBg: 'bg-violet-50', iconColor: 'text-violet-600', permission: 'forms.view' },
  polls_list: { label: 'Sondages', category: 'content', icon: PieChart, iconBg: 'bg-teal-50', iconColor: 'text-teal-600', permission: 'polls.view' },
  planning_summary: { label: 'Planning à venir', category: 'content', icon: CalendarDays, iconBg: 'bg-indigo-50', iconColor: 'text-indigo-600', permission: 'planning.view' },
  custom_text: { label: 'Texte personnalisé', category: 'content', icon: FileText, iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600', permission: 'dashboard.customize' },
};

const DEFAULT_WIDGETS = [
  { id: 'def-1', type: 'stat_students', title: 'Étudiants actifs', config: {}, visible: true, position: 0, colSpan: 1 },
  { id: 'def-2', type: 'stat_pending', title: 'Formulaires actifs', config: {}, visible: true, position: 1, colSpan: 1 },
  { id: 'def-3', type: 'stat_documents', title: 'Documents', config: {}, visible: true, position: 2, colSpan: 1 },
  { id: 'def-4', type: 'stat_alerts', title: 'Alertes actives', config: {}, visible: true, position: 3, colSpan: 1 },
  { id: 'def-5', type: 'recent_students', title: 'Dernières inscriptions', config: {}, visible: true, position: 4, colSpan: 2 },
  { id: 'def-6', type: 'quick_actions', title: 'Recherche rapide', config: {}, visible: true, position: 5, colSpan: 1 },
  { id: 'def-7', type: 'risk_agent', title: 'Agent IA — Analyse de risque', config: {}, visible: true, position: 6, colSpan: 1 },
];

const AdministrationDashboard = () => {
  const { user, can: userCan } = useAuth();
  const navigate = useNavigate();
  const userId = user?._id || user?.id || 'default';

  const [widgets, setWidgets] = useState([]);
  const [configLoading, setConfigLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [draft, setDraft] = useState([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [draggingWidgetId, setDraggingWidgetId] = useState(null);
  const [draggingNewType, setDraggingNewType] = useState(null);
  const [dropTargetIdx, setDropTargetIdx] = useState(null);
  const [dropPosition, setDropPosition] = useState(null);
  const canvasRef = useRef(null);

  const [students, setStudents] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [notes, setNotes] = useState([]);
  const [candidats, setCandidats] = useState([]);
  const [forms, setForms] = useState([]);
  const [polls, setPolls] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState('');
  const [riskAgentStatus, setRiskAgentStatus] = useState('idle');
  const [riskAgentRunning, setRiskAgentRunning] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);
  const [riskReport, setRiskReport] = useState(null);
  const [stats, setStats] = useState({ alertCount: 0, pendingFormsCount: 0, docCount: 0, candidatCount: 0, absencesCount: 0, studentCount: 0 });
  const [editingTitleId, setEditingTitleId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const loadConfig = async (attempt = 0) => {
      try {
        const data = await apiGet(`/dashboard-config/${userId}`);
        if (!cancelled) {
          setWidgets(data?.widgets?.length > 0
            ? [...data.widgets].sort((a, b) => a.position - b.position)
            : DEFAULT_WIDGETS);
        }
      } catch {
        if (!cancelled && attempt < 3) {
          setTimeout(() => loadConfig(attempt + 1), 2000 * (attempt + 1));
        } else if (!cancelled) {
          setWidgets(DEFAULT_WIDGETS);
        }
      } finally { if (!cancelled) setConfigLoading(false); }
    };
    loadConfig();
    return () => { cancelled = true; };
  }, [userId]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setDataLoading(true);
        const results = await Promise.allSettled([
          apiGet('/students'),
          apiGet('/dashboard-config/stats'),
          apiGet('/absences'),
          apiGet('/notes'),
          apiGet('/candidats'),
          apiGet('/forms'),
          apiGet('/polls'),
          apiGet('/schedules'),
        ]);
        const [s, st, ab, nt, ca, fo, po, sc] = results;
        if (s.status === 'fulfilled' && Array.isArray(s.value)) setStudents(s.value);
        if (st.status === 'fulfilled' && st.value) setStats(st.value);
        if (ab.status === 'fulfilled' && Array.isArray(ab.value)) setAbsences(ab.value);
        if (nt.status === 'fulfilled' && Array.isArray(nt.value)) setNotes(nt.value);
        if (ca.status === 'fulfilled' && Array.isArray(ca.value)) setCandidats(ca.value);
        if (fo.status === 'fulfilled' && Array.isArray(fo.value)) setForms(fo.value);
        if (po.status === 'fulfilled' && Array.isArray(po.value)) setPolls(po.value);
        if (sc.status === 'fulfilled' && Array.isArray(sc.value)) setSchedules(sc.value);
      } catch (err) { setError(err.message || 'Erreur'); } finally { setDataLoading(false); }
    };
    loadData();
  }, []);

  const availableWidgetTypes = Object.entries(WIDGET_TYPES).filter(
    ([, meta]) => !meta.permission || userCan(meta.permission),
  );

  const enterEditMode = () => { setDraft(widgets.map((w) => ({ ...w, colSpan: w.colSpan || COLS }))); setEditMode(true); };
  const cancelEdit = () => { setEditMode(false); setDraft([]); resetDrag(); setEditingTitleId(null); };
  const resetDrag = () => { setDraggingWidgetId(null); setDraggingNewType(null); setDropTargetIdx(null); setDropPosition(null); };

  const saveDraft = async () => {
    setSaving(true);
    try {
      const toSave = draft.map((w, i) => ({ ...w, position: i }));
      await apiPost('/dashboard-config', { userId, widgets: toSave });
      setWidgets(toSave); setSavedMsg(true); setTimeout(() => setSavedMsg(false), 2500);
      setEditMode(false); setDraft([]); setEditingTitleId(null);
    } catch {} finally { setSaving(false); }
  };

  const removeWidget = (id) => setDraft((d) => d.filter((w) => w.id !== id));
  const toggleVisible = (id) => setDraft((d) => d.map((w) => w.id === id ? { ...w, visible: !w.visible } : w));
  const setTitle = (id, title) => setDraft((d) => d.map((w) => w.id === id ? { ...w, title } : w));
  const setConfig = (id, config) => setDraft((d) => d.map((w) => w.id === id ? { ...w, config: { ...w.config, ...config } } : w));
  const setColSpan = (id, span) => setDraft((d) => d.map((w) => w.id === id ? { ...w, colSpan: Math.max(1, Math.min(span, COLS)) } : w));

  const moveWidgetUp = (id) => setDraft((d) => {
    const idx = d.findIndex((w) => w.id === id);
    if (idx <= 0) return d;
    const updated = [...d];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    return updated.map((w, i) => ({ ...w, position: i }));
  });

  const moveWidgetDown = (id) => setDraft((d) => {
    const idx = d.findIndex((w) => w.id === id);
    if (idx < 0 || idx >= d.length - 1) return d;
    const updated = [...d];
    [updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]];
    return updated.map((w, i) => ({ ...w, position: i }));
  });

  const launchRiskAgent = async () => {
    setRiskAgentStatus('running'); setRiskAgentRunning(true); setReportGenerated(false); setRiskReport(null);
    try {
      const report = await apiPost('/risk/run', {});
      setRiskReport(report);
      setRiskAgentStatus('completed');
      setReportGenerated(true);
    } catch (err) {
      console.error('Risk agent error:', err);
      setRiskAgentStatus('error');
    } finally {
      setRiskAgentRunning(false);
    }
  };

  const downloadRiskReport = () => {
    if (!riskReport) return;
    downloadRiskReportPdf({
      report: riskReport,
      filename: 'rapport-risque-' + new Date().toISOString().slice(0, 10) + '.pdf',
    });
  };

  const studentCount = students.length;
  const recentStudents = students.slice(0, 5).map((s) => ({ cin: s.CIN, name: `${s.prenom} ${s.nom}`, group: s.groupeId?.nom || '—' }));
  const recentAbsences = absences.slice(0, 5);
  const recentNotes = notes.slice(0, 5);
  const recentCandidats = candidats.slice(0, 5);
  const activeForms = forms.filter((f) => f.statut === 'actif');
  const activePolls = polls.filter((p) => p.statut === 'actif');
  const upcomingSchedules = schedules
    .filter((s) => new Date(s.date || s.prochainCours) >= new Date())
    .sort((a, b) => new Date(a.date || a.prochainCours) - new Date(b.date || b.prochainCours))
    .slice(0, 5);

  const activeList = (editMode ? draft : widgets).filter((w) => w.visible);

  const renderWidgetContent = (widget) => {
    const cfg = widget.config || {};
    switch (widget.type) {
      case 'stat_students':
        return <StatCard title={widget.title} value={(stats.studentCount || studentCount).toString()} change={`+${studentCount}`} trend="up" icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />;
      case 'stat_absences':
        return <StatCard title={widget.title} value={(stats.absencesCount || absences.length).toString()} icon={UserX} iconBg="bg-orange-50" iconColor="text-orange-600" />;
      case 'stat_notes':
        return <StatCard title={widget.title} value={notes.length.toString()} icon={Award} iconBg="bg-green-50" iconColor="text-green-600" />;
      case 'stat_pending':
        return <StatCard title={widget.title} value={(stats.pendingFormsCount || activeForms.length).toString()} icon={ClipboardList} iconBg="bg-violet-50" iconColor="text-violet-600" />;
      case 'stat_documents':
        return <StatCard title={widget.title} value={(stats.docCount || 0).toString()} icon={FileText} iconBg="bg-amber-50" iconColor="text-amber-600" />;
      case 'stat_alerts':
        return <StatCard title={widget.title} value={(stats.alertCount || 0).toString()} icon={AlertTriangle} iconBg="bg-rose-50" iconColor="text-rose-600" />;
      case 'stat_candidats':
        return <StatCard title={widget.title} value={(stats.candidatCount || candidats.length).toString()} icon={Briefcase} iconBg="bg-cyan-50" iconColor="text-cyan-600" />;

      case 'recent_students':
        return (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">{widget.title}</h2>
              <Link to="/students" className="text-sm font-medium text-blue-600">Voir tout</Link>
            </div>
            {dataLoading ? <div className="text-sm text-slate-500">Chargement...</div> : (
              <div className="space-y-3">
                {recentStudents.map((s) => (
                  <div key={s.cin} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 hover:bg-slate-50">
                    <Avatar name={s.name} size="sm" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{s.name}</p>
                      <p className="text-xs text-slate-500">CIN {s.cin}</p>
                    </div>
                    <Badge variant="brand">{s.group}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'quick_actions':
        return <SearchWidget navigate={navigate} />;

      case 'risk_agent':
        return (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm h-full">
            <h2 className="mb-4 text-base font-semibold text-slate-900">{widget.title}</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-violet-50 to-indigo-50 p-4 border border-violet-100">
                <div className="rounded-lg bg-violet-100 p-2"><Brain size={20} className="text-violet-600" /></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">Service d'analyse de risque</p>
                  <p className="text-xs text-slate-500">Détection des étudiants à risque (moyenne &lt; 10/20 ou absences ≥ 5)</p>
                </div>
                <Badge variant={riskAgentStatus === 'running' ? 'warning' : riskAgentStatus === 'completed' ? 'success' : riskAgentStatus === 'error' ? 'danger' : 'neutral'}>
                  {riskAgentStatus === 'running' ? 'En cours' : riskAgentStatus === 'completed' ? 'Terminé' : riskAgentStatus === 'error' ? 'Erreur' : 'Inactif'}
                </Badge>
              </div>

              {riskReport && riskAgentStatus === 'completed' && (
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 space-y-1">
                  <p className="text-xs font-medium text-slate-600">Dernière analyse</p>
                  <p className="text-xs text-slate-500">{new Date(riskReport.ranAt).toLocaleString('fr-FR')}</p>
                  <div className="flex gap-4 mt-1">
                    <span className="text-xs text-slate-600"><span className="font-semibold text-slate-800">{riskReport.totalStudentsChecked}</span> analysés</span>
                    <span className="text-xs text-rose-600"><span className="font-semibold">{riskReport.totalAtRisk}</span> à risque</span>
                  </div>
                  {riskReport.results && riskReport.results.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {riskReport.results.slice(0, 3).map((r) => (
                        <div key={r.studentId} className="flex items-center gap-2 text-xs">
                          <span className="font-medium text-slate-700">{r.prenom} {r.nom}</span>
                          {r.averageGrade != null && <span className="text-slate-500">moy. {r.averageGrade.toFixed(1)}/20</span>}
                          <span className="text-rose-500">{r.absences} abs.</span>
                        </div>
                      ))}
                      {riskReport.results.length > 3 && <p className="text-xs text-slate-400">+ {riskReport.results.length - 3} autres</p>}
                    </div>
                  )}
                </div>
              )}

              <button onClick={launchRiskAgent} disabled={riskAgentRunning} className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium text-white shadow-sm hover:bg-violet-700 disabled:opacity-50 transition-colors">
                {riskAgentRunning ? <><RefreshCw size={16} className="animate-spin" /> Analyse en cours...</> : <><Play size={16} /> Lancer l'analyse</>}
              </button>
              {reportGenerated && (
                <button onClick={downloadRiskReport} className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors">
                  <Download size={16} /> Télécharger le rapport (PDF)
                </button>
              )}
              {riskAgentStatus === 'completed' && riskReport && (
                <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-100">
                  <p className="text-sm font-medium text-emerald-800">Analyse terminée avec succès</p>
                  <p className="text-xs text-emerald-600 mt-1">{riskReport.totalAtRisk} étudiant{riskReport.totalAtRisk !== 1 ? 's' : ''} à risque sur {riskReport.totalStudentsChecked} analysé{riskReport.totalStudentsChecked !== 1 ? 's' : ''}</p>
                </div>
              )}
              {riskAgentStatus === 'error' && (
                <div className="rounded-xl bg-rose-50 p-3 border border-rose-100">
                  <p className="text-sm font-medium text-rose-800">Erreur lors de l'analyse</p>
                  <p className="text-xs text-rose-600 mt-1">Vérifiez que le service risk-agent est actif (port 3007)</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'absences_list':
        return (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">{widget.title}</h2>
              <Link to="/absences" className="text-sm font-medium text-blue-600">Voir tout</Link>
            </div>
            {dataLoading ? <div className="text-sm text-slate-500">Chargement...</div> : recentAbsences.length === 0 ? (
              <p className="text-sm text-slate-400">Aucune absence récente</p>
            ) : (
              <div className="space-y-2">
                {recentAbsences.map((a) => (
                  <div key={a._id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <div className="rounded-lg bg-orange-50 p-2"><UserX size={14} className="text-orange-600" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{a.etudiantId?.nom || 'Étudiant'}</p>
                      <p className="text-xs text-slate-500">{a.coursIntitule || a.coursId || '—'}</p>
                    </div>
                    <Badge variant={a.justifiee ? 'success' : 'danger'}>{a.justifiee ? 'Justifiée' : 'Non justifiée'}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'notes_list':
        return (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">{widget.title}</h2>
              <Link to="/notes" className="text-sm font-medium text-blue-600">Voir tout</Link>
            </div>
            {dataLoading ? <div className="text-sm text-slate-500">Chargement...</div> : recentNotes.length === 0 ? (
              <p className="text-sm text-slate-400">Aucune note récente</p>
            ) : (
              <div className="space-y-2">
                {recentNotes.map((n) => (
                  <div key={n._id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <div className="rounded-lg bg-green-50 p-2"><Award size={14} className="text-green-600" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{n.etudiantId?.nom || 'Étudiant'}</p>
                      <p className="text-xs text-slate-500">{n.coursIntitule || n.coursId || '—'}</p>
                    </div>
                    <Badge variant={n.valeur >= 10 ? 'success' : 'danger'}>{n.valeur}/20</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'candidats_list':
        return (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">{widget.title}</h2>
              <Link to="/candidates-management" className="text-sm font-medium text-blue-600">Voir tout</Link>
            </div>
            {dataLoading ? <div className="text-sm text-slate-500">Chargement...</div> : recentCandidats.length === 0 ? (
              <p className="text-sm text-slate-400">Aucun candidat</p>
            ) : (
              <div className="space-y-2">
                {recentCandidats.map((c) => (
                  <div key={c._id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <Avatar name={`${c.prenom || ''} ${c.nom || ''}`} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{c.prenom} {c.nom}</p>
                      <p className="text-xs text-slate-500">{c.email || '—'}</p>
                    </div>
                    <Badge variant={c.statut ? 'success' : 'warning'}>{c.statut ? 'Actif' : 'En attente'}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'forms_list':
        return (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">{widget.title}</h2>
              <Link to="/forms" className="text-sm font-medium text-blue-600">Gérer</Link>
            </div>
            {dataLoading ? <div className="text-sm text-slate-500">Chargement...</div> : activeForms.length === 0 ? (
              <p className="text-sm text-slate-400">Aucun formulaire actif</p>
            ) : (
              <div className="space-y-2">
                {activeForms.slice(0, 5).map((f) => (
                  <div key={f._id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <div className="rounded-lg bg-violet-50 p-2"><ClipboardList size={14} className="text-violet-600" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{f.titre || f.title || 'Formulaire'}</p>
                      <p className="text-xs text-slate-500">{f.fields?.length || 0} champ{(f.fields?.length || 0) !== 1 ? 's' : ''}</p>
                    </div>
                    <Badge variant="success">Actif</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'polls_list':
        return (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">{widget.title}</h2>
              <Link to="/polls" className="text-sm font-medium text-blue-600">Gérer</Link>
            </div>
            {dataLoading ? <div className="text-sm text-slate-500">Chargement...</div> : activePolls.length === 0 ? (
              <p className="text-sm text-slate-400">Aucun sondage actif</p>
            ) : (
              <div className="space-y-2">
                {activePolls.slice(0, 5).map((p) => (
                  <div key={p._id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <div className="rounded-lg bg-teal-50 p-2"><PieChart size={14} className="text-teal-600" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{p.titre || p.title || 'Sondage'}</p>
                      <p className="text-xs text-slate-500">{p.questions?.length || 0} question{(p.questions?.length || 0) !== 1 ? 's' : ''}</p>
                    </div>
                    <Badge variant="success">Actif</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'planning_summary':
        return (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">{widget.title}</h2>
              <Link to="/planning-section" className="text-sm font-medium text-blue-600">Voir tout</Link>
            </div>
            {dataLoading ? <div className="text-sm text-slate-500">Chargement...</div> : upcomingSchedules.length === 0 ? (
              <p className="text-sm text-slate-400">Aucun cours à venir</p>
            ) : (
              <div className="space-y-2">
                {upcomingSchedules.map((s) => (
                  <div key={s._id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <div className="rounded-lg bg-indigo-50 p-2"><CalendarDays size={14} className="text-indigo-600" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{s.coursIntitule || s.module || s.cours || 'Cours'}</p>
                      <p className="text-xs text-slate-500">{s.salle || s.room || '—'} · {s.jour || s.day || ''} {s.heure || s.time || ''}</p>
                    </div>
                    <Badge variant="brand">{s.groupeIntitule || s.groupe || '—'}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'custom_text':
        return (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm h-full">
            <h2 className="mb-3 text-base font-semibold text-slate-900">{widget.title}</h2>
            {editMode ? (
              <textarea
                value={cfg.content || ''}
                onChange={(e) => setConfig(widget.id, { content: e.target.value })}
                rows={3}
                placeholder="Entrez votre texte ici..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            ) : (
              <p className="text-sm text-slate-600 whitespace-pre-wrap">{cfg.content || 'Aucun contenu'}</p>
            )}
          </div>
        );

      default: return null;
    }
  };

  const handleCanvasDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = draggingNewType ? 'copy' : 'move';
  };

  const handleCanvasDrop = (e) => {
    e.preventDefault();
    if (draggingNewType) {
      const meta = WIDGET_TYPES[draggingNewType];
      setDraft((prev) => {
        const insertIdx = dropTargetIdx !== null ? dropTargetIdx : prev.length;
        const newWidget = {
          id: crypto.randomUUID(), type: draggingNewType,
          title: meta?.label || draggingNewType,
          config: meta?.category === 'content' ? { content: '' } : {},
          visible: true, position: 0, colSpan: meta?.category === 'stat' ? 1 : 2,
        };
        const updated = [...prev];
        updated.splice(insertIdx, 0, newWidget);
        return updated.map((w, i) => ({ ...w, position: i }));
      });
    } else if (draggingWidgetId) {
      setDraft((prev) => {
        const fromIdx = prev.findIndex((w) => w.id === draggingWidgetId);
        if (fromIdx < 0) return prev;
        const updated = [...prev];
        const [moved] = updated.splice(fromIdx, 1);
        let insertIdx = dropTargetIdx !== null ? dropTargetIdx : prev.length;
        if (fromIdx < insertIdx) insertIdx--;
        updated.splice(insertIdx, 0, moved);
        return updated.map((w, i) => ({ ...w, position: i }));
      });
    }
    resetDrag();
  };

  const handleWidgetDragOver = (e, idx) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = draggingNewType ? 'copy' : 'move';
    const rect = e.currentTarget.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    const pos = e.clientY < midY ? 'before' : 'after';
    const insertIdx = pos === 'before' ? idx : idx + 1;
    setDropTargetIdx(insertIdx);
    setDropPosition(pos);
  };

  const isDragging = !!(draggingWidgetId || draggingNewType);

  if (configLoading) return <div className="flex items-center justify-center py-20 text-sm text-slate-500">Chargement du tableau de bord...</div>;
  if (error) return <div className="text-sm text-rose-600">{error}</div>;

  if (editMode) {
    const visibleDraft = draft.filter((w) => w.visible);
    return (
      <div className="flex gap-6 h-[calc(100vh-9rem)]">
        <aside className="w-72 shrink-0 rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-y-auto p-4">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Éléments</h2>
            <p className="mt-1 text-xs text-slate-500">Glissez pour ajouter, ou saisissez les boutons ↑↓ pour réordonner</p>
          </div>
          <div className="space-y-2">
            {availableWidgetTypes.map(([type, meta]) => {
              const Icon = meta.icon;
              return (
                <div key={type} draggable onDragStart={(e) => { e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', type); setDraggingNewType(type); setDraggingWidgetId(null); }} onDragEnd={resetDrag}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 cursor-grab active:cursor-grabbing hover:border-blue-300 hover:bg-blue-50/50 transition-all select-none">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.iconBg}`}><Icon size={18} className={meta.iconColor} /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{meta.label}</p>
                    <p className="text-xs text-slate-400">{meta.category === 'stat' ? 'Carte' : 'Section'}</p>
                  </div>
                  <GripVertical size={16} className="shrink-0 text-slate-300" />
                </div>
              );
            })}
          </div>
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-600 mb-2">Aperçu de la grille</p>
            <div className="grid grid-cols-4 gap-1">
              {visibleDraft.map((w) => {
                const span = Math.min(w.colSpan || COLS, COLS);
                const Icon = WIDGET_TYPES[w.type]?.icon || LayoutDashboard;
                return (
                  <div key={w.id} style={{ gridColumn: `span ${span}` }} className="rounded bg-blue-100 p-1 flex items-center justify-center">
                    <Icon size={10} className="text-blue-600" />
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Édition du tableau de bord</h2>
              <p className="text-sm text-slate-500">{visibleDraft.length} élément{visibleDraft.length > 1 ? 's' : ''} — glissez par la poignée pour réordonner</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={cancelEdit} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors">
                <ArrowLeft size={16} />Annuler
              </button>
              <button onClick={saveDraft} disabled={saving} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors">
                <CheckCircle2 size={16} />{saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </div>

          <div ref={canvasRef} className="flex-1 overflow-y-auto rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/30 p-4"
            onDragOver={handleCanvasDragOver}
            onDrop={handleCanvasDrop}
          >
            {visibleDraft.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-20">
                <LayoutDashboard size={48} className="mb-4 text-slate-300" />
                <p className="text-base font-medium text-slate-400">Glissez des widgets ici</p>
                <p className="mt-1 text-sm text-slate-400">Prenez des éléments du panneau de gauche</p>
              </div>
            ) : (
              <div className="space-y-2">
                {visibleDraft.map((w, idx) => {
                  const span = Math.min(w.colSpan || COLS, COLS);
                  const isEditingTitle = editingTitleId === w.id;
                  const isBeingDragged = draggingWidgetId === w.id;
                  const showBefore = isDragging && dropTargetIdx === idx && dropPosition === 'before';
                  const showAfter = isDragging && dropTargetIdx === idx + 1 && dropPosition === 'after';
                  const meta = WIDGET_TYPES[w.type];
                  const Icon = meta?.icon || LayoutDashboard;

                  return (
                    <div key={w.id}>
                      {showBefore && (
                        <div className="h-1 rounded-full bg-blue-500 mx-4 mb-2 animate-pulse" />
                      )}
                      <div
                        className={`flex items-stretch gap-0 rounded-2xl border bg-white shadow-sm transition-all ${isBeingDragged ? 'opacity-40 scale-[0.98]' : ''} ${dropTargetIdx === idx + 1 && dropPosition === 'after' ? 'ring-2 ring-blue-400' : ''}`}
                        onDragOver={(e) => handleWidgetDragOver(e, idx)}
                        onDrop={(e) => { e.preventDefault(); e.stopPropagation(); handleCanvasDrop(e); }}
                      >
                        <div
                          draggable
                          onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', w.id); setDraggingWidgetId(w.id); setDraggingNewType(null); }}
                          onDragEnd={resetDrag}
                          className="flex items-center justify-center w-10 shrink-0 cursor-grab active:cursor-grabbing rounded-l-2xl bg-slate-50 border-r border-slate-100 hover:bg-slate-100 transition-colors"
                        >
                          <GripVertical size={16} className="text-slate-400" />
                        </div>

                        <div className="flex-1 min-w-0 p-3">
                          <div className="flex items-center gap-3">
                            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta?.iconBg || 'bg-slate-100'}`}>
                              <Icon size={16} className={meta?.iconColor || 'text-slate-600'} />
                            </div>
                            <div className="flex-1 min-w-0">
                              {isEditingTitle ? (
                                <input
                                  autoFocus
                                  value={w.title}
                                  onChange={(e) => setTitle(w.id, e.target.value)}
                                  onKeyDown={(e) => { if (e.key === 'Enter') setEditingTitleId(null); }}
                                  onBlur={() => setEditingTitleId(null)}
                                  className="w-full rounded-lg border border-blue-300 bg-blue-50 px-2 py-0.5 text-sm font-medium text-slate-800 outline-none focus:ring-2 focus:ring-blue-500/20"
                                />
                              ) : (
                                <p className="text-sm font-medium text-slate-800 truncate">{w.title}</p>
                              )}
                              <p className="text-xs text-slate-400">{meta?.label} · {span === COLS ? '100%' : `${Math.round(span / COLS * 100)}%`}</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button onClick={() => moveWidgetUp(w.id)} disabled={idx === 0}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                                title="Monter">
                                <ArrowUp size={14} />
                              </button>
                              <button onClick={() => moveWidgetDown(w.id)} disabled={idx === visibleDraft.length - 1}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                                title="Descendre">
                                <ArrowDown size={14} />
                              </button>
                              <div className="w-px h-5 bg-slate-200 mx-1" />
                              {[1, 2, 3, 4].map((s) => (
                                <button key={s} onClick={() => setColSpan(w.id, s)}
                                  className={`px-1.5 py-0.5 text-[10px] font-medium rounded transition-colors ${span === s ? 'bg-blue-100 text-blue-700' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}>
                                  {s === 4 ? '100%' : s === 3 ? '75%' : s === 2 ? '50%' : '25%'}
                                </button>
                              ))}
                              <div className="w-px h-5 bg-slate-200 mx-1" />
                              <button onClick={() => setEditingTitleId(isEditingTitle ? null : w.id)}
                                className={`p-1 rounded-lg transition-colors ${isEditingTitle ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'}`}
                                title="Modifier le titre">
                                {isEditingTitle ? <CheckCircle2 size={14} /> : <Settings size={14} />}
                              </button>
                              <button onClick={() => toggleVisible(w.id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                title={w.visible ? 'Masquer' : 'Afficher'}>
                                {w.visible ? <EyeOff size={14} /> : <Eye size={14} />}
                              </button>
                              <button onClick={() => removeWidget(w.id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                title="Supprimer">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      {showAfter && idx === visibleDraft.length - 1 && (
                        <div className="h-1 rounded-full bg-blue-500 mx-4 mt-2 animate-pulse" />
                      )}
                    </div>
                  );
                })}
                {isDragging && dropTargetIdx === visibleDraft.length && dropPosition === 'after' && (
                  <div className="h-1 rounded-full bg-blue-500 mx-4 animate-pulse" />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Tableau de bord — Administration" description="Gestion académique et administrative des étudiants"
        actions={
          <div className="flex items-center gap-3">
            <button onClick={enterEditMode} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors">
              <Settings size={16} />Personnaliser
            </button>
            <Link to="/students" className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
              Gérer les étudiants<ArrowUpRight size={14} />
            </Link>
          </div>
        } />
      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 size={16} />Tableau de bord enregistré
        </div>
      )}
      {activeList.length > 0 ? (
        <div className="grid gap-5" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
          {activeList.map((w) => {
            const span = Math.min(w.colSpan || COLS, COLS);
            return <div key={w.id} style={{ gridColumn: `span ${span}` }}>{renderWidgetContent(w)}</div>;
          })}
        </div>
      ) : !configLoading ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm">
          <LayoutDashboard size={32} className="mx-auto mb-3 text-slate-300" />
          <p className="text-sm text-slate-500">Aucun widget affiché</p>
          <button onClick={enterEditMode} className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700">Personnaliser votre tableau de bord</button>
        </div>
      ) : null}
    </div>
  );
};

function SearchWidget({ navigate }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate('/app/students', { state: { search: query.trim() } });
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm h-full">
      <h2 className="mb-3 text-base font-semibold text-slate-900">Recherche rapide</h2>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Nom, prénom, CIN, email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder:text-slate-400 transition-colors focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <button type="submit" className="mt-3 w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors">
          Rechercher
        </button>
      </form>
    </div>
  );
}

export default AdministrationDashboard;

import { useEffect, useState, useRef } from 'react';
import {
  Users, FileText, AlertTriangle, Search, ArrowUpRight, Brain, Play,
  Download, RefreshCw, Settings, Trash2, GripVertical, CheckCircle2,
  ArrowLeft, ArrowUp, ArrowDown, LayoutDashboard, Eye, EyeOff, ClipboardList, PieChart,
  CalendarDays, Award, UserX, Briefcase, Clock,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import SparkStatCard from '../../components/ui/SparkStatCard';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import EmptyState from '../../components/ui/EmptyState';
import { DashboardSkeleton, ListRowSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../contexts/UIContext';
import { apiGet, apiPost } from '../../api/client';
import { downloadRiskReportPdf } from '../../utils/pdfDownload';
import { FSB_ANNOUNCEMENTS, loadDocRequests, saveDocRequests } from '../../data/fsbPortalData';

const DOC_STATUS_LABELS = {
  submitted: { label: 'Soumis', variant: 'neutral', next: 'in_progress', nextLabel: 'Traiter' },
  in_progress: { label: 'En cours', variant: 'warning', next: 'ready', nextLabel: 'Marquer prêt' },
  ready: { label: 'Prêt', variant: 'success', next: null, nextLabel: null },
};

const COLS = 4;

const SPAN_CLASSES = {
  1: 'md:col-span-1 xl:col-span-1',
  2: 'md:col-span-2 xl:col-span-2',
  3: 'md:col-span-2 xl:col-span-3',
  4: 'md:col-span-2 xl:col-span-4',
};

const WIDGET_TYPES = {
  stat_students: { label: 'Étudiants actifs', category: 'stat', icon: Users, iconBg: 'bg-blue-50 dark:bg-blue-500/15', iconColor: 'text-blue-600 dark:text-blue-400', permission: 'students.list' },
  stat_absences: { label: 'Absences totales', category: 'stat', icon: UserX, iconBg: 'bg-orange-50 dark:bg-orange-500/15', iconColor: 'text-orange-600 dark:text-orange-400', permission: 'absences.view' },
  stat_notes: { label: 'Notes publiées', category: 'stat', icon: Award, iconBg: 'bg-emerald-50 dark:bg-emerald-500/15', iconColor: 'text-emerald-600 dark:text-emerald-400', permission: 'notes.view' },
  stat_pending: { label: 'Formulaires actifs', category: 'stat', icon: ClipboardList, iconBg: 'bg-violet-50 dark:bg-violet-500/15', iconColor: 'text-violet-600 dark:text-violet-400', permission: 'forms.view' },
  stat_documents: { label: 'Documents', category: 'stat', icon: FileText, iconBg: 'bg-indigo-50 dark:bg-indigo-500/15', iconColor: 'text-indigo-600 dark:text-indigo-400', permission: 'documents.manage' },
  stat_alerts: { label: 'Alertes actives', category: 'stat', icon: AlertTriangle, iconBg: 'bg-rose-50 dark:bg-rose-500/15', iconColor: 'text-rose-600 dark:text-rose-400', permission: 'alerts.view' },
  stat_candidats: { label: 'Candidats', category: 'stat', icon: Briefcase, iconBg: 'bg-cyan-50 dark:bg-cyan-500/15', iconColor: 'text-cyan-600 dark:text-cyan-400', permission: 'candidates.manage' },
  recent_students: { label: 'Dernières inscriptions', category: 'content', icon: Users, iconBg: 'bg-blue-50 dark:bg-blue-500/15', iconColor: 'text-blue-600 dark:text-blue-400', permission: 'students.list' },
  quick_actions: { label: 'Recherche rapide', category: 'content', icon: Search, iconBg: 'bg-slate-100 dark:bg-slate-800', iconColor: 'text-slate-600 dark:text-slate-300', permission: 'dashboard.view' },
  risk_agent: { label: 'Analyse de risque', category: 'content', icon: Brain, iconBg: 'bg-violet-50 dark:bg-violet-500/15', iconColor: 'text-violet-600 dark:text-violet-400', permission: 'analytics.direction' },
  absences_list: { label: 'Dernières absences', category: 'content', icon: UserX, iconBg: 'bg-orange-50 dark:bg-orange-500/15', iconColor: 'text-orange-600 dark:text-orange-400', permission: 'absences.view' },
  notes_list: { label: 'Dernières notes', category: 'content', icon: Award, iconBg: 'bg-emerald-50 dark:bg-emerald-500/15', iconColor: 'text-emerald-600 dark:text-emerald-400', permission: 'notes.view' },
  candidats_list: { label: 'Candidats récents', category: 'content', icon: Briefcase, iconBg: 'bg-cyan-50 dark:bg-cyan-500/15', iconColor: 'text-cyan-600 dark:text-cyan-400', permission: 'candidates.manage' },
  forms_list: { label: 'Formulaires', category: 'content', icon: ClipboardList, iconBg: 'bg-violet-50 dark:bg-violet-500/15', iconColor: 'text-violet-600 dark:text-violet-400', permission: 'forms.view' },
  polls_list: { label: 'Sondages', category: 'content', icon: PieChart, iconBg: 'bg-teal-50 dark:bg-teal-500/15', iconColor: 'text-teal-600 dark:text-teal-400', permission: 'polls.view' },
  planning_summary: { label: 'Planning à venir', category: 'content', icon: CalendarDays, iconBg: 'bg-indigo-50 dark:bg-indigo-500/15', iconColor: 'text-indigo-600 dark:text-indigo-400', permission: 'planning.view' },
  custom_text: { label: 'Texte personnalisé', category: 'content', icon: FileText, iconBg: 'bg-emerald-50 dark:bg-emerald-500/15', iconColor: 'text-emerald-600 dark:text-emerald-400', permission: 'dashboard.customize' },
};

const DEFAULT_WIDGETS = [
  { id: 'def-1', type: 'stat_students', title: 'Étudiants actifs', config: {}, visible: true, position: 0, colSpan: 1 },
  { id: 'def-2', type: 'stat_pending', title: 'Formulaires actifs', config: {}, visible: true, position: 1, colSpan: 1 },
  { id: 'def-3', type: 'stat_documents', title: 'Documents', config: {}, visible: true, position: 2, colSpan: 1 },
  { id: 'def-4', type: 'stat_alerts', title: 'Alertes actives', config: {}, visible: true, position: 3, colSpan: 1 },
  { id: 'def-5', type: 'recent_students', title: 'Dernières inscriptions', config: {}, visible: true, position: 4, colSpan: 2 },
  { id: 'def-6', type: 'quick_actions', title: 'Recherche rapide', config: {}, visible: true, position: 5, colSpan: 1 },
  { id: 'def-7', type: 'risk_agent', title: 'Analyse de risque', config: {}, visible: true, position: 6, colSpan: 1 },
];

const Panel = ({ title, actionLabel, actionTo, children }) => (
  <div className="flex h-full flex-col rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-5 dark:border-[#232830] dark:bg-[#13161b]">
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">{title}</h2>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="text-xs font-semibold text-[#1d4ed8] transition-colors hover:underline dark:text-[#60a5fa]"
        >
          {actionLabel}
        </Link>
      )}
    </div>
    <div className="flex-1">{children}</div>
  </div>
);

const AdministrationDashboard = () => {
  const { user, can: userCan } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();
  const userId = user?._id || user?.id || 'default';
  const [docRequests, setDocRequests] = useState(() => loadDocRequests());

  const [widgets, setWidgets] = useState([]);
  const [configLoading, setConfigLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [draft, setDraft] = useState([]);
  const [saving, setSaving] = useState(false);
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
        if (!cancelled && attempt < 2) {
          setTimeout(() => loadConfig(attempt + 1), 1500 * (attempt + 1));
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
      } catch (err) { setError(err.message || 'Erreur de chargement'); } finally { setDataLoading(false); }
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
      setWidgets(toSave);
      setEditMode(false);
      setDraft([]);
      setEditingTitleId(null);
      toast('Tableau de bord enregistré');
    } catch (err) {
      toast(err.message || "Impossible d'enregistrer la disposition", 'error');
    } finally {
      setSaving(false);
    }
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
      toast('Analyse de risque terminée');
    } catch (err) {
      setRiskAgentStatus('error');
      toast(err.message || "Erreur lors de l'analyse de risque", 'error');
    } finally {
      setRiskAgentRunning(false);
    }
  };

  const downloadRiskReport = () => {
    if (!riskReport) return;
    downloadRiskReportPdf({
      report: riskReport,
      filename: `rapport-risque-${new Date().toISOString().slice(0, 10)}.pdf`,
    });
  };

  const studentCount = students.length;
  const recentStudents = students.slice(0, 5).map((s) => ({
    id: s._id || s.id || s.CIN,
    cin: s.CIN,
    name: `${s.prenom} ${s.nom}`,
    group: s.groupeId?.nom || '—',
  }));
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
        return <SparkStatCard title={widget.title} value={(stats.studentCount || studentCount).toString()} delta="+5.4%" icon={Users} accent="blue" to="/app/students" />;
      case 'stat_absences':
        return <SparkStatCard title={widget.title} value={(stats.absencesCount || absences.length).toString()} delta="-3.1%" icon={UserX} accent="red" to="/app/absences" />;
      case 'stat_notes':
        return <SparkStatCard title={widget.title} value={notes.length.toString()} delta="+12%" icon={Award} accent="green" to="/app/notes" />;
      case 'stat_pending':
        return <SparkStatCard title={widget.title} value={(stats.pendingFormsCount || activeForms.length).toString()} delta="+2 actifs" deltaTone="muted" icon={ClipboardList} accent="slate" to="/app/forms" />;
      case 'stat_documents':
        return <SparkStatCard title={widget.title} value={(stats.docCount || 0).toString()} delta="Archivés" deltaTone="muted" icon={FileText} accent="blue" to="/app/documents" />;
      case 'stat_alerts':
        return <SparkStatCard title={widget.title} value={(stats.alertCount || 0).toString()} delta={(stats.alertCount || 0) > 0 ? 'À traiter' : 'OK'} deltaTone={(stats.alertCount || 0) > 0 ? 'negative' : 'positive'} icon={AlertTriangle} accent="red" to="/app/alerts" />;
      case 'stat_candidats':
        return <SparkStatCard title={widget.title} value={(stats.candidatCount || candidats.length).toString()} delta="+8.2%" icon={Briefcase} accent="slate" to="/app/candidates-management" />;

      case 'recent_students':
        return (
          <Panel title={widget.title} actionLabel="Voir tout" actionTo="/app/students">
            {dataLoading ? (
              <ListRowSkeleton rows={4} />
            ) : recentStudents.length === 0 ? (
              <EmptyState icon={Users} title="Aucune inscription récente" description="Les nouveaux dossiers étudiants apparaîtront ici." />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentStudents.map((s) => (
                  <Link
                    key={s.id}
                    to={`/app/students/${s.id}`}
                    className="flex items-center gap-3 py-2.5 transition-colors hover:bg-slate-50/70 -mx-2 px-2 rounded-lg dark:hover:bg-slate-800/40"
                  >
                    <Avatar name={s.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{s.name}</p>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        CIN {s.cin} · {s.group}
                      </p>
                    </div>
                    <ArrowUpRight size={14} className="shrink-0 text-slate-300 dark:text-slate-600" />
                  </Link>
                ))}
              </div>
            )}
          </Panel>
        );

      case 'quick_actions':
        return <SearchWidget navigate={navigate} />;

      case 'risk_agent':
        return (
          <Panel title={widget.title}>
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                    <Brain size={16} />
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Détecte automatiquement les étudiants avec une moyenne &lt; 10/20 ou ≥ 5 absences.
                  </p>
                </div>
                <Badge
                  dot
                  variant={riskAgentStatus === 'running' ? 'warning' : riskAgentStatus === 'completed' ? 'success' : riskAgentStatus === 'error' ? 'danger' : 'neutral'}
                >
                  {riskAgentStatus === 'running' ? 'En cours' : riskAgentStatus === 'completed' ? 'Terminé' : riskAgentStatus === 'error' ? 'Erreur' : 'Prêt'}
                </Badge>
              </div>

              {riskReport && riskAgentStatus === 'completed' && (
                <div className="border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums">
                      <strong className="text-slate-800 dark:text-slate-100">{riskReport.totalStudentsChecked}</strong> analysés
                    </span>
                    <span className="tabular-nums text-rose-600 dark:text-rose-400">
                      <strong>{riskReport.totalAtRisk}</strong> à risque
                    </span>
                  </div>
                  {riskReport.results?.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {riskReport.results.slice(0, 3).map((r) => (
                        <div key={r.studentId} className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="truncate font-medium text-slate-700 dark:text-slate-200">{r.prenom} {r.nom}</span>
                          <span className="tabular-nums shrink-0 text-slate-500">
                            {r.averageGrade != null ? `${r.averageGrade.toFixed(1)}/20 · ` : ''}
                            <span className="text-rose-600 dark:text-rose-400">{r.absences} abs.</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {riskAgentStatus === 'error' && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                  Le service d’analyse est momentanément indisponible. Réessayez dans un instant.
                </p>
              )}

              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={launchRiskAgent}
                  disabled={riskAgentRunning}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-700 disabled:opacity-50"
                >
                  {riskAgentRunning ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      Analyse en cours...
                    </>
                  ) : (
                    <>
                      <Play size={14} />
                      Lancer l’analyse
                    </>
                  )}
                </button>
                {reportGenerated && (
                  <button
                    type="button"
                    onClick={downloadRiskReport}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download size={14} />
                    Télécharger le rapport PDF
                  </button>
                )}
              </div>
            </div>
          </Panel>
        );

      case 'absences_list':
        return (
          <Panel title={widget.title} actionLabel="Voir tout" actionTo="/app/absences">
            {dataLoading ? (
              <ListRowSkeleton rows={4} />
            ) : recentAbsences.length === 0 ? (
              <EmptyState icon={UserX} title="Aucune absence récente" />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentAbsences.map((a) => (
                  <div key={a._id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{a.etudiantId?.nom || 'Étudiant'}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{a.coursIntitule || a.coursId || '—'}</p>
                    </div>
                    <Badge dot variant={a.justifiee ? 'success' : 'danger'}>
                      {a.justifiee ? 'Justifiée' : 'Non justifiée'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        );

      case 'notes_list':
        return (
          <Panel title={widget.title} actionLabel="Voir tout" actionTo="/app/notes">
            {dataLoading ? (
              <ListRowSkeleton rows={4} />
            ) : recentNotes.length === 0 ? (
              <EmptyState icon={Award} title="Aucune note récente" />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentNotes.map((n) => (
                  <div key={n._id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{n.etudiantId?.nom || 'Étudiant'}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{n.coursIntitule || n.coursId || '—'}</p>
                    </div>
                    <span className={`tabular-nums font-mono text-xs font-semibold ${n.valeur >= 10 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {n.valeur}/20
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        );

      case 'candidats_list':
        return (
          <Panel title={widget.title} actionLabel="Voir tout" actionTo="/app/candidates-management">
            {dataLoading ? (
              <ListRowSkeleton rows={4} />
            ) : recentCandidats.length === 0 ? (
              <EmptyState icon={Briefcase} title="Aucun candidat" />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentCandidats.map((c) => (
                  <div key={c._id} className="flex items-center gap-3 py-2.5">
                    <Avatar name={`${c.prenom || ''} ${c.nom || ''}`} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{c.prenom} {c.nom}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{c.email || '—'}</p>
                    </div>
                    <Badge dot variant={c.statut ? 'success' : 'warning'}>{c.statut ? 'Actif' : 'En attente'}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        );

      case 'forms_list':
        return (
          <Panel title={widget.title} actionLabel="Gérer" actionTo="/app/forms">
            {dataLoading ? (
              <ListRowSkeleton rows={3} />
            ) : activeForms.length === 0 ? (
              <EmptyState icon={ClipboardList} title="Aucun formulaire actif" />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {activeForms.slice(0, 5).map((f) => (
                  <div key={f._id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{f.titre || f.title || 'Formulaire'}</p>
                      <p className="tabular-nums text-xs text-slate-500 dark:text-slate-400">{f.fields?.length || 0} champ{(f.fields?.length || 0) !== 1 ? 's' : ''}</p>
                    </div>
                    <Badge dot variant="success">Actif</Badge>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        );

      case 'polls_list':
        return (
          <Panel title={widget.title} actionLabel="Gérer" actionTo="/app/polls">
            {dataLoading ? (
              <ListRowSkeleton rows={3} />
            ) : activePolls.length === 0 ? (
              <EmptyState icon={PieChart} title="Aucun sondage actif" />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {activePolls.slice(0, 5).map((p) => (
                  <div key={p._id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{p.titre || p.title || 'Sondage'}</p>
                      <p className="tabular-nums text-xs text-slate-500 dark:text-slate-400">{p.questions?.length || 0} question{(p.questions?.length || 0) !== 1 ? 's' : ''}</p>
                    </div>
                    <Badge dot variant="success">Actif</Badge>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        );

      case 'planning_summary':
        return (
          <Panel title={widget.title} actionLabel="Voir tout" actionTo="/app/planning-section">
            {dataLoading ? (
              <ListRowSkeleton rows={4} />
            ) : upcomingSchedules.length === 0 ? (
              <EmptyState icon={CalendarDays} title="Aucun cours à venir" />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {upcomingSchedules.map((s) => (
                  <div key={s._id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{s.coursIntitule || s.module || s.cours || 'Cours'}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {s.salle || s.room || '—'} · {s.jour || s.day || ''} {s.heure || s.time || ''}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {s.groupeIntitule || s.groupe || '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        );

      case 'custom_text':
        return (
          <Panel title={widget.title}>
            {editMode ? (
              <textarea
                value={cfg.content || ''}
                onChange={(e) => setConfig(widget.id, { content: e.target.value })}
                rows={3}
                placeholder="Entrez votre texte ici..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            ) : (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {cfg.content || 'Aucun contenu'}
              </p>
            )}
          </Panel>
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
          id: crypto.randomUUID(),
          type: draggingNewType,
          title: meta?.label || draggingNewType,
          config: meta?.category === 'content' ? { content: '' } : {},
          visible: true,
          position: 0,
          colSpan: meta?.category === 'stat' ? 1 : 2,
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
    const pos = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    setDropTargetIdx(pos === 'before' ? idx : idx + 1);
    setDropPosition(pos);
  };

  const isDragging = !!(draggingWidgetId || draggingNewType);

  if (configLoading) return <DashboardSkeleton />;
  if (error) return <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>;

  if (editMode) {
    const visibleDraft = draft.filter((w) => w.visible);
    return (
      <div className="flex flex-col gap-5 lg:h-[calc(100vh-9rem)] lg:flex-row">
        <aside className="w-full shrink-0 overflow-y-auto rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-4 lg:w-72 dark:border-[#232830] dark:bg-[#13161b]">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Widgets</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Glissez pour ajouter à votre tableau de bord
            </p>
          </div>
          <div className="space-y-1.5">
            {availableWidgetTypes.map(([type, meta]) => {
              const Icon = meta.icon;
              return (
                <div
                  key={type}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'copy';
                    e.dataTransfer.setData('text/plain', type);
                    setDraggingNewType(type);
                    setDraggingWidgetId(null);
                  }}
                  onDragEnd={resetDrag}
                  className="flex cursor-grab select-none items-center gap-3 rounded-lg border border-slate-200 bg-white p-2.5 transition-colors hover:border-blue-300 hover:bg-blue-50/40 active:cursor-grabbing dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-500/50"
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.iconBg}`}>
                    <Icon size={15} className={meta.iconColor} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-100">{meta.label}</p>
                    <p className="text-[11px] text-slate-400">{meta.category === 'stat' ? 'Indicateur' : 'Panneau'}</p>
                  </div>
                  <GripVertical size={14} className="shrink-0 text-slate-300" />
                </div>
              );
            })}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Personnalisation
              </h2>
              <p className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {visibleDraft.length} widget{visibleDraft.length > 1 ? 's' : ''} actif{visibleDraft.length > 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#d5dbe2] bg-[#ffffff] px-3.5 py-2 text-xs font-medium text-[#3e4852] hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#e2e6eb] dark:hover:bg-[#1e232b]"
              >
                <ArrowLeft size={14} />
                Annuler
              </button>
              <button
                type="button"
                onClick={saveDraft}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <CheckCircle2 size={14} />
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </div>

          <div
            ref={canvasRef}
            className="flex-1 overflow-y-auto rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/40 p-4 dark:border-slate-700 dark:bg-slate-900/30"
            onDragOver={handleCanvasDragOver}
            onDrop={handleCanvasDrop}
          >
            {visibleDraft.length === 0 ? (
              <EmptyState
                icon={LayoutDashboard}
                title="Aucun widget placé"
                description="Glissez des éléments depuis la colonne de gauche pour composer votre vue."
              />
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
                      {showBefore && <div className="mx-2 mb-2 h-0.5 rounded-full bg-blue-500" />}
                      <div
                        className={`flex items-stretch rounded-lg border border-[#e2e6eb] bg-[#ffffff] transition-opacity dark:border-[#232830] dark:bg-[#13161b] ${isBeingDragged ? 'opacity-40' : ''}`}
                        onDragOver={(e) => handleWidgetDragOver(e, idx)}
                        onDrop={(e) => { e.preventDefault(); e.stopPropagation(); handleCanvasDrop(e); }}
                      >
                        <div
                          draggable
                          onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', w.id); setDraggingWidgetId(w.id); setDraggingNewType(null); }}
                          onDragEnd={resetDrag}
                          className="flex w-9 shrink-0 cursor-grab items-center justify-center rounded-l-xl border-r border-slate-100 bg-slate-50 text-slate-400 hover:bg-slate-100 active:cursor-grabbing dark:border-slate-800 dark:bg-slate-900/50"
                        >
                          <GripVertical size={15} />
                        </div>
                        <div className="flex flex-1 flex-wrap items-center gap-3 p-3 min-w-0">
                          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta?.iconBg || 'bg-slate-100'}`}>
                            <Icon size={15} className={meta?.iconColor || 'text-slate-600'} />
                          </div>
                          <div className="min-w-[140px] flex-1">
                            {isEditingTitle ? (
                              <input
                                autoFocus
                                value={w.title}
                                onChange={(e) => setTitle(w.id, e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') setEditingTitleId(null); }}
                                onBlur={() => setEditingTitleId(null)}
                                className="w-full rounded-md border border-blue-400 bg-blue-50 px-2 py-0.5 text-sm font-medium outline-none dark:bg-slate-900"
                              />
                            ) : (
                              <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{w.title}</p>
                            )}
                            <p className="tabular-nums text-[11px] text-slate-400">{meta?.label} · {Math.round((span / COLS) * 100)}%</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1">
                            <button type="button" onClick={() => moveWidgetUp(w.id)} disabled={idx === 0} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-25 dark:hover:bg-slate-800" title="Monter"><ArrowUp size={13} /></button>
                            <button type="button" onClick={() => moveWidgetDown(w.id)} disabled={idx === visibleDraft.length - 1} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-25 dark:hover:bg-slate-800" title="Descendre"><ArrowDown size={13} /></button>
                            <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />
                            {[1, 2, 3, 4].map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => setColSpan(w.id, s)}
                                className={`tabular-nums rounded px-1.5 py-0.5 text-[10px] font-medium ${span === s ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                              >
                                {s * 25}%
                              </button>
                            ))}
                            <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />
                            <button type="button" onClick={() => setEditingTitleId(isEditingTitle ? null : w.id)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" title="Renommer"><Settings size={13} /></button>
                            <button type="button" onClick={() => toggleVisible(w.id)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" title="Masquer">{w.visible ? <EyeOff size={13} /> : <Eye size={13} />}</button>
                            <button type="button" onClick={() => removeWidget(w.id)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15" title="Supprimer"><Trash2 size={13} /></button>
                          </div>
                        </div>
                      </div>
                      {showAfter && idx === visibleDraft.length - 1 && <div className="mx-2 mt-2 h-0.5 rounded-full bg-blue-500" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const advanceDocRequest = (reqId, nextStatus) => {
    setDocRequests((prev) => {
      const updated = prev.map((r) => (r.id === reqId ? { ...r, status: nextStatus } : r));
      saveDocRequests(updated);
      return updated;
    });
    toast(nextStatus === 'ready' ? 'Document marqué comme prêt au retrait' : 'Demande prise en charge');
  };

  const pendingDocsCount = docRequests.filter((r) => r.status !== 'ready').length;

  return (
    <div className="space-y-4">
      {/* Compact quick action strip */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#e2e6eb] bg-[#ffffff] px-4 py-2.5 dark:border-[#232830] dark:bg-[#13161b]">
        <span className="text-sm font-semibold text-slate-900 dark:text-[#f3f4f6]">
          Administration
        </span>
        <span className="hidden h-4 w-px bg-[#e2e6eb] sm:block dark:bg-[#232830]" />
        <Link
          to="/app/students"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#f6f7f8] px-2.5 py-1.5 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#eff1f4] dark:bg-[#171b21] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b] dark:hover:text-white"
        >
          <Users size={13} />
          Étudiants
        </Link>
        <Link
          to="/app/documents"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#f6f7f8] px-2.5 py-1.5 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#eff1f4] dark:bg-[#171b21] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b] dark:hover:text-white"
        >
          <FileText size={13} />
          Formulaires FSB
        </Link>
        <Link
          to="/app/candidates-management"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#f6f7f8] px-2.5 py-1.5 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#eff1f4] dark:bg-[#171b21] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b] dark:hover:text-white"
        >
          <Briefcase size={13} />
          Candidatures
        </Link>
        <button
          type="button"
          onClick={enterEditMode}
          className="ms-auto inline-flex items-center gap-1.5 rounded-md border border-[#d5dbe2] px-3 py-1.5 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b]"
        >
          <Settings size={13} />
          Personnaliser
        </button>
        <button
          type="button"
          onClick={launchRiskAgent}
          disabled={riskAgentRunning}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af] disabled:opacity-50"
        >
          <Brain size={13} />
          {riskAgentRunning ? 'Analyse…' : 'Analyse risque'}
        </button>
      </div>

      {/* Live Operational Queue: Student Document Requests + Scolarité Deadlines */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="overflow-hidden rounded-lg border border-[#e2e6eb] bg-[#ffffff] xl:col-span-8 dark:border-[#232830] dark:bg-[#13161b]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e6eb] px-5 py-3.5 dark:border-[#232830]">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                File de traitement — Documents administratifs FSB
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                Demandes soumises par les étudiants (synchronisées avec l’espace étudiant)
              </p>
            </div>
            <Badge variant={pendingDocsCount > 0 ? 'warning' : 'success'} dot>
              {pendingDocsCount} en attente
            </Badge>
          </div>
          {docRequests.length === 0 ? (
            <EmptyState icon={FileText} title="Aucune demande" description="Toutes les demandes ont été traitées." />
          ) : (
            <div className="divide-y divide-[#e2e6eb] dark:divide-[#232830]">
              {docRequests.slice(0, 5).map((req) => {
                const meta = DOC_STATUS_LABELS[req.status] || DOC_STATUS_LABELS.submitted;
                return (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[#f6f7f8] dark:hover:bg-[#171b21]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#eff4ff] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#1d4ed8] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa]">
                          {req.code}
                        </span>
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-[#f3f4f6]">
                          {req.title}
                        </p>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#9ca3af]">
                        {req.studentName || 'Étudiant'} · {req.group || '—'} · CIN {req.cin || '—'} · {req.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={meta.variant} dot>{meta.label}</Badge>
                      {meta.next && (
                        <button
                          type="button"
                          onClick={() => advanceDocRequest(req.id, meta.next)}
                          className="rounded-md bg-[#1d4ed8] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#1e40af]"
                        >
                          {meta.nextLabel}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-5 xl:col-span-4 dark:border-[#232830] dark:bg-[#13161b]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              Rappels & avis scolarité
            </h2>
            <Clock size={15} className="text-[#8b949e]" />
          </div>
          <div className="space-y-2.5">
            {FSB_ANNOUNCEMENTS.slice(0, 3).map((a) => (
              <div
                key={a.id}
                className="rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3 dark:border-[#232830] dark:bg-[#171b21]"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={a.badgeVariant}>{a.category}</Badge>
                  <span className="font-mono text-[10px] text-slate-400 dark:text-[#6e7681]">
                    {a.deadline ? `Éch. ${a.deadline}` : a.date}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-semibold leading-snug text-slate-900 dark:text-[#f3f4f6]">
                  {a.title}
                </p>
              </div>
            ))}
            <div className="rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3 text-[11px] text-[#64707d] dark:border-[#232830] dark:bg-[#101317] dark:text-[#848e9a]">
              Guichet scolarité : <strong className="text-[#0f1419] dark:text-[#f1f3f5]">Lun–Ven · 08h30–13h00</strong>
            </div>
          </div>
        </div>
      </div>

      {activeList.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {activeList.map((w) => {
            const span = Math.min(Math.max(w.colSpan || 1, 1), COLS);
            return (
              <div key={w.id} className={SPAN_CLASSES[span] || SPAN_CLASSES[1]}>
                {renderWidgetContent(w)}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border border-[#e2e6eb] bg-[#ffffff] dark:border-[#232830] dark:bg-[#13161b]">
          <EmptyState
            icon={LayoutDashboard}
            title="Aucun widget affiché"
            description="Ajoutez des indicateurs ou des listes pour personnaliser votre espace."
            action={
              <button
                type="button"
                onClick={enterEditMode}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Personnaliser le tableau de bord
              </button>
            }
          />
        </div>
      )}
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
    <Panel title="Recherche rapide">
      <form onSubmit={handleSubmit} className="flex h-full flex-col justify-between gap-3">
        <div>
          <p className="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Accédez rapidement à un dossier par nom, CIN ou adresse e-mail.
          </p>
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Nom, CIN, email..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-md bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
        >
          Rechercher
        </button>
      </form>
    </Panel>
  );
}

export default AdministrationDashboard;

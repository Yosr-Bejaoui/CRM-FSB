import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Building2,
  CalendarOff,
  Download,
  GraduationCap,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import SparkStatCard from '../../components/ui/SparkStatCard';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { downloadCSV } from '../../utils/downloadCSV';
import { useUI } from '../../contexts/UIContext';
import { useTheme } from '../../contexts/ThemeContext';
import { apiPost } from '../../api/client';

const INITIAL_DEPARTMENTS = [
  { name: 'Mathématiques', short: 'Math', students: 520, teachers: 54, success: 82, absence: 9 },
  { name: 'Physique', short: 'Phys', students: 584, teachers: 62, success: 76, absence: 13 },
  { name: 'Chimie', short: 'Chim', students: 512, teachers: 56, success: 80, absence: 11 },
  { name: 'Informatique', short: 'Info', students: 842, teachers: 74, success: 84, absence: 10 },
  { name: 'Sciences de la Vie', short: 'SV', students: 576, teachers: 58, success: 79, absence: 12 },
  { name: 'Sciences de la Terre', short: 'ST', students: 394, teachers: 40, success: 74, absence: 14 },
];

const LMD_BREAKDOWN = [
  { label: 'Licences', count: 17, students: 2480, color: '#1d4ed8' },
  { label: 'Mastères', count: 15, students: 710, color: '#334155' },
  { label: 'Doctorats', count: 5, students: 238, color: '#94a3b8' },
];

const CustomTooltip = ({ active, payload, label, isDark }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className={`rounded-md border px-3 py-2 text-xs shadow-lg ${
        isDark
          ? 'border-[#2a303a] bg-[#13161b] text-[#f1f3f5]'
          : 'border-[#e2e6eb] bg-[#ffffff] text-[#0f1419]'
      }`}
    >
      {label && <p className="mb-1 font-semibold">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-[#9ca3af]">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </span>
            <span className="tabular-nums font-semibold">
              {entry.value}
              {entry.unit || ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const CARD = 'rounded-lg border border-[#e2e6eb] bg-[#ffffff] dark:border-[#232830] dark:bg-[#13161b]';

const DirectionDashboard = () => {
  const { toast } = useUI();
  const { isDark } = useTheme();
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [showAddDepartmentForm, setShowAddDepartmentForm] = useState(false);
  const [showAddStudentForm, setShowAddStudentForm] = useState(false);
  const [deptForm, setDeptForm] = useState({ name: '', students: '' });
  const [studentForm, setStudentForm] = useState({
    prenom: '',
    nom: '',
    CIN: '',
    email: '',
    departement: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);

  const totalStudents = useMemo(
    () => departments.reduce((sum, d) => sum + Number(d.students || 0), 0),
    [departments],
  );
  const totalTeachers = useMemo(
    () => departments.reduce((sum, d) => sum + Number(d.teachers || 0), 0),
    [departments],
  );
  const avgSuccess = useMemo(
    () =>
      departments.length
        ? Math.round(departments.reduce((sum, d) => sum + d.success, 0) / departments.length)
        : 0,
    [departments],
  );
  const avgAbsence = useMemo(
    () =>
      departments.length
        ? (departments.reduce((sum, d) => sum + d.absence, 0) / departments.length).toFixed(1)
        : '0.0',
    [departments],
  );

  const watchDepts = useMemo(
    () => departments.filter((d) => d.absence > 12 || d.success < 76),
    [departments],
  );

  const filteredDepartments = departments.filter((dept) =>
    dept.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const compareData = departments.map((d) => ({
    name: d.short || d.name.slice(0, 5),
    Réussite: d.success,
    Absences: d.absence,
  }));

  const handleSelectRow = (deptName) => {
    setSelectedRows((prev) =>
      prev.includes(deptName) ? prev.filter((name) => name !== deptName) : [...prev, deptName],
    );
  };

  const handleSelectAll = () => {
    if (selectedRows.length === filteredDepartments.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(filteredDepartments.map((d) => d.name));
    }
  };

  const handleExport = (onlySelected = false) => {
    const toExport =
      onlySelected && selectedRows.length > 0
        ? departments.filter((d) => selectedRows.includes(d.name))
        : filteredDepartments;
    if (!toExport.length) return;
    const headers = ['Département', 'Étudiants', 'Enseignants', 'Ratio', 'Réussite (%)', 'Absences (%)', 'Statut'];
    const rows = toExport.map((d) => [
      d.name,
      d.students,
      d.teachers,
      d.teachers ? `1:${Math.round(d.students / d.teachers)}` : '—',
      d.success,
      d.absence,
      d.success >= 80 ? 'Optimal' : d.absence > 12 ? 'À surveiller' : 'Stable',
    ]);
    downloadCSV(headers, rows, `departements_fsb_${new Date().toISOString().slice(0, 10)}.csv`);
    toast(`${toExport.length} département(s) exporté(s)`);
  };

  const submitDepartment = (e) => {
    e.preventDefault();
    const name = deptForm.name.trim();
    const count = Math.max(0, Number(deptForm.students) || 0);
    if (!name) {
      toast('Veuillez saisir un nom de département', 'error');
      return;
    }
    if (departments.some((d) => d.name.toLowerCase() === name.toLowerCase())) {
      toast('Ce département existe déjà', 'error');
      return;
    }
    setDepartments((prev) => [
      ...prev,
      { name, short: name.slice(0, 4), students: count, teachers: Math.max(5, Math.round(count / 12)), success: 78, absence: 10 },
    ]);
    setDeptForm({ name: '', students: '' });
    setShowAddDepartmentForm(false);
    toast(`Département « ${name} » ajouté`);
  };

  const submitStudent = async (e) => {
    e.preventDefault();
    if (!studentForm.prenom.trim() || !studentForm.nom.trim() || !studentForm.CIN.trim()) {
      toast('Prénom, nom et CIN sont obligatoires', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await apiPost('/students', {
        prenom: studentForm.prenom.trim(),
        nom: studentForm.nom.trim(),
        CIN: studentForm.CIN.trim(),
        email:
          studentForm.email.trim() ||
          `${studentForm.prenom.trim().toLowerCase()}.${studentForm.nom.trim().toLowerCase()}@fsb.tn`,
      });
      if (studentForm.departement) {
        setDepartments((prev) =>
          prev.map((d) =>
            d.name === studentForm.departement ? { ...d, students: d.students + 1 } : d,
          ),
        );
      }
      setStudentForm({ prenom: '', nom: '', CIN: '', email: '', departement: '' });
      setShowAddStudentForm(false);
      toast('Étudiant ajouté avec succès');
    } catch (err) {
      toast(err.message || "Erreur lors de l'ajout", 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const gridStroke = isDark ? '#232830' : '#e2e6eb';
  const axisTick = isDark ? '#848e9a' : '#64707d';
  const inputCls =
    'mt-1 w-full rounded-md border border-[#d5dbe2] bg-[#ffffff] px-3 py-2 text-sm text-[#0f1419] focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/15 dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#f1f3f5] dark:focus:border-[#3b82f6]';

  const ratio = totalTeachers ? Math.round(totalStudents / totalTeachers) : 0;

  return (
    <div className="space-y-4">
      {/* Executive Header Bar */}
      <div className={`${CARD} flex flex-wrap items-center justify-between gap-3 px-5 py-3.5`}>
        <div>
          <h1 className="text-[17px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
            Direction — Faculté des Sciences de Bizerte
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
            Synthèse institutionnelle des {departments.length} départements · Année 2025–2026
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport(false)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#d5dbe2] px-3 py-1.5 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b]"
          >
            <Download size={13} />
            Exporter CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAddDepartmentForm(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#d5dbe2] px-3 py-1.5 text-xs font-medium text-[#3e4852] transition-colors hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b]"
          >
            <Plus size={13} />
            Département
          </button>
          <button
            type="button"
            onClick={() => setShowAddStudentForm(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
          >
            <Plus size={13} />
            Nouvel étudiant
          </button>
        </div>
      </div>

      {/* 5 Essential Executive KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SparkStatCard
          title="Effectif total"
          value={totalStudents.toLocaleString('fr-FR')}
          subtitle={`${totalTeachers} enseignants · ratio 1:${ratio}`}
          delta="+4.2%"
          icon={Users}
          accent="blue"
          to="/app/students"
        />
        <SparkStatCard
          title="Taux de réussite global"
          value={`${avgSuccess}%`}
          subtitle="Moyenne des 6 départements"
          delta="+1.8%"
          icon={GraduationCap}
          accent="green"
          to="/app/notes"
        />
        <SparkStatCard
          title="Taux d’absence moyen"
          value={`${avgAbsence}%`}
          subtitle={`${watchDepts.length} dép. à surveiller (>12%)`}
          delta={Number(avgAbsence) > 12 ? 'Alerte' : 'Maîtrisé'}
          deltaTone={Number(avgAbsence) > 12 ? 'negative' : 'muted'}
          icon={CalendarOff}
          accent="amber"
          to="/app/absences"
        />
        <SparkStatCard
          title="Étudiants à risque"
          value="47"
          subtitle="Moyenne < 10 ou ≥ 5 absences"
          delta="Action req."
          deltaTone="negative"
          icon={AlertTriangle}
          accent="red"
          to="/app/alerts"
        />
      </div>

      {/* Department Performance Table (Primary Executive View) + Attention Points */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className={`${CARD} overflow-hidden xl:col-span-8`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e6eb] px-5 py-3.5 dark:border-[#232830]">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                Tableau comparatif des départements
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
                Effectif étudiants, encadrement, taux de réussite et absentéisme
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {selectedRows.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleExport(true)}
                  className="rounded-md bg-[#1d4ed8] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#1e40af]"
                >
                  Exporter ({selectedRows.length})
                </button>
              )}
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-[#848e9a]"
                />
                <input
                  type="text"
                  placeholder="Filtrer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 w-40 rounded-md border border-[#d5dbe2] bg-[#f6f7f8] ps-8 pe-3 text-xs text-[#0f1419] focus:border-[#1d4ed8] focus:outline-none dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#f1f3f5] dark:focus:border-[#3b82f6]"
                />
              </div>
            </div>
          </div>

          {filteredDepartments.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="Aucun département trouvé"
              description="Modifiez votre filtre."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#e2e6eb] bg-[#f6f7f8] text-[11px] font-semibold uppercase tracking-wide text-[#64707d] dark:border-[#232830] dark:bg-[#101317] dark:text-[#848e9a]">
                    <th className="w-10 px-4 py-2.5 text-start">
                      <input
                        type="checkbox"
                        checked={
                          selectedRows.length === filteredDepartments.length &&
                          filteredDepartments.length > 0
                        }
                        onChange={handleSelectAll}
                        className="rounded border-slate-300 dark:border-[#3b434d]"
                        aria-label="Tout sélectionner"
                      />
                    </th>
                    <th className="px-4 py-2.5 text-start">Département</th>
                    <th className="px-3 py-2.5 text-end">Étud.</th>
                    <th className="px-3 py-2.5 text-end">Ratio</th>
                    <th className="px-4 py-2.5 text-start">Réussite</th>
                    <th className="px-4 py-2.5 text-end">Absences</th>
                    <th className="px-4 py-2.5 text-end">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e6eb] dark:divide-[#232830]">
                  {filteredDepartments.map((dept) => {
                    const selected = selectedRows.includes(dept.name);
                    return (
                      <tr
                        key={dept.name}
                        className={`transition-colors hover:bg-[#f6f7f8] dark:hover:bg-[#171b21] ${
                          selected ? 'bg-[#eff4ff] dark:bg-[#1d4ed8]/10' : ''
                        }`}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => handleSelectRow(dept.name)}
                            className="rounded border-slate-300 dark:border-[#3b434d]"
                            aria-label={`Sélectionner ${dept.name}`}
                          />
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-[#f3f4f6]">
                          {dept.name}
                        </td>
                        <td className="tabular-nums px-3 py-3 text-end text-xs text-slate-600 dark:text-[#d1d5db]">
                          {dept.students}
                        </td>
                        <td className="tabular-nums px-3 py-3 text-end font-mono text-[11px] text-slate-500 dark:text-[#9ca3af]">
                          1:{dept.teachers ? Math.round(dept.students / dept.teachers) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#eff1f4] dark:bg-[#1e232b]">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${dept.success}%`,
                                  backgroundColor:
                                    dept.success >= 80
                                      ? '#15803d'
                                      : dept.success >= 75
                                        ? '#1d4ed8'
                                        : '#be123c',
                                }}
                              />
                            </div>
                            <span className="tabular-nums text-xs font-semibold text-slate-800 dark:text-[#f3f4f6]">
                              {dept.success}%
                            </span>
                          </div>
                        </td>
                        <td className="tabular-nums px-4 py-3 text-end text-xs">
                          <span className={dept.absence > 12 ? 'font-semibold text-rose-700 dark:text-rose-400' : 'text-slate-600 dark:text-[#d1d5db]'}>
                            {dept.absence}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-end">
                          <Badge
                            dot
                            variant={
                              dept.success >= 80
                                ? 'success'
                                : dept.absence > 12
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {dept.success >= 80
                              ? 'Optimal'
                              : dept.absence > 12
                                ? 'À surveiller'
                                : 'Stable'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Decisions & Attention Points */}
        <div className="space-y-4 xl:col-span-4">
          <div className={`${CARD} p-5`}>
            <h2 className="mb-3 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              Points de vigilance & décisions
            </h2>
            <div className="space-y-2.5">
              {watchDepts.map((d) => (
                <div
                  key={d.name}
                  className="rounded-md border border-rose-200 bg-rose-50/60 p-3 dark:border-rose-500/30 dark:bg-rose-500/10"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">
                      {d.name}
                    </span>
                    <Badge variant="danger">Absentéisme {d.absence}%</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-[#9ca3af]">
                    Réussite {d.success}% · seuil d’alerte dépassé (12%)
                  </p>
                </div>
              ))}
              <Link
                to="/app/reclamations"
                className="flex items-center justify-between rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3 transition-colors hover:border-[#1d4ed8] dark:border-[#232830] dark:bg-[#171b21] dark:hover:border-[#3b82f6]"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">
                    Réclamations notes en attente
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-[#9ca3af]">
                    Arbitrage direction requis
                  </p>
                </div>
                <Badge variant="warning">6</Badge>
              </Link>
              <div className="flex items-center justify-between rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3 dark:border-[#232830] dark:bg-[#171b21]">
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">
                    Prochain Conseil Scientifique
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-[#9ca3af]">
                    Délibérations & nouveaux parcours
                  </p>
                </div>
                <span className="font-mono text-[11px] font-semibold text-[#1d4ed8] dark:text-[#60a5fa]">11 Juin</span>
              </div>
            </div>
          </div>

          <div className={`${CARD} p-5`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                Répartition LMD
              </h2>
              <BookOpen size={15} className="text-[#8b949e]" />
            </div>
            <div className="space-y-3">
              {LMD_BREAKDOWN.map((item) => {
                const pct = Math.round((item.students / 3428) * 100);
                return (
                  <div key={item.label}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-[#e5e7eb]">
                        {item.label}{' '}
                        <span className="text-slate-400 dark:text-[#8b949e]">
                          ({item.count} parcours)
                        </span>
                      </span>
                      <span className="tabular-nums font-semibold text-slate-700 dark:text-[#d1d5db]">
                        {item.students} · {pct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eff1f4] dark:bg-[#1e232b]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Single Meaningful Comparative Chart */}
      <div className={`${CARD} p-5`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              Réussite vs Absentéisme par département
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
              Comparaison directe pour identifier les écarts de performance entre les 6 départements FSB
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-[#9ca3af]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#1d4ed8] dark:bg-[#3b82f6]" /> Réussite (%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#94a3b8] dark:bg-[#64748b]" /> Absences (%)
            </span>
          </div>
        </div>
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={compareData} barGap={6} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={gridStroke} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: axisTick, fontSize: 12 }} />
              <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: axisTick, fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.03)' }}
                content={<CustomTooltip isDark={isDark} />}
              />
              <Bar dataKey="Réussite" unit="%" fill={isDark ? '#3b82f6' : '#1d4ed8'} radius={[4, 4, 0, 0]} maxBarSize={32} />
              <Bar dataKey="Absences" unit="%" fill={isDark ? '#64748b' : '#94a3b8'} radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Add Department Modal */}
      {showAddDepartmentForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
          onClick={() => setShowAddDepartmentForm(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fsb-modal-in w-full max-w-md rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-6 shadow-2xl dark:border-[#2a303a] dark:bg-[#13161b]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 dark:text-[#f3f4f6]">
                Ajouter un département
              </h3>
              <button
                type="button"
                onClick={() => setShowAddDepartmentForm(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1e232b]"
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submitDepartment} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-[#d1d5db]">
                  Nom du département
                </label>
                <input
                  type="text"
                  required
                  value={deptForm.name}
                  onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
                  className={inputCls}
                  placeholder="Ex: Biologie"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-[#d1d5db]">
                  Nombre d’étudiants
                </label>
                <input
                  type="number"
                  min={0}
                  value={deptForm.students}
                  onChange={(e) => setDeptForm((p) => ({ ...p, students: e.target.value }))}
                  className={inputCls}
                  placeholder="180"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDepartmentForm(false)}
                  className="rounded-md border border-[#d5dbe2] px-4 py-2 text-sm font-medium text-[#3e4852] hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e40af]"
                >
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddStudentForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
          onClick={() => setShowAddStudentForm(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fsb-modal-in w-full max-w-md rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-6 shadow-2xl dark:border-[#2a303a] dark:bg-[#13161b]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 dark:text-[#f3f4f6]">
                Ajouter un étudiant
              </h3>
              <button
                type="button"
                onClick={() => setShowAddStudentForm(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1e232b]"
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submitStudent} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-[#d1d5db]">Prénom</label>
                  <input
                    type="text"
                    required
                    value={studentForm.prenom}
                    onChange={(e) => setStudentForm((p) => ({ ...p, prenom: e.target.value }))}
                    className={inputCls}
                    placeholder="Youssef"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-[#d1d5db]">Nom</label>
                  <input
                    type="text"
                    required
                    value={studentForm.nom}
                    onChange={(e) => setStudentForm((p) => ({ ...p, nom: e.target.value }))}
                    className={inputCls}
                    placeholder="Khelifi"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-[#d1d5db]">CIN</label>
                <input
                  type="text"
                  required
                  value={studentForm.CIN}
                  onChange={(e) => setStudentForm((p) => ({ ...p, CIN: e.target.value }))}
                  className={inputCls}
                  placeholder="09123456"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-[#d1d5db]">Email</label>
                <input
                  type="email"
                  value={studentForm.email}
                  onChange={(e) => setStudentForm((p) => ({ ...p, email: e.target.value }))}
                  className={inputCls}
                  placeholder="youssef.khelifi@fsb.tn"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-[#d1d5db]">Département</label>
                <select
                  value={studentForm.departement}
                  onChange={(e) => setStudentForm((p) => ({ ...p, departement: e.target.value }))}
                  className={inputCls}
                >
                  <option value="">Sélectionner...</option>
                  {departments.map((dept) => (
                    <option key={dept.name} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddStudentForm(false)}
                  className="rounded-md border border-[#d5dbe2] px-4 py-2 text-sm font-medium text-[#3e4852] hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-md bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60"
                >
                  {submitting ? 'Ajout...' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DirectionDashboard;

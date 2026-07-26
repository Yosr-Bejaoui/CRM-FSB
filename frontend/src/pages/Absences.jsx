import { useState, useEffect } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import StatCard from '../components/ui/StatCard';
import Avatar from '../components/ui/Avatar';
import { CalendarOff, FileCheck, Search, Filter, Plus, Edit2, Trash2, CheckCircle, Check, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { apiGet, apiPost } from '../api/client';
import { downloadCSV } from '../utils/downloadCSV';

const inputCls = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20';
const selectCls = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20';

const Absences = () => {
  const { can, user, role } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [absences, setAbsences] = useState([]);
  const [students, setStudents] = useState([]);
  const [coursList, setCoursList] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedModule, setSelectedModule] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [loading, setLoading] = useState(true);

  const isTeacher = can('absences.manage');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [newAbsence, setNewAbsence] = useState({ etudiantId: '', coursId: '', date: '', type: 'absence', justifiee: false });
  const [toast, setToast] = useState(null);
  const [historyStudent, setHistoryStudent] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    Promise.all([
      apiGet('/absences'),
      apiGet('/students'),
      apiGet('/cours'),
    ]).then(([absencesData, studentsData, coursData]) => {
      const studs = Array.isArray(studentsData) ? studentsData : [];
      const courses = Array.isArray(coursData) ? coursData : [];
      const abs = Array.isArray(absencesData) ? absencesData : [];

      const studentsMap = Object.fromEntries(studs.map(s => [s.id, s]));
      const coursMap = Object.fromEntries(courses.map(c => [c.id, c]));

      const transformed = abs.map(a => ({
        id: a.id,
        etudiantId: a.etudiantId,
        studentName: studentsMap[a.etudiantId]
          ? `${studentsMap[a.etudiantId].prenom} ${studentsMap[a.etudiantId].nom}`
          : 'Inconnu',
        course: coursMap[a.coursId]?.intitule || 'Inconnu',
        type: coursMap[a.coursId]?.type || 'Cours',
        date: new Date(a.date).toISOString().slice(0, 10),
        status: a.justifiee ? 'Justifiée' : 'Non justifiée',
        justifiee: a.justifiee,
        absenceType: a.type || 'absence',
      }));

      setStudents(studs);
      setCoursList(courses);
      setAbsences(transformed);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  const groups = [...new Set(students.map(s => s.groupeId?.nom).filter(Boolean))];
  const modules = [...new Set(coursList.map(c => c.intitule).filter(Boolean))];

  useEffect(() => {
    if (groups.length > 0 && !selectedGroup) setSelectedGroup(groups[0]);
  }, [groups, selectedGroup]);

  useEffect(() => {
    if (modules.length > 0 && !selectedModule) setSelectedModule(modules[0]);
  }, [modules, selectedModule]);

  const groupStudents = students.filter(s => s.groupeId?.nom === selectedGroup);

  const roleFilteredAbsences = role === 'ETUDIANT'
    ? absences.filter(a => a.etudiantId === user?.id)
    : absences;

  const filtered = roleFilteredAbsences.filter((a) => {
    const matchesSearch = a.studentName.toLowerCase().includes(search.toLowerCase()) || a.course.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || a.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleDelete = (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer cette absence ?')) {
      setAbsences(absences.filter(a => a.id !== id));
    }
  };

  const handleJustify = (id) => {
    setAbsences(absences.map(a => a.id === id ? { ...a, status: 'Justifiée', justifiee: true } : a));
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  const getTodayAbsence = (studentId) =>
    absences.find((a) => a.etudiantId === studentId && a.date === todayStr);

  const handleMarkPresent = async (student) => {
    const existing = getTodayAbsence(student.id);
    if (!existing) {
      showToast(`${student.prenom} est déjà marqué présent`, 'error');
      return;
    }
    if (existing.justifiee) return;
    setAbsences(absences.map((a) => a.id === existing.id ? { ...a, status: 'Justifiée', justifiee: true } : a));
    showToast(`${student.prenom} ${student.nom} marqué présent`);
  };

  const handleMarkAbsent = async (student) => {
    if (getTodayAbsence(student.id)) {
      showToast(`${student.prenom} est déjà marqué absent`, 'error');
      return;
    }
    const cours = coursList.find((c) => c.intitule === selectedModule);
    if (!cours) {
      showToast("Sélectionnez un module d'abord", 'error');
      return;
    }
    try {
      await apiPost('/absences', {
        etudiantId: student.id,
        coursId: cours.id,
        date: new Date().toISOString(),
        type: 'absence',
        justifiee: false,
      });
      const absencesData = await apiGet('/absences');
      const studs = students;
      const courses = coursList;
      const studentsMap = Object.fromEntries(studs.map((s) => [s.id, s]));
      const coursMap = Object.fromEntries(courses.map((c) => [c.id, c]));
      const transformed = (Array.isArray(absencesData) ? absencesData : []).map((a) => ({
        id: a.id,
        etudiantId: a.etudiantId,
        studentName: studentsMap[a.etudiantId] ? `${studentsMap[a.etudiantId].prenom} ${studentsMap[a.etudiantId].nom}` : 'Inconnu',
        course: coursMap[a.coursId]?.intitule || 'Inconnu',
        type: coursMap[a.coursId]?.type || 'Cours',
        date: new Date(a.date).toISOString().slice(0, 10),
        status: a.justifiee ? 'Justifiée' : 'Non justifiée',
        justifiee: a.justifiee,
        absenceType: a.type || 'absence',
      }));
      setAbsences(transformed);
      showToast(`${student.prenom} ${student.nom} marqué absent`);
    } catch (err) {
      showToast(err.message || "Erreur lors de l'enregistrement", 'error');
    }
  };

  const handleExport = () => {
    const headers = ['Étudiant', 'Matière', 'Type', 'Date', 'Statut'];
    const rows = filtered.map(a => [a.studentName, a.course, a.type, new Date(a.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }), a.status]);
    downloadCSV(headers, rows, `absences_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const handleAddAbsence = async (e) => {
    e.preventDefault();
    if (!newAbsence.etudiantId || !newAbsence.coursId || !newAbsence.date) {
      showToast('Veuillez remplir tous les champs obligatoires', 'error');
      return;
    }
    try {
      setAddLoading(true);
      await apiPost('/absences', {
        etudiantId: newAbsence.etudiantId,
        coursId: newAbsence.coursId,
        date: new Date(newAbsence.date).toISOString(),
        type: newAbsence.type,
        justifiee: newAbsence.justifiee,
      });
      setShowAddModal(false);
      setNewAbsence({ etudiantId: '', coursId: '', date: '', type: 'absence', justifiee: false });
      showToast('Absence ajoutée avec succès');
      const absencesData = await apiGet('/absences');
      const studs = students;
      const courses = coursList;
      const studentsMap = Object.fromEntries(studs.map(s => [s.id, s]));
      const coursMap = Object.fromEntries(courses.map(c => [c.id, c]));
      const transformed = (Array.isArray(absencesData) ? absencesData : []).map(a => ({
        id: a.id,
        etudiantId: a.etudiantId,
        studentName: studentsMap[a.etudiantId] ? `${studentsMap[a.etudiantId].prenom} ${studentsMap[a.etudiantId].nom}` : 'Inconnu',
        course: coursMap[a.coursId]?.intitule || 'Inconnu',
        type: coursMap[a.coursId]?.type || 'Cours',
        date: new Date(a.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }),
        status: a.justifiee ? 'Justifiée' : 'Non justifiée',
        justifiee: a.justifiee,
        absenceType: a.type || 'absence',
      }));
      setAbsences(transformed);
    } catch (err) {
      showToast(err.message || "Erreur lors de l'ajout", 'error');
    } finally {
      setAddLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Gestion des Absences" description="Suivi et gestion des présences" />
        <div className="flex items-center justify-center py-20 text-slate-500">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className={`fixed right-6 top-6 z-50 flex items-center gap-3 rounded-xl px-5 py-3 text-sm font-medium shadow-lg transition-all ${
          toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
        }`}>
          {toast.message}
          <button onClick={() => setToast(null)} className="ml-1 rounded p-0.5 hover:bg-white/20">
            <X size={14} />
          </button>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => !addLoading && setShowAddModal(false)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Ajouter une absence</h2>
              <button onClick={() => !addLoading && setShowAddModal(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <form onSubmit={handleAddAbsence} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Étudiant *</label>
                <select required value={newAbsence.etudiantId} onChange={(e) => setNewAbsence({ ...newAbsence, etudiantId: e.target.value })} className={selectCls}>
                  <option value="">— Sélectionner un étudiant —</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>{s.prenom} {s.nom} ({s.groupeId?.nom || '—'})</option>
                  ))}
                </select>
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

      <PageHeader
        title="Gestion des Absences"
        description="Suivi et gestion des présences"
        actions={
          <>
            <button onClick={handleExport} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
              Exporter
            </button>
            {isTeacher && (
              <>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
                >
                  <Plus size={16} />
                  Ajouter une absence
                </button>
                <button
                  onClick={() => setViewMode('entry')}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium shadow-sm ${viewMode === 'entry' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                >
                  <Plus size={16} />
                  Gestion par groupe
                </button>
              </>
            )}
          </>
        }
      />

      {viewMode === 'list' && (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard title="Total des absences" value={roleFilteredAbsences.length} icon={CalendarOff} iconBg="bg-blue-50" iconColor="text-blue-600" />
            <StatCard title="Justifiées" value={roleFilteredAbsences.filter(a => a.status === 'Justifiée').length} icon={FileCheck} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
            <StatCard title="Non justifiées" value={roleFilteredAbsences.filter(a => a.status === 'Non justifiée').length} icon={CalendarOff} iconBg="bg-rose-50" iconColor="text-rose-600" />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative max-w-md flex-1">
                <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher par étudiant, matière..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div className="flex items-center gap-2">
                <select
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">Tous les statuts</option>
                  <option value="Justifiée">Justifiées</option>
                  <option value="Non justifiée">Non justifiées</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80">
                  <tr className="border-b border-slate-100">
                    <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Étudiant</th>
                    <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Matière / Type</th>
                    <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                    <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
                    {isTeacher && (
                      <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((a) => (
                    <tr key={a.id} className="group hover:bg-blue-50/30">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={a.studentName} size="sm" />
                          <span className="font-medium text-slate-900">{a.studentName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-700">{a.course}</p>
                        <p className="text-xs text-slate-400">{a.type}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{new Date(a.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</td>
                      <td className="px-6 py-4">
                        <Badge variant={a.status === 'Justifiée' ? 'success' : 'danger'}>{a.status}</Badge>
                      </td>
                      {isTeacher && (
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                            {a.status === 'Non justifiée' && (
                              <button onClick={() => handleJustify(a.id)} className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50" title="Justifier">
                                <CheckCircle size={16} />
                              </button>
                            )}
                            <button className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50" title="Modifier">
                              <Edit2 size={16} />
                            </button>
                            <button onClick={() => handleDelete(a.id)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50" title="Supprimer">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="py-12 text-center text-sm text-slate-500">Aucune absence trouvée.</div>
              )}
            </div>
          </div>
        </>
      )}

      {viewMode === 'entry' && isTeacher && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Gestion des absences par groupe</h2>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Groupe</label>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {groups.map((group) => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Module</label>
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {modules.map((module) => (
                  <option key={module} value={module}>{module}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Étudiant</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">CIN</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Total absences</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Présent aujourd'hui</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groupStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{student.prenom} {student.nom}</td>
                    <td className="px-4 py-3 text-slate-600">{student.CIN}</td>
                    <td className="px-4 py-3">
                      <Badge variant={student.absences <= 2 ? 'success' : student.absences <= 4 ? 'warning' : 'danger'}>
                        {student.absences}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleMarkPresent(student)}
                          className="p-1 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          title="Marquer présent"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={() => handleMarkAbsent(student)}
                          className="p-1 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                          title="Marquer absent"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setHistoryStudent(student)}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                      >
                        Voir historique
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {historyStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setHistoryStudent(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Historique — {historyStudent.prenom} {historyStudent.nom}
              </h2>
              <button onClick={() => setHistoryStudent(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            {absences.filter((a) => a.etudiantId === historyStudent.id).length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">Aucune absence enregistrée</p>
            ) : (
              <ul className="divide-y divide-slate-50">
                {absences
                  .filter((a) => a.etudiantId === historyStudent.id)
                  .map((a) => (
                    <li key={a.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-medium text-slate-800">{a.course}</p>
                        <p className="text-xs text-slate-500">{new Date(a.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })} · {a.absenceType}</p>
                      </div>
                      <Badge variant={a.status === 'Justifiée' ? 'success' : 'danger'}>{a.status}</Badge>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Absences;

import { useState, useEffect } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import { useAuth } from '../hooks/useAuth';
import { apiGet, apiPost } from '../api/client';
import { Search, Plus, Edit2, Trash2, GraduationCap, Download, X, Save } from 'lucide-react';
import { downloadCSV } from '../utils/downloadCSV';

const Notes = () => {
  const { can, user, role } = useAuth();
  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('1');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedModule, setSelectedModule] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [localNotes, setLocalNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [coursList, setCoursList] = useState([]);

  const isTeacher = can('notes.manage');

  const [editModal, setEditModal] = useState({ open: false, note: null });
  const [editForm, setEditForm] = useState({ valeur: '', session: 'ordinaire', semestre: '1' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [groupGrades, setGroupGrades] = useState({});

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = async () => {
    try {
      const [notesData, studentsData, coursData] = await Promise.all([
        apiGet('/notes'), apiGet('/students'), apiGet('/cours'),
      ]);
      const studentsArr = Array.isArray(studentsData) ? studentsData : [];
      const coursArr = Array.isArray(coursData) ? coursData : [];
      const notesArr = Array.isArray(notesData) ? notesData : [];

      setStudents(studentsArr);
      setCoursList(coursArr);

      const studentsMap = Object.fromEntries(studentsArr.map(s => [s.id, s]));
      const coursMap = Object.fromEntries(coursArr.map(c => [c.id, c]));

      const transformed = notesArr.map(n => ({
        id: n.id,
        etudiantId: n.etudiantId,
        coursId: n.coursId,
        studentName: studentsMap[n.etudiantId]
          ? `${studentsMap[n.etudiantId].prenom} ${studentsMap[n.etudiantId].nom}`
          : 'Inconnu',
        course: coursMap[n.coursId]?.intitule || 'Inconnu',
        semestre: String(n.semestre || '1'),
        valeur: n.valeur,
        session: n.session || 'ordinaire',
      }));

      const roleFiltered = role === 'ETUDIANT'
        ? transformed.filter(n => n.etudiantId === user?.id)
        : transformed;

      setLocalNotes(roleFiltered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [role, user]);

  const groups = [...new Set(students.map(s => s.groupeId?.nom).filter(Boolean))];
  const modules = [...new Set(coursList.map(c => c.intitule).filter(Boolean))];

  useEffect(() => {
    if (groups.length > 0 && !selectedGroup) setSelectedGroup(groups[0]);
  }, [groups, selectedGroup]);

  useEffect(() => {
    if (modules.length > 0 && !selectedModule) setSelectedModule(modules[0]);
  }, [modules, selectedModule]);

  const groupStudents = students.filter(s => s.groupeId?.nom === selectedGroup);

  const filtered = localNotes.filter((n) => {
    const matchesSearch = n.studentName.toLowerCase().includes(search.toLowerCase()) || n.course.toLowerCase().includes(search.toLowerCase());
    const matchesSemester = n.semestre === semester;
    return matchesSearch && matchesSemester;
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette note ?')) return;
    try {
      await apiPost(`/notes/${id}`, null, 'DELETE');
      showToast('Note supprimée');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Erreur lors de la suppression', 'error');
    }
  };

  const handleEdit = (note) => {
    setEditForm({ valeur: String(note.valeur), session: note.session, semestre: note.semestre });
    setEditModal({ open: true, note });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editModal.note) return;
    setSaving(true);
    try {
      await apiPost(`/notes/${editModal.note.id}`, {
        valeur: parseFloat(editForm.valeur),
        session: editForm.session,
        semestre: parseInt(editForm.semestre),
      }, 'PATCH');
      setEditModal({ open: false, note: null });
      showToast('Note mise à jour');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Erreur lors de la mise à jour', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleGroupGradeChange = (studentId, value) => {
    setGroupGrades(prev => ({ ...prev, [studentId]: value }));
  };

  const handleSaveGroup = async () => {
    const cours = coursList.find(c => c.intitule === selectedModule);
    if (!cours) {
      showToast("Sélectionnez un module", 'error');
      return;
    }
    const entries = groupStudents
      .filter(s => groupGrades[s.id] !== undefined && groupGrades[s.id] !== '')
      .map(s => ({
        etudiantId: s.id,
        coursId: cours.id,
        valeur: parseFloat(groupGrades[s.id]),
        semestre: parseInt(semester),
        session: 'ordinaire',
      }));

    if (entries.length === 0) {
      showToast("Aucune note à enregistrer", 'error');
      return;
    }

    setSaving(true);
    try {
      for (const entry of entries) {
        await apiPost('/notes', entry);
      }
      setGroupGrades({});
      showToast(`${entries.length} note(s) enregistrée(s)`);
      await loadData();
    } catch (err) {
      showToast(err.message || "Erreur lors de l'enregistrement", 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const headers = ['Étudiant', 'Matière', 'Semestre', 'Note', 'Session'];
    const rows = filtered.map(n => [n.studentName, n.course, `Semestre ${n.semestre}`, n.valeur, n.session]);
    downloadCSV(headers, rows, `notes_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-slate-500 text-sm">Chargement...</p>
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
          <button onClick={() => setToast(null)} className="ml-1 rounded p-0.5 hover:bg-white/20"><X size={14} /></button>
        </div>
      )}

      {editModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => !saving && setEditModal({ open: false, note: null })}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Modifier la note</h2>
              <button onClick={() => setEditModal({ open: false, note: null })} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm text-slate-600">
                <span className="font-medium">{editModal.note?.studentName}</span> — {editModal.note?.course}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Note /20 *</label>
                <input type="number" min="0" max="20" step="0.5" required value={editForm.valeur}
                  onChange={(e) => setEditForm({ ...editForm, valeur: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Session</label>
                  <select value={editForm.session} onChange={(e) => setEditForm({ ...editForm, session: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="ordinaire">Ordinaire</option>
                    <option value="rattrapage">Rattrapage</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Semestre</label>
                  <select value={editForm.semestre} onChange={(e) => setEditForm({ ...editForm, semestre: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="1">Semestre 1</option>
                    <option value="2">Semestre 2</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditModal({ open: false, note: null })} disabled={saving} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50">Annuler</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Enregistrement…' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PageHeader
        title="Gestion des Notes"
        description="Consultez et gérez les résultats d'évaluation"
        actions={
          <>
            <button onClick={handleExport} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
              <Download size={16} />
              Exporter
            </button>
            {isTeacher && (
              <>
                <button
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium shadow-sm ${viewMode === 'list' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                >
                  Liste des notes
                </button>
                <button
                  onClick={() => setViewMode('entry')}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium shadow-sm ${viewMode === 'entry' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                >
                  <Plus size={16} />
                  Saisie par groupe
                </button>
              </>
            )}
          </>
        }
      />

      {viewMode === 'list' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par étudiant, matière..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
              {['1', '2'].map(s => (
                <button key={s} onClick={() => setSemester(s)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${semester === s ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                  Semestre {s}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80">
                <tr className="border-b border-slate-100">
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Étudiant</th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Matière</th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">Note</th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">Session</th>
                  {isTeacher && (
                    <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((n) => (
                  <tr key={n.id} className="group hover:bg-blue-50/30">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={n.studentName} size="sm" />
                        <span className="font-medium text-slate-900">{n.studentName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">{n.course}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`font-semibold ${n.valeur >= 10 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {n.valeur}/20
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge variant={n.session === 'rattrapage' ? 'warning' : 'brand'}>{n.session}</Badge>
                    </td>
                    {isTeacher && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                          <button onClick={() => handleEdit(n)} className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50" title="Modifier">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => handleDelete(n.id)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50" title="Supprimer">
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
              <div className="py-12 text-center text-sm text-slate-500">Aucune note trouvée.</div>
            )}
          </div>
        </div>
      )}

      {viewMode === 'entry' && isTeacher && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Saisie des notes par groupe</h2>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Groupe</label>
              <select value={selectedGroup} onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                {groups.map((group) => (<option key={group} value={group}>{group}</option>))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Module</label>
              <select value={selectedModule} onChange={(e) => setSelectedModule(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                {modules.map((module) => (<option key={module} value={module}>{module}</option>))}
              </select>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Étudiant</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">CIN</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Note /20</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groupStudents.map((student) => {
                  const val = parseFloat(groupGrades[student.id]);
                  const hasGrade = !isNaN(val);
                  return (
                    <tr key={student.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{student.prenom} {student.nom}</td>
                      <td className="px-4 py-3 text-slate-600">{student.CIN}</td>
                      <td className="px-4 py-3">
                        <input type="number" min="0" max="20" step="0.5" placeholder="—"
                          value={groupGrades[student.id] ?? ''}
                          onChange={(e) => handleGroupGradeChange(student.id, e.target.value)}
                          className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                      </td>
                      <td className="px-4 py-3">
                        {hasGrade ? (
                          <Badge variant={val >= 10 ? 'success' : 'danger'}>{val >= 10 ? 'Admis' : 'Non admis'}</Badge>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {groupStudents.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-400">Aucun étudiant dans ce groupe</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-3">
            <button onClick={() => setViewMode('list')} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Annuler
            </button>
            <button onClick={handleSaveGroup} disabled={saving} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
              <Save size={16} />
              {saving ? 'Enregistrement…' : 'Enregistrer les notes'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notes;

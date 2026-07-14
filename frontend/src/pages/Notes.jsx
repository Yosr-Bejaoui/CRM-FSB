import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import { useAuth } from '../hooks/useAuth';
import { Search, Plus, Edit2, Trash2, GraduationCap, Download } from 'lucide-react';

const MOCK_NOTES = [
  { id: 1, studentName: 'Alice Dupont', course: 'Base de données', semestre: '1', cc: 14, examen: 16, moyenne: 15.2 },
  { id: 2, studentName: 'Alice Dupont', course: 'Java avancé', semestre: '1', cc: 12, examen: 13, moyenne: 12.6 },
  { id: 3, studentName: 'Rami Trabelsi', course: 'Réseaux', semestre: '1', cc: 10, examen: 8, moyenne: 8.8 },
  { id: 4, studentName: 'Ahmed Ben Salah', course: 'Base de données', semestre: '1', cc: 16, examen: 18, moyenne: 17.2 },
];

const Notes = () => {
  const { can, user, role } = useAuth();
  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('1');
  const [selectedGroup, setSelectedGroup] = useState('GL-31');
  const [selectedModule, setSelectedModule] = useState('Base de données');
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'entry'
  
  const isTeacher = can('notes.manage');

  const groups = ['GL-31', 'GL-32', 'GL-33'];
  const modules = ['Base de données', 'Java avancé', 'Réseaux', 'Web Development'];

  const groupStudents = [
    { id: 1, name: 'Alice Martin', cin: '12345678', currentGrade: 14.5, absences: 2 },
    { id: 2, name: 'Bernard Dubois', cin: '23456789', currentGrade: 12.0, absences: 5 },
    { id: 3, name: 'Charlotte Bernard', cin: '34567890', currentGrade: 16.5, absences: 1 },
    { id: 4, name: 'David Petit', cin: '45678901', currentGrade: 11.0, absences: 4 },
    { id: 5, name: 'Emma Leroy', cin: '56789012', currentGrade: 15.0, absences: 0 },
  ];

  const roleFilteredNotes = MOCK_NOTES.filter(n => {
    if (role === 'ETUDIANT') {
      return n.studentName.toLowerCase().includes(user?.nom?.toLowerCase() || '');
    }
    return true;
  });

  const [localNotes, setLocalNotes] = useState(roleFilteredNotes);

  const filtered = localNotes.filter((n) => {
    const matchesSearch = n.studentName.toLowerCase().includes(search.toLowerCase()) || n.course.toLowerCase().includes(search.toLowerCase());
    const matchesSemester = n.semestre === semester;
    return matchesSearch && matchesSemester;
  });

  const handleDelete = (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer cette note ?')) {
      setLocalNotes(localNotes.filter(n => n.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion des Notes"
        description="Consultez et gérez les résultats d'évaluation"
        actions={
          <>
            <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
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
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par étudiant, matière..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
              {['1', '2'].map(s => (
                <button
                  key={s}
                  onClick={() => setSemester(s)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                    semester === s ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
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
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">Note CC</th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">Note Examen</th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">Moyenne</th>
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
                    <td className="px-6 py-4 text-center font-mono text-slate-600">{n.cc}</td>
                    <td className="px-6 py-4 text-center font-mono text-slate-600">{n.examen}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`font-semibold ${n.moyenne >= 10 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {n.moyenne.toFixed(2)}
                      </span>
                    </td>
                    {isTeacher && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                          <button className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50" title="Modifier">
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
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Note actuelle</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Nouvelle note</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groupStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{student.name}</td>
                    <td className="px-4 py-3 text-slate-600">{student.cin}</td>
                    <td className="px-4 py-3 text-slate-600">{student.currentGrade}/20</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.5"
                        defaultValue={student.currentGrade}
                        className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={student.currentGrade >= 10 ? 'success' : 'danger'}>
                        {student.currentGrade >= 10 ? 'Validé' : 'Non validé'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-3">
            <button className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Annuler
            </button>
            <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
              Enregistrer les notes
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notes;

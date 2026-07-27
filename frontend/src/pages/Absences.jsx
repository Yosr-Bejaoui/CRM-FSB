import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import StatCard from '../components/ui/StatCard';
import Avatar from '../components/ui/Avatar';
import { CalendarOff, FileCheck, Search, Filter, Plus, Edit2, Trash2, CheckCircle, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const MOCK_ABSENCES = [
  { id: 1, studentName: 'Alice Dupont', course: 'Base de données', type: 'Cours', date: '12 Juin 2025', status: 'Non justifiée' },
  { id: 2, studentName: 'Alice Dupont', course: 'Java avancé', type: 'TD', date: '10 Juin 2025', status: 'Justifiée' },
  { id: 3, studentName: 'Rami Trabelsi', course: 'Réseaux', type: 'TP', date: '05 Juin 2025', status: 'Non justifiée' },
  { id: 4, studentName: 'Ahmed Ben Salah', course: 'Base de données', type: 'TD', date: '01 Juin 2025', status: 'Justifiée' },
];

const Absences = () => {
  const { can, user, role } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [absences, setAbsences] = useState(MOCK_ABSENCES);
  const [selectedGroup, setSelectedGroup] = useState('GL-31');
  const [selectedModule, setSelectedModule] = useState('Base de données');
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'entry'

  const isTeacher = can('absences.manage');

  const groups = ['GL-31', 'GL-32', 'GL-33'];
  const modules = ['Base de données', 'Java avancé', 'Réseaux', 'Web Development'];

  const groupStudents = [
    { id: 1, name: 'Alice Martin', cin: '12345678', currentGrade: 14.5, absences: 2 },
    { id: 2, name: 'Bernard Dubois', cin: '23456789', currentGrade: 12.0, absences: 5 },
    { id: 3, name: 'Charlotte Bernard', cin: '34567890', currentGrade: 16.5, absences: 1 },
    { id: 4, name: 'David Petit', cin: '45678901', currentGrade: 11.0, absences: 4 },
    { id: 5, name: 'Emma Leroy', cin: '56789012', currentGrade: 15.0, absences: 0 },
  ];

  // Filter based on role (students only see their own, teachers see all or their groups)
  const roleFilteredAbsences = MOCK_ABSENCES.filter(a => {
    if (role === 'ETUDIANT') {
      return a.studentName.toLowerCase().includes(user?.nom?.toLowerCase() || '');
    }
    return true;
  });

  const [localAbsences, setLocalAbsences] = useState(roleFilteredAbsences);

  const filtered = localAbsences.filter((a) => {
    const matchesSearch = a.studentName.toLowerCase().includes(search.toLowerCase()) || a.course.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || a.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleDelete = (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer cette absence ?')) {
      setLocalAbsences(localAbsences.filter(a => a.id !== id));
    }
  };

  const handleJustify = (id) => {
    setLocalAbsences(localAbsences.map(a => a.id === id ? { ...a, status: 'Justifiée' } : a));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion des Absences"
        description="Suivi et gestion des présences"
        actions={
          <>
            <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
              Exporter
            </button>
            {isTeacher && (
              <>
                <button
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium shadow-sm ${viewMode === 'list' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                >
                  Liste des absences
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
            <StatCard title="Total des absences" value={localAbsences.length} icon={CalendarOff} iconBg="bg-blue-50" iconColor="text-blue-600" />
            <StatCard title="Justifiées" value={localAbsences.filter(a => a.status === 'Justifiée').length} icon={FileCheck} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
            <StatCard title="Non justifiées" value={localAbsences.filter(a => a.status === 'Non justifiée').length} icon={CalendarOff} iconBg="bg-rose-50" iconColor="text-rose-600" />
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
                      <td className="px-6 py-4 text-slate-600">{a.date}</td>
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
                    <td className="px-4 py-3 font-medium text-slate-900">{student.name}</td>
                    <td className="px-4 py-3 text-slate-600">{student.cin}</td>
                    <td className="px-4 py-3">
                      <Badge variant={student.absences <= 2 ? 'success' : student.absences <= 4 ? 'warning' : 'danger'}>
                        {student.absences}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button className="p-1 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100">
                          <Check size={16} />
                        </button>
                        <button className="p-1 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100">
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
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
    </div>
  );
};

export default Absences;

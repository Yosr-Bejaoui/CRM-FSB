import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search, Plus, Filter, Download, MoreHorizontal,
  ChevronLeft, ChevronRight, Mail, Phone, X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { COURSE_ASSIGNMENTS, MOCK_STUDENTS as mockStudents, TEACHERS } from '../../data/mockData';

const statusVariant = { Actif: 'success', 'À risque': 'danger', Inactif: 'neutral' };

const PAGE_CONFIG = {
  ETUDIANT:           { title: 'Étudiants',               description: 'Accès non autorisé' },
  ENSEIGNANT:         { title: 'Mes groupes',              description: 'Étudiants de vos modules enseignés' },
  AGENT_ADMINISTRATIF:{ title: 'Gestion des étudiants',   description: 'Module 2 — Profils, recherche avancée et dossiers 360°' },
  CHEF_DEPARTEMENT:   { title: 'Étudiants du département', description: 'Département Informatique — suivi et analytics' },
  DIRECTION:          { title: 'Étudiants',               description: 'Vue stratégique — suivi et indicateurs de risque' },
  ADMIN:              { title: 'Gestion des étudiants',   description: 'Accès administrateur complet' },
};

const PAGE_SIZE = 5;

const StudentList = () => {
  const { role, can } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch]   = useState('');
  const [filter, setFilter]   = useState(role === 'DIRECTION' ? 'risk' : 'all');
  const [page, setPage]       = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [groupFilter, setGroupFilter] = useState('');

  useEffect(() => {
    const group = searchParams.get('group') ?? '';
    setGroupFilter(group);
    setPage(1);
  }, [searchParams]);

  const config = PAGE_CONFIG[role] ?? PAGE_CONFIG.AGENT_ADMINISTRATIF;
  const teacher = TEACHERS.find(
    (item) => item.id === String(useAuth().user?.id)
      || (item.email && item.email === useAuth().user?.email)
      || (item.nom === useAuth().user?.nom && item.prenom === useAuth().user?.prenom),
  ) ?? TEACHERS[1];

  let students = [...mockStudents];
  if (role === 'ENSEIGNANT') {
    const assignedGroups = [...new Set(
      COURSE_ASSIGNMENTS.filter((course) => course.teacherId === teacher.id).map((course) => course.group),
    )];
    students = students.filter((student) => assignedGroups.includes(student.group));
  } else if (role === 'CHEF_DEPARTEMENT') {
    students = students.filter(s => s.departement === 'Informatique');
  } else if (role === 'DIRECTION') {
    students = students.filter(s => s.status === 'À risque');
  }

  const allGroups = [...new Set(students.map(s => s.group))].sort();

  const filtered = students.filter(student => {
    const q = search.toLowerCase();
    const matchesSearch =
      student.name.toLowerCase().includes(q) ||
      student.email.toLowerCase().includes(q) ||
      student.cin.includes(q) ||
      student.group.toLowerCase().includes(q) ||
      student.specialite.toLowerCase().includes(q) ||
      student.niveau.toLowerCase().includes(q);

    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && student.status === 'Actif') ||
      (filter === 'risk'   && student.status === 'À risque');

    const matchesGroup = !groupFilter || student.group === groupFilter;

    return matchesSearch && matchesFilter && matchesGroup;
  });

  // Real pagination
  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage    = Math.min(page, totalPages);
  const paginated   = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSearch = (val) => { setSearch(val); setPage(1); };
  const handleFilter = (val) => { setFilter(val); setPage(1); };
  const handleGroup  = (val) => {
    setGroupFilter(val);
    setPage(1);

    const nextParams = new URLSearchParams(searchParams);
    if (val) {
      nextParams.set('group', val);
    } else {
      nextParams.delete('group');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleExport = () => {
    const header  = 'Nom,CIN,Email,Groupe,Spécialité,Niveau,Statut,Moyenne';
    const rows    = filtered.map(s =>
      `"${s.name}","${s.cin}","${s.email}","${s.group}","${s.specialite}","${s.niveau}","${s.status}","${s.grade}"`
    );
    const csv  = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'etudiants_fsb.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <>
            {can('students.search') && (
              <button
                onClick={handleExport}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
              >
                <Download size={16} />
                Exporter CSV
              </button>
            )}
            {can('students.create') && (
              <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
                <Plus size={16} />
                Ajouter un étudiant
              </button>
            )}
          </>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {/* Search + filters bar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-md flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Rechercher par nom, CIN, spécialité, niveau, groupe..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            {[
              { key: 'all',    label: 'Tous' },
              { key: 'active', label: 'Actifs' },
              { key: 'risk',   label: 'À risque' },
            ].map(item => (
              <button
                key={item.key}
                onClick={() => handleFilter(item.key)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  filter === item.key ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                showFilters || groupFilter ? 'border-blue-300 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Filter size={14} />
              Filtres
              {groupFilter && <span className="ml-1 rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] text-white">1</span>}
            </button>
          </div>
        </div>

        {/* Advanced filter panel */}
        {showFilters && (
          <div className="flex items-center gap-4 border-b border-slate-100 bg-slate-50/60 px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Groupe :</span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleGroup('')}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${!groupFilter ? 'bg-blue-100 text-blue-700' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                Tous
              </button>
              {allGroups.map(g => (
                <button
                  key={g}
                  onClick={() => handleGroup(g)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${groupFilter === g ? 'bg-blue-100 text-blue-700' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {g}
                </button>
              ))}
            </div>
            {groupFilter && (
              <button onClick={() => handleGroup('')} className="ml-auto text-slate-400 hover:text-slate-600">
                <X size={14} />
              </button>
            )}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Étudiant</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">CIN</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Contact</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Spécialité / Niveau</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Groupe</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Moyenne</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
                {can('students.view360') && (
                  <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-16 text-center">
                    <p className="text-sm font-medium text-slate-600">Aucun étudiant trouvé</p>
                    <p className="mt-1 text-xs text-slate-400">Modifiez vos critères de recherche</p>
                  </td>
                </tr>
              ) : paginated.map(student => (
                <tr key={student.id} className="group hover:bg-blue-50/30">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={student.name} size="sm" />
                      <div>
                        <p className="font-medium text-slate-900">{student.name}</p>
                        <p className="text-xs text-slate-400">{student.year}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-600">{student.cin}</td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Mail size={12} className="text-slate-400" />
                        <span className="text-xs">{student.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Phone size={12} className="text-slate-400" />
                        <span className="text-xs">{student.phone}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-700">{student.specialite}</p>
                    <p className="text-xs text-slate-400">{student.niveau}</p>
                  </td>
                  <td className="px-6 py-4"><Badge variant="brand">{student.group}</Badge></td>
                  <td className="px-6 py-4">
                    <span className={`font-semibold ${parseFloat(student.grade) < 10 ? 'text-rose-600' : 'text-slate-800'}`}>
                      {student.grade}
                    </span>
                    <span className="text-xs text-slate-400"> / 20</span>
                  </td>
                  <td className="px-6 py-4"><Badge variant={statusVariant[student.status]}>{student.status}</Badge></td>
                  {can('students.view360') && (
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <Link
                          to={`/students/${student.id}`}
                          className="rounded-lg px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50"
                        >
                          Dossier 360°
                        </Link>
                        <button className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
                          <MoreHorizontal size={16} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Real pagination footer */}
        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
          <p className="text-sm text-slate-500">
            <span className="font-medium text-slate-700">{filtered.length}</span> étudiant(s) ·
            page <span className="font-medium text-slate-700">{safePage}</span> / {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`rounded-lg px-3 py-1 text-sm font-medium transition-colors ${
                  n === safePage ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentList;

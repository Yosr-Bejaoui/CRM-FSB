import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Plus, Filter, Download, MoreHorizontal,
  ChevronLeft, ChevronRight, Mail, Phone,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';

const mockStudents = [
  { id: '1', name: 'Alice Dupont', email: 'alice.dupont@fsb.edu.tn', phone: '+216 98 123 456', cin: '12345678', group: 'GL-31', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'Actif', grade: '15.4' },
  { id: '2', name: 'Bob Martin', email: 'bob.martin@fsb.edu.tn', phone: '+216 97 234 567', cin: '23456789', group: 'GL-32', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'Actif', grade: '13.8' },
  { id: '3', name: 'Charlie Bernard', email: 'charlie.bernard@fsb.edu.tn', phone: '+216 96 345 678', cin: '34567890', group: 'GL-31', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'À risque', grade: '9.5' },
  { id: '4', name: 'Diana Ross', email: 'diana.ross@fsb.edu.tn', phone: '+216 95 456 789', cin: '45678901', group: 'RT-21', departement: 'Informatique', specialite: 'RT', niveau: 'L2', year: '2025-2026', status: 'Actif', grade: '16.2' },
  { id: '5', name: 'Eve Laurent', email: 'eve.laurent@fsb.edu.tn', phone: '+216 94 567 890', cin: '56789012', group: 'GL-32', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'Actif', grade: '14.7' },
];

const statusVariant = { Actif: 'success', 'À risque': 'danger', Inactif: 'neutral' };

const PAGE_CONFIG = {
  ETUDIANT: { title: 'Étudiants', description: 'Accès non autorisé' },
  ENSEIGNANT: { title: 'Mes groupes', description: 'Étudiants de vos modules enseignés' },
  AGENT_ADMINISTRATIF: { title: 'Gestion des étudiants', description: 'Module 2 — Profils, recherche avancée et dossiers 360°' },
  CHEF_DEPARTEMENT: { title: 'Étudiants du département', description: 'Département Informatique — suivi et analytics' },
  DIRECTION: { title: 'Étudiants à risque', description: 'Vue stratégique — étudiants nécessitant une attention' },
  ADMIN: { title: 'Gestion des étudiants', description: 'Accès administrateur complet' },
};

const StudentList = () => {
  const { role, can } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(role === 'DIRECTION' ? 'risk' : 'all');

  const config = PAGE_CONFIG[role] ?? PAGE_CONFIG.AGENT_ADMINISTRATIF;

  let students = [...mockStudents];

  if (role === 'ENSEIGNANT') {
    students = students.filter((s) => ['GL-31', 'GL-32'].includes(s.group));
  } else if (role === 'CHEF_DEPARTEMENT') {
    students = students.filter((s) => s.departement === 'Informatique');
  } else if (role === 'DIRECTION') {
    students = students.filter((s) => s.status === 'À risque');
  }

  const filtered = students.filter((student) => {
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
      (filter === 'risk' && student.status === 'À risque');

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <>
            {can('students.search') && (
              <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
                <Download size={16} />
                Exporter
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
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-md flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, CIN, spécialité, niveau, groupe..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            {[
              { key: 'all', label: 'Tous' },
              { key: 'active', label: 'Actifs' },
              { key: 'risk', label: 'À risque' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setFilter(item.key)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  filter === item.key ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
              <Filter size={14} />
              Filtres
            </button>
          </div>
        </div>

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
              {filtered.map((student) => (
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
                        <Link to={`/students/${student.id}`} className="rounded-lg px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50">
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

        {filtered.length === 0 && (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-slate-600">Aucun étudiant trouvé</p>
            <p className="mt-1 text-xs text-slate-400">Modifiez vos critères de recherche</p>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
          <p className="text-sm text-slate-500">
            Affichage de <span className="font-medium text-slate-700">{filtered.length}</span> étudiant(s)
          </p>
          <div className="flex items-center gap-1">
            <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><ChevronLeft size={16} /></button>
            <button className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">1</button>
            <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentList;

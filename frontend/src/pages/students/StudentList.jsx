import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Plus, Download, MoreHorizontal,
  ChevronLeft, ChevronRight, Mail, Phone, Pencil, Trash2, X,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { apiGet, apiPost } from '../../api/client';
import { downloadCSV } from '../../utils/downloadCSV';

const statusVariant = { ACTIF: 'success', 'À risque': 'danger', INACTIF: 'neutral', RISQUE: 'danger' };

const PAGE_CONFIG = {
  ETUDIANT: { title: 'Étudiants', description: 'Accès non autorisé' },
  ENSEIGNANT: { title: 'Mes groupes', description: 'Étudiants de vos modules enseignés' },
  AGENT_ADMINISTRATIF: { title: 'Gestion des étudiants', description: 'Module 2 — Profils, recherche avancée et dossiers 360°' },
  CHEF_DEPARTEMENT: { title: 'Étudiants du département', description: 'Département Informatique — suivi et analytics' },
  DIRECTION: { title: 'Étudiants à risque', description: 'Vue stratégique — étudiants nécessitant une attention' },
  ADMIN: { title: 'Gestion des étudiants', description: 'Accès administrateur complet' },
};

const NIVEAUX_OPTIONS = ['L1', 'L2', 'L3', 'M1', 'M2'];

const inputCls = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20';
const selectCls = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20';

const renderStudentForm = (student, setStudent, onSubmit, loading, submitLabel, groupes) => (
  <form onSubmit={onSubmit} className="space-y-4">
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Nom *</label>
        <input type="text" required value={student.nom} onChange={(e) => setStudent({ ...student, nom: e.target.value })} className={inputCls} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Prénom *</label>
        <input type="text" required value={student.prenom} onChange={(e) => setStudent({ ...student, prenom: e.target.value })} className={inputCls} />
      </div>
    </div>
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-600">Email *</label>
      <input type="email" required value={student.email} onChange={(e) => setStudent({ ...student, email: e.target.value })} className={inputCls} />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Téléphone</label>
        <input type="text" value={student.telephone} onChange={(e) => setStudent({ ...student, telephone: e.target.value })} className={inputCls} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">CIN</label>
        <input type="text" value={student.CIN} onChange={(e) => setStudent({ ...student, CIN: e.target.value })} className={inputCls} />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Spécialité</label>
        <input type="text" value={student.specialite} onChange={(e) => setStudent({ ...student, specialite: e.target.value })} className={inputCls} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Niveau</label>
        <select value={student.niveau} onChange={(e) => setStudent({ ...student, niveau: e.target.value })} className={selectCls}>
          <option value="">— Sélectionner —</option>
          {NIVEAUX_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Groupe</label>
        <select value={student.groupeId} onChange={(e) => setStudent({ ...student, groupeId: e.target.value })} className={selectCls}>
          <option value="">— Sélectionner —</option>
          {groupes.map((g) => <option key={g.id} value={g.id}>{g.nom}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Année universitaire</label>
        <input type="text" value={student.anneeUniversitaire} onChange={(e) => setStudent({ ...student, anneeUniversitaire: e.target.value })} placeholder="2025-2026" className={inputCls} />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Statut</label>
        <select value={student.statut} onChange={(e) => setStudent({ ...student, statut: e.target.value })} className={selectCls}>
          <option value="ACTIF">ACTIF</option>
          <option value="INACTIF">INACTIF</option>
          <option value="RISQUE">À risque</option>
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Moyenne</label>
        <input type="number" step="0.01" min="0" max="20" value={student.moyenne} onChange={(e) => setStudent({ ...student, moyenne: e.target.value })} className={inputCls} />
      </div>
    </div>
    <div className="flex justify-end gap-3 pt-2">
      <button type="submit" disabled={loading} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50">
        {loading ? 'Enregistrement…' : submitLabel}
      </button>
    </div>
  </form>
);

const StudentList = () => {
  const { role, can } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(role === 'DIRECTION' ? 'risk' : 'all');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [toast, setToast] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const menuRef = useRef(null);

  const [addingStudent, setAddingStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({
    nom: '', prenom: '', email: '', telephone: '', CIN: '',
    specialite: '', niveau: '', groupeId: '', anneeUniversitaire: '',
    statut: 'ACTIF', moyenne: '',
  });
  const [addLoading, setAddLoading] = useState(false);
  const [groupes, setGroupes] = useState([]);

  const [fNiveau, setFNiveau] = useState('');
  const [fSpecialite, setFSpecialite] = useState('');
  const [fGroupe, setFGroupe] = useState('');
  const [fStatut, setFStatut] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const data = await apiGet('/students');
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Impossible de charger les étudiants');
    } finally {
      setLoading(false);
    }
  };

  const loadGroupes = async () => {
    try {
      const data = await apiGet('/students/groupes');
      setGroupes(Array.isArray(data) ? data : []);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    loadStudents();
    loadGroupes();
  }, []);

  const config = PAGE_CONFIG[role] ?? PAGE_CONFIG.AGENT_ADMINISTRATIF;

  const normalizedStudents = useMemo(() => students.map((student) => ({
    id: student._id || student.id,
    name: `${student.prenom || ''} ${student.nom || ''}`.trim(),
    nom: student.nom || '',
    prenom: student.prenom || '',
    email: student.email,
    phone: student.telephone || '—',
    telephone: student.telephone || '',
    cin: student.CIN || '',
    CIN: student.CIN || '',
    group: student.groupeId?.nom || student.groupe || '—',
    groupeId: student.groupeId?._id || student.groupeId || '',
    departement: student.groupeId?.departement || '—',
    specialite: student.specialite || '—',
    niveau: student.niveau || '—',
    year: student.anneeUniversitaire || '—',
    anneeUniversitaire: student.anneeUniversitaire || '',
    status: student.statut || 'ACTIF',
    statut: student.statut || 'ACTIF',
    grade: student.moyenne || '—',
    moyenne: student.moyenne ?? '',
  })), [students]);

  const niveaux = useMemo(() => [...new Set(normalizedStudents.map((s) => s.niveau).filter((v) => v && v !== '—'))].sort(), [normalizedStudents]);
  const specialites = useMemo(() => [...new Set(normalizedStudents.map((s) => s.specialite).filter((v) => v && v !== '—'))].sort(), [normalizedStudents]);

  let visibleStudents = [...normalizedStudents];

  if (role === 'ENSEIGNANT') {
    visibleStudents = visibleStudents.filter((s) => ['GL-31', 'GL-32'].includes(s.group));
  } else if (role === 'CHEF_DEPARTEMENT') {
    visibleStudents = visibleStudents.filter((s) => s.departement === 'Informatique');
  } else if (role === 'DIRECTION') {
    visibleStudents = visibleStudents.filter((s) => s.status === 'RISQUE' || s.status === 'À risque');
  }

  const filtered = visibleStudents.filter((student) => {
    const q = search.toLowerCase();
    const matchesSearch =
      student.name.toLowerCase().includes(q) ||
      student.email.toLowerCase().includes(q) ||
      student.cin.toLowerCase().includes(q) ||
      student.group.toLowerCase().includes(q) ||
      student.specialite.toLowerCase().includes(q) ||
      student.niveau.toLowerCase().includes(q);

    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && student.status === 'ACTIF') ||
      (filter === 'risk' && (student.status === 'RISQUE' || student.status === 'À risque'));

    const matchesNiveau = !fNiveau || student.niveau === fNiveau;
    const matchesSpecialite = !fSpecialite || student.specialite === fSpecialite;
    const matchesGroupe = !fGroupe || student.group === fGroupe;
    const matchesStatut = !fStatut || student.status === fStatut;

    return matchesSearch && matchesFilter && matchesNiveau && matchesSpecialite && matchesGroupe && matchesStatut;
  });

  const activeFilterCount = [fNiveau, fSpecialite, fGroupe, fStatut].filter(Boolean).length;

  const resetFilters = () => {
    setFNiveau('');
    setFSpecialite('');
    setFGroupe('');
    setFStatut('');
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      setAddLoading(true);
      await apiPost('/students', {
        nom: newStudent.nom,
        prenom: newStudent.prenom,
        email: newStudent.email,
        motDePasse: 'etudiant123',
        telephone: newStudent.telephone,
        CIN: newStudent.CIN,
        specialite: newStudent.specialite,
        niveau: newStudent.niveau,
        groupeId: newStudent.groupeId || undefined,
        anneeUniversitaire: newStudent.anneeUniversitaire,
        statut: newStudent.statut,
        moyenne: newStudent.moyenne,
      });
      setAddingStudent(false);
      setNewStudent({
        nom: '', prenom: '', email: '', telephone: '', CIN: '',
        specialite: '', niveau: '', groupeId: '', anneeUniversitaire: '',
        statut: 'ACTIF', moyenne: '',
      });
      showToast('Étudiant ajouté avec succès');
      await loadStudents();
    } catch (err) {
      showToast(err.message || "Erreur lors de l'ajout", 'error');
    } finally {
      setAddLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    try {
      setEditLoading(true);
      await apiPost(`/students/${editingStudent.id}`, {
        nom: editingStudent.nom,
        prenom: editingStudent.prenom,
        email: editingStudent.email,
        telephone: editingStudent.telephone,
        CIN: editingStudent.CIN,
        specialite: editingStudent.specialite,
        niveau: editingStudent.niveau,
        statut: editingStudent.statut,
        moyenne: editingStudent.moyenne,
      }, 'PUT');
      setEditingStudent(null);
      showToast('Étudiant modifié avec succès');
      await loadStudents();
    } catch (err) {
      showToast(err.message || 'Erreur lors de la modification', 'error');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingStudent) return;
    try {
      setDeleteLoading(true);
      await apiPost(`/students/${deletingStudent.id}`, null, 'DELETE');
      setDeletingStudent(null);
      showToast('Étudiant supprimé avec succès');
      await loadStudents();
    } catch (err) {
      showToast(err.message || 'Erreur lors de la suppression', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExport = () => {
    const headers = ['Nom', 'Prénom', 'Email', 'Téléphone', 'CIN', 'Spécialité', 'Niveau', 'Groupe', 'Moyenne', 'Statut'];
    const rows = filtered.map(s => [s.nom, s.prenom, s.email, s.phone, s.cin, s.specialite, s.niveau, s.group, s.grade, s.status]);
    downloadCSV(headers, rows, `etudiants_${new Date().toISOString().slice(0, 10)}.csv`);
  };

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

      {addingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => !addLoading && setAddingStudent(false)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Ajouter un étudiant</h2>
              <button onClick={() => !addLoading && setAddingStudent(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            {renderStudentForm(newStudent, setNewStudent, handleAddSubmit, addLoading, 'Ajouter', groupes)}
          </div>
        </div>
      )}

      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => !editLoading && setEditingStudent(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Modifier l'étudiant</h2>
              <button onClick={() => !editLoading && setEditingStudent(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            {renderStudentForm(editingStudent, setEditingStudent, handleEditSubmit, editLoading, 'Enregistrer', groupes)}
          </div>
        </div>
      )}

      {deletingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => !deleteLoading && setDeletingStudent(null)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100">
                <Trash2 size={18} className="text-rose-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Supprimer l'étudiant</h2>
                <p className="text-sm text-slate-500">Cette action est irréversible</p>
              </div>
            </div>
            <p className="mb-6 text-sm text-slate-600">
              Voulez-vous vraiment supprimer <span className="font-semibold text-slate-900">{deletingStudent.name}</span> ?
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeletingStudent(null)} disabled={deleteLoading} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50">Annuler</button>
              <button onClick={handleDelete} disabled={deleteLoading} className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-rose-700 disabled:opacity-50">
                {deleteLoading ? 'Suppression…' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}

      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <>
            {can('students.search') && (
              <button onClick={handleExport} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
                <Download size={16} />
                Exporter
              </button>
            )}
            {can('students.create') && (
              <button onClick={() => setAddingStudent(true)} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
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
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`relative flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                showFilters || activeFilterCount > 0
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal size={14} />
              Filtres
              {activeFilterCount > 0 && (
                <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="border-b border-slate-100 bg-slate-50/50 px-4 py-4">
            <div className="flex flex-wrap items-end gap-4">
              <div className="min-w-[160px] flex-1">
                <label className="mb-1 block text-xs font-medium text-slate-500">Niveau</label>
                <select value={fNiveau} onChange={(e) => setFNiveau(e.target.value)} className={selectCls}>
                  <option value="">Tous les niveaux</option>
                  {niveaux.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div className="min-w-[160px] flex-1">
                <label className="mb-1 block text-xs font-medium text-slate-500">Spécialité</label>
                <select value={fSpecialite} onChange={(e) => setFSpecialite(e.target.value)} className={selectCls}>
                  <option value="">Toutes les spécialités</option>
                  {specialites.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="min-w-[160px] flex-1">
                <label className="mb-1 block text-xs font-medium text-slate-500">Groupe</label>
                <select value={fGroupe} onChange={(e) => setFGroupe(e.target.value)} className={selectCls}>
                  <option value="">Tous les groupes</option>
                  {groupes.map((g) => <option key={g.id} value={g.nom}>{g.nom}</option>)}
                </select>
              </div>
              <div className="min-w-[160px] flex-1">
                <label className="mb-1 block text-xs font-medium text-slate-500">Statut</label>
                <select value={fStatut} onChange={(e) => setFStatut(e.target.value)} className={selectCls}>
                  <option value="">Tous les statuts</option>
                  <option value="ACTIF">ACTIF</option>
                  <option value="INACTIF">INACTIF</option>
                  <option value="RISQUE">À risque</option>
                </select>
              </div>
              {activeFilterCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-white"
                >
                  <X size={14} />
                  Réinitialiser
                </button>
              )}
            </div>
          </div>
        )}

        {loading && <div className="px-6 py-12 text-sm text-slate-500">Chargement des étudiants…</div>}
        {error && <div className="px-6 py-12 text-sm text-rose-600">{error}</div>}
        {!loading && !error && (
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
                        {(can('students.edit') || can('students.delete')) && (
                          <div className="relative" ref={openMenuId === student.id ? menuRef : undefined}>
                            <button
                              onClick={() => setOpenMenuId(openMenuId === student.id ? null : student.id)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                            >
                              <MoreHorizontal size={16} />
                            </button>
                            {openMenuId === student.id && (
                              <div className="absolute right-0 z-40 mt-1 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                                {can('students.edit') && (
                                  <button
                                    onClick={() => {
                                      setEditingStudent(student);
                                      setOpenMenuId(null);
                                    }}
                                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                                  >
                                    <Pencil size={14} className="text-slate-400" />
                                    Modifier
                                  </button>
                                )}
                                {can('students.delete') && (
                                  <button
                                    onClick={() => {
                                      setDeletingStudent(student);
                                      setOpenMenuId(null);
                                    }}
                                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50"
                                  >
                                    <Trash2 size={14} className="text-rose-400" />
                                    Supprimer
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-slate-600">Aucun étudiant trouvé</p>
            <p className="mt-1 text-xs text-slate-400">Modifiez vos critères de recherche</p>
          </div>
        )}

        {!loading && !error && (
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
        )}
      </div>
    </div>
  );
};

export default StudentList;

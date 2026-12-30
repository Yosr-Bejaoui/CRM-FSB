import { useState, useEffect, useRef } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { Search, Upload, Download, FileText, Trash2, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useUI } from '../contexts/UIContext';
import { useLanguage } from '../contexts/LanguageContext';
import { TableSkeleton } from '../components/ui/Skeleton';
import OfficialDocsModal from '../components/OfficialDocsModal';
import {
  FSB_USEFUL_DOCUMENTS,
  loadDocRequests,
  saveDocRequests,
} from '../data/fsbPortalData';
import { apiGet, apiPost, apiDelete } from '../api/client';
import { downloadCSV } from '../utils/downloadCSV';
import { generateDocumentPdf } from '../utils/pdfDownload';

const DOC_TYPES = [
  { value: 'RELEVE_NOTES', label: 'Relevé de notes' },
  { value: 'ATTESTATION', label: 'Attestation' },
  { value: 'CONVENTION', label: 'Convention de stage' },
  { value: 'RAPPORT_PFE', label: 'Rapport PFE' },
];

const Documents = () => {
  const { user, can } = useAuth();
  const { confirm, toast: showToast } = useUI();
  const { lang, pick } = useLanguage();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [docs, setDocs] = useState([]);
  const [candidats, setCandidats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOfficialDoc, setSelectedOfficialDoc] = useState(null);
  const [showOfficialTemplates, setShowOfficialTemplates] = useState(true);

  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [importType, setImportType] = useState('RELEVE_NOTES');
  const [importCandidatId, setImportCandidatId] = useState('');
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);

  const handleSubmitOfficialRequest = (req) => {
    const existing = loadDocRequests();
    saveDocRequests([req, ...existing]);
  };

  const canManage = can('documents.manage');

  const loadDocs = async () => {
    try {
      const candidats = await apiGet('/candidats');
      const studs = Array.isArray(candidats) ? candidats : [];
      setCandidats(studs);
      const allDocs = [];
      for (const c of studs) {
        for (const doc of (c.documents || [])) {
          allDocs.push({
            id: doc._id || doc.id,
            candidatId: c.id || c._id,
            rawType: doc.type,
            title: doc.type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
            category: doc.type === 'RELEVE_NOTES' ? 'Académique' : doc.type === 'ATTESTATION' ? 'Administratif' : doc.type === 'CONVENTION' ? 'Stages' : 'Académique',
            date: new Date(doc.dateGeneration).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }),
            status: 'Validé',
            size: doc.size || '1.0 MB',
            candidatName: `${c.prenom} ${c.nom}`,
            fichierURL: doc.fichierURL,
          });
        }
      }
      setDocs(allDocs);
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDocs(); }, []);

  const filtered = docs.filter((d) => {
    const matchesSearch = d.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || d.category === category;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (doc) => {
    const ok = await confirm({
      title: 'Supprimer le document',
      message: `Voulez-vous vraiment supprimer « ${doc.title} » ?`,
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    try {
      await apiDelete(`/candidats/${doc.candidatId}/documents/${doc.id}`);
      setDocs((prev) => prev.filter((d) => !(d.id === doc.id && d.candidatId === doc.candidatId)));
      showToast('Document supprimé');
    } catch (err) {
      showToast(err.message || 'Erreur lors de la suppression', 'error');
    }
  };

  const handleExport = () => {
    const headers = ['Titre', 'Catégorie', 'Candidat', 'Date', 'Statut'];
    const rows = filtered.map(d => [d.title, d.category, d.candidatName, d.date, d.status]);
    downloadCSV(headers, rows, `documents_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    if (candidats.length > 0) setImportCandidatId(candidats[0].id || candidats[0]._id);
    setShowImportModal(true);
    e.target.value = '';
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!selectedFile || !importCandidatId) {
      showToast('Veuillez remplir tous les champs', 'error');
      return;
    }
    setImporting(true);
    try {
      await apiPost(`/candidats/${importCandidatId}/documents`, {
        type: importType,
        fichierURL: `/uploads/documents/${selectedFile.name}`,
      });
      setShowImportModal(false);
      setSelectedFile(null);
      showToast('Document importé avec succès');
      await loadDocs();
    } catch (err) {
      showToast(err.message || "Erreur lors de l'import", 'error');
    } finally {
      setImporting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Documents" description="Gestion et archivage des documents académiques" />
        <TableSkeleton rows={5} cols={4} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => !importing && setShowImportModal(false)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Importer un document</h2>
              <button onClick={() => !importing && setShowImportModal(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <form onSubmit={handleImport} className="space-y-4">
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-700">
                <span className="font-medium">Fichier :</span> {selectedFile?.name}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Type de document *</label>
                <select value={importType} onChange={(e) => setImportType(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  {DOC_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Candidat *</label>
                <select required value={importCandidatId} onChange={(e) => setImportCandidatId(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option value="">— Sélectionner un candidat —</option>
                  {candidats.map((c) => (
                    <option key={c.id || c._id} value={c.id || c._id}>{c.prenom} {c.nom}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowImportModal(false)} disabled={importing} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50">Annuler</button>
                <button type="submit" disabled={importing} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50">
                  {importing ? 'Import…' : 'Importer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={handleFileSelect} />

      <PageHeader
        title="Documents"
        description="Gérez vos documents administratifs et académiques"
        actions={
          <div className="flex gap-2">
            <button onClick={handleExport} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
              <Download size={16} />
              Exporter
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
              <Upload size={16} />
              Importer un fichier
            </button>
          </div>
        }
      />

      {/* Official bilingual FSB templates */}
      <div className="overflow-hidden rounded-lg border border-[#e2e6eb] bg-[#ffffff] dark:border-[#232830] dark:bg-[#13161b]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {lang === 'ar'
                ? 'الاستمارات الرسمية لكلية العلوم ببنزرت (7 نماذج)'
                : 'Modèles & Demandes officielles FSB (7 formulaires)'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'ar'
                ? 'حمّل بصيغة PDF أو أودع مطلباً مباشراً لدى مصلحة الشؤون الطلابية.'
                : 'Pré-remplissez vos formulaires officiels bilingues en PDF ou soumettez une demande.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowOfficialTemplates((v) => !v)}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            {showOfficialTemplates
              ? lang === 'ar' ? 'إخفاء' : 'Masquer'
              : lang === 'ar' ? 'عرض' : 'Afficher'}
          </button>
        </div>

        {showOfficialTemplates && (
          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
            {FSB_USEFUL_DOCUMENTS.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => setSelectedOfficialDoc(doc)}
                className="flex flex-col items-start justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-start transition-colors hover:border-blue-300 hover:bg-blue-50/30 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-blue-500/40"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold text-blue-700 dark:text-blue-400">
                    {doc.code}
                  </span>
                  <span className="text-[10px] text-slate-400">{doc.delay}</span>
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {pick(doc, 'title')}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? doc.title : doc.titleAr}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-lg border border-[#e2e6eb] bg-[#ffffff] dark:border-[#232830] dark:bg-[#13161b]">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="relative max-w-md flex-1">
            <Search size={16} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un document..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 ps-10 pe-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">Toutes les catégories</option>
              <option value="Administratif">Administratif</option>
              <option value="Académique">Académique</option>
              <option value="Stages">Stages</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((doc) => (
            <div key={doc.id} className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
              <div className="mb-4 flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <FileText size={24} />
                </div>
                <Badge variant={doc.status === 'Validé' ? 'success' : doc.status === 'En attente' ? 'warning' : 'danger'}>
                  {doc.status}
                </Badge>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 line-clamp-1" title={doc.title}>{doc.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{doc.category} • {doc.size}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-400">{doc.date}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => generateDocumentPdf({ doc: { type: doc.rawType }, candidatName: doc.candidatName, filename: `${doc.title}_${doc.candidatName}` })}
                    className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50 transition-colors"
                    title="Télécharger le PDF"
                  >
                    <Download size={18} />
                  </button>
                  {canManage && (
                    <button onClick={() => handleDelete(doc)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 transition-colors" title="Supprimer">
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {filtered.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm text-slate-500">Aucun document trouvé.</div>
          )}
        </div>
      </div>

      <OfficialDocsModal
        doc={selectedOfficialDoc}
        user={user}
        onClose={() => setSelectedOfficialDoc(null)}
        onSubmitRequest={handleSubmitOfficialRequest}
      />
    </div>
  );
};

export default Documents;

import { useEffect, useMemo, useState } from 'react';
import { FileText, Download, AlertCircle, CheckCircle, Clock, XCircle, Plus, Search, Send, History, Upload } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { MOCK_STUDENTS, MOCK_DOCUMENTS } from '../data/mockData';
import { useAuth } from '../hooks/useAuth';
import { useStudent } from '../hooks/useStudent';
import { ROLES } from '../config/roles';
import RequestTimeline from '../components/RequestTimeline';
import StudentNotFound from '../components/ui/StudentNotFound';
import {
  fetchDocumentRequests,
  addDocumentRequest,
  fetchDocumentUploads,
  addDocumentUpload,
} from '../data/studentRequestsStore';
import { downloadDocumentPdf } from '../utils/pdfDownload';

const statusVariant = { Disponible: 'success', 'En attente': 'warning', 'Non fourni': 'danger' };
const requestStatusVariant = { Soumise: 'brand', 'En traitement': 'warning', Prête: 'success', Récupérée: 'success' };

const statusIcons = {
  Disponible:   <CheckCircle size={16} className="text-emerald-500" />,
  'En attente': <Clock size={16} className="text-amber-500" />,
  'Non fourni': <XCircle size={16} className="text-rose-500" />,
};

const handleDownload = (doc, student) => {
  downloadDocumentPdf({
    title: doc.nom,
    lines: [
      `Document: ${doc.nom}`,
      `Type: ${doc.type}`,
      `Etudiant: ${student?.name ?? 'N/A'}`,
      `Groupe: ${student?.group ?? 'N/A'}`,
      `Date: ${doc.date ? new Date(doc.date).toLocaleDateString('fr-FR') : 'N/A'}`,
      `Statut: ${doc.statut}`,
      '',
      'Document genere par FSB EduCRM.',
    ],
    filename: `${doc.nom.replace(/\s+/g, '_')}.pdf`,
  });
};

const DocumentsPage = () => {
  const { role } = useAuth();
  const { student: ownStudent, found: ownStudentFound } = useStudent();
  const [selectedStudentId, setSelectedStudentId] = useState('1');
  const [search, setSearch] = useState('');
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestType, setRequestType] = useState('Attestation');
  const [requestReason, setRequestReason] = useState('');
  const [studentRequests, setStudentRequests] = useState([]);
  const [uploadOverrides, setUploadOverrides] = useState([]);

  const students = role === ROLES.ETUDIANT
    ? (ownStudent ? [ownStudent] : [])
    : MOCK_STUDENTS;

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.cin.includes(search)
  );

  useEffect(() => {
    if (role === ROLES.ETUDIANT && ownStudent?.id) {
      setSelectedStudentId(ownStudent.id);
    }
  }, [role, ownStudent?.id]);

  const currentStudent = role === ROLES.ETUDIANT
    ? ownStudent
    : (students.find((s) => s.id === selectedStudentId) ?? students[0]);
  const baseDocs = MOCK_DOCUMENTS[currentStudent?.id] ?? [];

  const docs = useMemo(() => baseDocs.map((doc) => {
    const upload = uploadOverrides.find((u) => u.docId === doc.id);
    if (upload && doc.statut === 'Non fourni') {
      return { ...doc, statut: 'En attente', uploadedFile: upload.fileName };
    }
    return doc;
  }), [baseDocs, uploadOverrides]);

  const canRequestDocuments = role === ROLES.ETUDIANT && Boolean(currentStudent?.id);

  useEffect(() => {
    if (!currentStudent?.id) return;

    fetchDocumentRequests(currentStudent.id).then(setStudentRequests);
    fetchDocumentUploads(currentStudent.id).then(setUploadOverrides);
  }, [currentStudent?.id]);

  const missingDocs = docs.filter((d) => d.statut === 'Non fourni').length;
  const pendingDocs = docs.filter((d) => d.statut === 'En attente').length;
  const availableDocs = docs.filter((d) => d.statut === 'Disponible').length;

  if (role === ROLES.ETUDIANT && !ownStudentFound) {
    return (
      <div className="space-y-6">
        <PageHeader title="Documents" description="Attestations, relevés et dossiers administratifs" />
        <StudentNotFound />
      </div>
    );
  }

  const handleSubmitRequest = async () => {
    if (!currentStudent?.id || !requestType) return;

    const entry = await addDocumentRequest({
      studentId: currentStudent.id,
      type: requestType,
      reason: requestReason.trim(),
      status: 'Soumise',
      createdAt: new Date().toISOString(),
    });

    setStudentRequests((prev) => [entry, ...prev]);
    setRequestType('Attestation');
    setRequestReason('');
    setIsRequestModalOpen(false);
  };

  const handleUploadDocument = async (doc, file) => {
    if (!currentStudent?.id || !file) return;

    const entry = await addDocumentUpload({
      studentId: currentStudent.id,
      docId: doc.id,
      docName: doc.nom,
      fileName: file.name,
      uploadedAt: new Date().toISOString(),
    });

    setUploadOverrides((prev) => [entry, ...prev.filter((u) => u.docId !== doc.id)]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description="Attestations, relevés, conventions et dossiers administratifs"
        actions={
          canRequestDocuments ? (
            <button
              onClick={() => setIsRequestModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
            >
              <Send size={16} />
              Demander un document
            </button>
          ) : role !== ROLES.ETUDIANT && (
            <button
              onClick={() => alert('Formulaire de demande à implémenter')}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
            >
              <Plus size={16} />
              Nouvelle demande
            </button>
          )
        }
      />

      {role !== ROLES.ETUDIANT && (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <label className="shrink-0 text-sm font-medium text-slate-700">Étudiant :</label>
          <div className="relative flex-1">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom ou CIN..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500"
          >
            {filteredStudents.map((s) => (
              <option key={s.id} value={s.id}>{s.name} — {s.group}</option>
            ))}
          </select>
        </div>
      )}

      {canRequestDocuments && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
              <History size={16} className="text-slate-500" />
              Suivi de mes demandes
            </h2>
            <span className="text-xs text-slate-500">{studentRequests.length} demande(s)</span>
          </div>
          {studentRequests.length === 0 ? (
            <p className="px-6 py-6 text-sm text-slate-500">Aucune demande envoyée pour le moment.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {studentRequests.map((request) => (
                <div key={request.id} className="space-y-3 px-6 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-slate-800">{request.type}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(request.createdAt).toLocaleDateString('fr-FR')}
                        {request.reason ? ` · ${request.reason}` : ''}
                      </p>
                    </div>
                    <Badge variant={requestStatusVariant[request.status] ?? 'neutral'}>{request.status}</Badge>
                  </div>
                  <RequestTimeline status={request.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 shadow-sm">
          <CheckCircle size={20} className="text-emerald-600 shrink-0" />
          <div>
            <p className="text-sm text-emerald-700 font-medium">Disponibles</p>
            <p className="text-2xl font-bold text-emerald-800">{availableDocs}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-4 shadow-sm">
          <Clock size={20} className="text-amber-600 shrink-0" />
          <div>
            <p className="text-sm text-amber-700 font-medium">En attente</p>
            <p className="text-2xl font-bold text-amber-800">{pendingDocs}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-4 shadow-sm">
          <XCircle size={20} className="text-rose-600 shrink-0" />
          <div>
            <p className="text-sm text-rose-700 font-medium">Manquants</p>
            <p className="text-2xl font-bold text-rose-800">{missingDocs}</p>
          </div>
        </div>
      </div>

      {missingDocs > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-500" />
          <p className="text-sm text-amber-700">
            <strong>{missingDocs} document(s) manquant(s)</strong> pour {currentStudent?.name}.{' '}
            {role === ROLES.ETUDIANT
              ? 'Déposez le fichier directement ci-dessous ou contactez la scolarité.'
              : 'Pensez à relancer l\'étudiant.'}
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Dossier documentaire{currentStudent ? ` — ${currentStudent.name}` : ''}
          </h2>
        </div>
        {docs.length === 0 ? (
          <p className="px-6 py-12 text-center text-slate-500">Aucun document enregistré.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {docs.map((doc) => (
              <div key={doc.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/50 transition-colors">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                  <FileText size={18} className="text-slate-500" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800">{doc.nom}</p>
                  <p className="text-xs text-slate-500">
                    {doc.type}{doc.date ? ` · ${new Date(doc.date).toLocaleDateString('fr-FR')}` : ''}
                    {doc.uploadedFile ? ` · Fichier: ${doc.uploadedFile}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {statusIcons[doc.statut]}
                  <Badge variant={statusVariant[doc.statut] ?? 'neutral'}>{doc.statut}</Badge>
                </div>
                {doc.statut === 'Disponible' && (
                  <button
                    onClick={() => handleDownload(doc, currentStudent)}
                    className="ml-2 flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                  >
                    <Download size={14} />
                    PDF
                  </button>
                )}
                {doc.statut === 'Non fourni' && role === ROLES.ETUDIANT && (
                  <label className="ml-2 flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition-colors">
                    <Upload size={14} />
                    Déposer
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadDocument(doc, file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                )}
                {doc.statut === 'Non fourni' && role !== ROLES.ETUDIANT && (
                  <button
                    onClick={() => alert(`Relance envoyée à ${currentStudent?.name}`)}
                    className="ml-2 flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 transition-colors"
                  >
                    Relancer
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {isRequestModalOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => setIsRequestModalOpen(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
              <h3 className="mb-4 text-base font-semibold text-slate-900">Nouvelle demande de document</h3>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Type de document</label>
                  <select
                    value={requestType}
                    onChange={(e) => setRequestType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500"
                  >
                    <option>Attestation</option>
                    <option>Relevé</option>
                    <option>Stage</option>
                    <option>Retrait d'inscription (Gel d'année)</option>
                    <option>Autre</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Motif (optionnel)</label>
                  <textarea
                    rows={3}
                    value={requestReason}
                    onChange={(e) => setRequestReason(e.target.value)}
                    placeholder="Ex: besoin pour dossier de stage"
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleSubmitRequest}
                    className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Envoyer la demande
                  </button>
                  <button
                    onClick={() => setIsRequestModalOpen(false)}
                    className="flex-1 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DocumentsPage;

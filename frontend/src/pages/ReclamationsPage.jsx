import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarOff, FileText, MessageSquarePlus, Send, Star, Paperclip } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { MOCK_ABSENCES, MOCK_NOTES } from '../data/mockData';
import { useAuth } from '../hooks/useAuth';
import { useStudent } from '../hooks/useStudent';
import { fetchReclamations, addReclamation } from '../data/studentRequestsStore';
import StudentNotFound from '../components/ui/StudentNotFound';

const statusVariant = {
  Soumise: 'brand',
  'En traitement': 'warning',
  Acceptee: 'success',
  Refusee: 'danger',
};

const typeMeta = {
  Note: { icon: Star, label: 'Réclamation de note (Double correction)' },
  Absence: { icon: CalendarOff, label: 'Réclamation absence' },
  Document: { icon: FileText, label: 'Réclamation document' },
};

const ReclamationsPage = () => {
  const { user } = useAuth();
  const { student, found } = useStudent();
  const [type, setType] = useState('Note');
  const [target, setTarget] = useState('');
  const [message, setMessage] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student?.id) {
      setLoading(false);
      return;
    }
    fetchReclamations(student.id).then((data) => {
      setClaims(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, [student?.id]);

  const targets = useMemo(() => {
    if (!student?.id) return [];
    if (type === 'Note') {
      return (MOCK_NOTES[student.id] ?? []).map((note) => `${note.matiere} - moyenne ${note.moyenne}/20`);
    }

    if (type === 'Absence') {
      return (MOCK_ABSENCES[student.id] ?? []).map((absence) =>
        `${absence.matiere} - ${absence.type} du ${new Date(absence.date).toLocaleDateString('fr-FR')}`
      );
    }

    return [
      'Attestation inscription',
      'Relevé de notes',
      'Certificat de présence',
      'Convention de stage',
    ];
  }, [student?.id, type]);

  if (!found || !student) {
    return (
      <div className="space-y-6">
        <PageHeader title="Mes réclamations" description="Suivez vos demandes de correction." />
        <StudentNotFound />
      </div>
    );
  }

  const submitClaim = async () => {
    if (!target || !message.trim()) return;

    const entry = await addReclamation({
      studentId: student.id,
      type,
      target,
      message: message.trim(),
      attachmentName: attachmentName || null,
      status: 'Soumise',
      createdAt: new Date().toISOString(),
      answer: '',
    });

    setClaims((current) => [entry, ...current]);
    setTarget('');
    setMessage('');
    setAttachmentName('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mes réclamations"
        description="Suivez vos demandes de correction de note, absence ou document administratif."
      />

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <MessageSquarePlus size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Nouvelle réclamation</h2>
              <p className="text-sm text-slate-500">Une demande claire accélère le traitement.</p>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Type</span>
              <select
                value={type}
                onChange={(event) => {
                  setType(event.target.value);
                  setTarget('');
                }}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-400"
              >
                {Object.keys(typeMeta).map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Élément concerné</span>
              <select
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-400"
              >
                <option value="">Sélectionner...</option>
                {targets.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Message</span>
              <textarea
                rows={5}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Expliquez le problème et les pièces disponibles..."
                className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-blue-400"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Pièce jointe (optionnel)</span>
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
                  <Paperclip size={16} />
                  Choisir un fichier
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setAttachmentName(e.target.files?.[0]?.name ?? '')}
                  />
                </label>
                {attachmentName && <span className="truncate text-xs text-slate-500">{attachmentName}</span>}
              </div>
            </label>

            <button
              type="button"
              onClick={submitClaim}
              disabled={!target || !message.trim()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send size={16} />
              Envoyer
            </button>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Historique de traitement</h2>
          </div>
          {loading ? (
            <p className="p-5 text-sm text-slate-500">Chargement...</p>
          ) : claims.length === 0 ? (
            <p className="p-5 text-sm text-slate-500">Aucune réclamation pour le moment.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {claims.map((claim) => {
                const meta = typeMeta[claim.type];
                const Icon = meta.icon;
                return (
                  <article key={claim.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex gap-3">
                        <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                          <Icon size={18} />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{meta.label}</p>
                          <p className="text-sm text-slate-500">{claim.target}</p>
                        </div>
                      </div>
                      <Badge variant={statusVariant[claim.status] ?? 'neutral'}>{claim.status}</Badge>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-700">{claim.message}</p>
                    {claim.attachmentName && (
                      <p className="mt-2 text-xs text-slate-500">Pièce jointe : {claim.attachmentName}</p>
                    )}
                    {claim.answer && (
                      <div className="mt-4 flex gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
                        <AlertCircle size={16} className="mt-0.5 shrink-0" />
                        {claim.answer}
                      </div>
                    )}
                    <p className="mt-3 text-xs text-slate-400">
                      Envoyée le {new Date(claim.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ReclamationsPage;

import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { apiGet, apiPost } from '../../api/client';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import {
  Upload, CheckCircle, Clock, FileText, Send, Briefcase,
  AlertCircle, ChevronDown, ChevronUp, Plus,
} from 'lucide-react';

const STATUT_LABELS = {
  NOUVEAU: 'Nouveau',
  INCOMPLET: 'Incomplet',
  EN_ETUDE: 'En cours de traitement',
  ACCEPTE: 'Accepté',
  REFUSE: 'Refusé',
};

const STATUT_VARIANT = {
  NOUVEAU: 'info',
  INCOMPLET: 'warning',
  EN_ETUDE: 'brand',
  ACCEPTE: 'success',
  REFUSE: 'danger',
};

const CandidateDashboard = () => {
  const { user } = useAuth();
  const displayName = user?.prenom || 'Candidat';

  const [candidatRecord, setCandidatRecord] = useState(null);
  const [postes, setPostes] = useState([]);
  const [candidatures, setCandidatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState(null);

  const [selectedPoste, setSelectedPoste] = useState(null);
  const [remarques, setRemarques] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [allCandidats, allPostes, allCandidatures] = await Promise.all([
        apiGet('/candidats'),
        apiGet('/postes'),
        apiGet('/candidatures'),
      ]);

      const myCandidat = Array.isArray(allCandidats)
        ? allCandidats.find((c) => c.email?.toLowerCase() === user?.email?.toLowerCase())
        : null;
      setCandidatRecord(myCandidat);

      setPostes(Array.isArray(allPostes) ? allPostes : []);

      if (myCandidat) {
        const myCands = Array.isArray(allCandidatures)
          ? allCandidatures.filter((c) => {
              const cId = typeof c.candidat === 'object' ? c.candidat._id : c.candidat;
              return cId === myCandidat._id;
            })
          : [];
        setCandidatures(myCands);
      }
    } catch {
      setMsg({ type: 'error', text: 'Erreur lors du chargement des données.' });
    } finally {
      setLoading(false);
    }
  }

  async function handleApply(e) {
    e.preventDefault();
    if (!selectedPoste || !candidatRecord) return;
    setSubmitting(true);
    setMsg(null);
    try {
      await apiPost('/candidatures', {
        poste: selectedPoste,
        candidat: candidatRecord._id,
        remarques,
      });
      setMsg({ type: 'success', text: 'Candidature soumise avec succès !' });
      setSelectedPoste(null);
      setRemarques('');
      setShowApplyForm(false);
      await loadAll();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Erreur lors de la soumission.' });
    } finally {
      setSubmitting(false);
    }
  }

  const openPostes = postes.filter((p) => p.statut !== false);
  const appliedPosteIds = candidatures.map((c) => {
    const p = typeof c.poste === 'object' ? c.poste._id : c.poste;
    return p;
  });
  const availablePostes = openPostes.filter((p) => !appliedPosteIds.includes(p._id));

  const statusSteps = ['NOUVEAU', 'EN_ETUDE', 'ACCEPTE'];
  const myMainCandidature = candidatures.length > 0
    ? candidatures.reduce((best, c) => {
        const order = ['ACCEPTE', 'EN_ETUDE', 'NOUVEAU', 'INCOMPLET', 'REFUSE'];
        return order.indexOf(c.statut) < order.indexOf(best.statut) ? c : best;
      }, candidatures[0])
    : null;

  const currentStepIndex = myMainCandidature
    ? statusSteps.indexOf(myMainCandidature.statut) >= 0
      ? statusSteps.indexOf(myMainCandidature.statut)
      : myMainCandidature.statut === 'REFUSE' ? 2 : myMainCandidature.statut === 'INCOMPLET' ? 0 : 0
    : -1;

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={`Bienvenue, ${displayName}`} description="Portail de candidature" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Bienvenue, ${displayName}`}
        description="Portail de candidature pour l'année universitaire 2025-2026"
      />

      {msg && (
        <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
          msg.type === 'success'
            ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border border-rose-200 bg-rose-50 text-rose-800'
        }`}>
          {msg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {msg.text}
        </div>
      )}

      {!candidatRecord && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
          <AlertCircle size={24} className="mx-auto mb-2 text-amber-500" />
          <p className="text-sm text-amber-800">
            Votre profil candidat n'a pas été trouvé. Contactez l'administration.
          </p>
        </div>
      )}

      {candidatRecord && (
        <>
          {/* Progress Tracker */}
          {candidatures.length > 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-6 text-base font-semibold text-slate-900">Suivi de vos candidatures</h2>
              <div className="flex items-center justify-between">
                {['Nouveau', 'En cours', 'Décision'].map((stepTitle, idx) => (
                  <div key={idx} className="flex flex-col items-center flex-1">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                      idx <= currentStepIndex
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-slate-200 bg-white text-slate-400'
                    }`}>
                      {idx < currentStepIndex ? <CheckCircle size={20} /> : <Clock size={20} />}
                    </div>
                    <p className={`mt-2 text-xs font-medium ${
                      idx <= currentStepIndex ? 'text-slate-800' : 'text-slate-400'
                    }`}>
                      {stepTitle}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Candidatures list */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Mes candidatures ({candidatures.length})</h2>
              {availablePostes.length > 0 && (
                <button
                  onClick={() => { setShowApplyForm(!showApplyForm); setSelectedPoste(null); setRemarques(''); }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                >
                  <Plus size={16} />
                  Nouvelle candidature
                </button>
              )}
            </div>

            {candidatures.length === 0 ? (
              <div className="py-8 text-center">
                <Briefcase size={32} className="mx-auto mb-3 text-slate-300" />
                <p className="text-sm text-slate-500">Vous n'avez pas encore de candidature.</p>
                {availablePostes.length > 0 && (
                  <button
                    onClick={() => setShowApplyForm(true)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    <Plus size={16} />
                    Postuler maintenant
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {candidatures.map((c) => {
                  const poste = typeof c.poste === 'object' ? c.poste : postes.find((p) => p._id === c.poste);
                  return (
                    <div key={c._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="rounded-lg bg-blue-50 p-2.5">
                          <Briefcase size={18} className="text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{poste?.titre || 'Poste inconnu'}</p>
                          <p className="text-xs text-slate-500">{poste?.grade || ''} — {c.statut === 'ACCEPTE' ? 'Accepté' : c.statut === 'REFUSE' ? 'Refusé' : `Statut: ${c.statut}`}</p>
                        </div>
                      </div>
                      <Badge variant={STATUT_VARIANT[c.statut] || 'info'}>{STATUT_LABELS[c.statut] || c.statut}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Apply form */}
          {showApplyForm && (
            <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Nouvelle candidature</h2>
                <button onClick={() => setShowApplyForm(false)} className="text-slate-400 hover:text-slate-600">
                  <ChevronUp size={20} />
                </button>
              </div>

              {availablePostes.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">Aucun poste disponible. Tous les postes ouverts ont déjà fait l'objet d'une candidature de votre part.</p>
              ) : (
                <form onSubmit={handleApply} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Poste souhaité</label>
                    <select
                      required
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      value={selectedPoste || ''}
                      onChange={(e) => setSelectedPoste(e.target.value)}
                    >
                      <option value="">— Sélectionner un poste —</option>
                      {availablePostes.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.titre} — {p.grade}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700">Remarques / Lettre de motivation</label>
                    <textarea
                      rows="4"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      value={remarques}
                      onChange={(e) => setRemarques(e.target.value)}
                      placeholder="Expliquez votre motivation pour ce poste..."
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowApplyForm(false)}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !selectedPoste}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
                    >
                      <Send size={16} />
                      {submitting ? 'Envoi en cours...' : 'Soumettre la candidature'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Profile card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Mon profil candidat</h2>
            <div className="flex items-start gap-5">
              <Avatar name={`${candidatRecord.prenom} ${candidatRecord.nom}`} size="lg" />
              <div className="flex-1 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-500">Nom complet</p>
                  <p className="text-sm text-slate-800">{candidatRecord.prenom} {candidatRecord.nom}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Email</p>
                  <p className="text-sm text-slate-800">{candidatRecord.email}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Téléphone</p>
                  <p className="text-sm text-slate-800">{candidatRecord.telephone || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">CIN</p>
                  <p className="text-sm text-slate-800">{candidatRecord.CIN || '—'}</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CandidateDashboard;

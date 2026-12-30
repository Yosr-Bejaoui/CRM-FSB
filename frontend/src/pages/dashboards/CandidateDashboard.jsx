import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle,
  ChevronUp,
  Clock,
  Plus,
  Send,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../contexts/LanguageContext';
import { apiGet, apiPost } from '../../api/client';
import SparkStatCard from '../../components/ui/SparkStatCard';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';

const STATUT_LABELS = {
  NOUVEAU: 'Nouveau',
  INCOMPLET: 'Incomplet',
  EN_ETUDE: 'En cours d’étude',
  ACCEPTE: 'Accepté',
  REFUSE: 'Refusé',
};

const STATUT_VARIANT = {
  NOUVEAU: 'brand',
  INCOMPLET: 'warning',
  EN_ETUDE: 'warning',
  ACCEPTE: 'success',
  REFUSE: 'danger',
};

const CARD =
  'rounded-lg border border-[#e2e6eb] bg-[#ffffff] dark:border-[#232830] dark:bg-[#13161b]';

const CandidateDashboard = () => {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const displayName = user?.prenom || (lang === 'ar' ? 'مترشح' : 'Candidat');

  const [candidatRecord, setCandidatRecord] = useState(null);
  const [postes, setPostes] = useState([]);
  const [candidatures, setCandidatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState(null);

  const [selectedPoste, setSelectedPoste] = useState('');
  const [remarques, setRemarques] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);

  const fetchAll = useCallback(async () => {
    const [allCandidats, allPostes, allCandidatures] = await Promise.all([
      apiGet('/candidats'),
      apiGet('/postes'),
      apiGet('/candidatures'),
    ]);

    const myCandidat = Array.isArray(allCandidats)
      ? allCandidats.find((c) => c.email?.toLowerCase() === user?.email?.toLowerCase())
      : null;

    const myCands =
      myCandidat && Array.isArray(allCandidatures)
        ? allCandidatures.filter((c) => {
            const cId = typeof c.candidat === 'object' ? c.candidat._id : c.candidat;
            return cId === myCandidat._id;
          })
        : [];

    return {
      myCandidat,
      postes: Array.isArray(allPostes) ? allPostes : [],
      candidatures: myCands,
    };
  }, [user?.email]);

  useEffect(() => {
    let cancelled = false;
    fetchAll()
      .then((res) => {
        if (cancelled) return;
        setCandidatRecord(res.myCandidat);
        setPostes(res.postes);
        setCandidatures(res.candidatures);
      })
      .catch(() => {
        if (!cancelled) setMsg({ type: 'error', text: 'Erreur lors du chargement des données.' });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchAll]);

  const handleApply = async (e) => {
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
      setMsg({ type: 'success', text: 'Candidature soumise avec succès.' });
      setSelectedPoste('');
      setRemarques('');
      setShowApplyForm(false);
      const res = await fetchAll();
      setCandidatRecord(res.myCandidat);
      setPostes(res.postes);
      setCandidatures(res.candidatures);
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Erreur lors de la soumission.' });
    } finally {
      setSubmitting(false);
    }
  };

  const openPostes = postes.filter((p) => p.statut !== false);
  const appliedPosteIds = candidatures.map((c) =>
    typeof c.poste === 'object' ? c.poste._id : c.poste,
  );
  const availablePostes = openPostes.filter((p) => !appliedPosteIds.includes(p._id));

  const statusSteps = ['NOUVEAU', 'EN_ETUDE', 'ACCEPTE'];
  const myMainCandidature = candidatures.length
    ? candidatures.reduce((best, c) => {
        const order = ['ACCEPTE', 'EN_ETUDE', 'NOUVEAU', 'INCOMPLET', 'REFUSE'];
        return order.indexOf(c.statut) < order.indexOf(best.statut) ? c : best;
      }, candidatures[0])
    : null;

  const currentStepIndex = myMainCandidature
    ? statusSteps.indexOf(myMainCandidature.statut) >= 0
      ? statusSteps.indexOf(myMainCandidature.statut)
      : myMainCandidature.statut === 'REFUSE'
        ? 2
        : 0
    : -1;

  const acceptedCount = candidatures.filter((c) => c.statut === 'ACCEPTE').length;

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-28 rounded-xl" />
          ))}
        </div>
        <div className="skeleton h-52 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Compact Header Action Strip */}
      <div className={`${CARD} flex flex-wrap items-center justify-between gap-3 px-5 py-3.5`}>
        <div>
          <h1 className="text-[16px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
            {lang === 'ar' ? `فضاء المترشحين — ${displayName}` : `Espace Candidats — ${displayName}`}
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
            {lang === 'ar'
              ? 'متابعة ملفات الترشح لدى كلية العلوم ببنزرت'
              : 'Suivi de vos candidatures auprès de la FSB · 2025–2026'}
          </p>
        </div>
        {candidatRecord && availablePostes.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setShowApplyForm((v) => !v);
              setSelectedPoste('');
              setRemarques('');
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
          >
            <Plus size={14} />
            Nouvelle candidature
          </button>
        )}
      </div>

      {msg && (
        <div
          className={`flex items-center gap-2 rounded-md border px-4 py-3 text-sm ${
            msg.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400'
          }`}
        >
          {msg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SparkStatCard
          title="Candidatures déposées"
          value={candidatures.length}
          delta="Actifs"
          deltaTone="muted"
          icon={Briefcase}
          accent="blue"
        />
        <SparkStatCard
          title="Postes ouverts"
          value={availablePostes.length}
          delta="Disponibles"
          deltaTone="muted"
          icon={Clock}
          accent="slate"
        />
        <SparkStatCard
          title="Acceptées"
          value={acceptedCount}
          delta={candidatures.length ? `${Math.round((acceptedCount / candidatures.length) * 100)}%` : '0%'}
          icon={CheckCircle}
          accent="green"
        />
      </div>

      {!candidatRecord && (
        <div className={`${CARD} p-8 text-center`}>
          <AlertCircle size={26} className="mx-auto mb-2 text-[#64707d] dark:text-[#848e9a]" />
          <p className="text-sm font-medium text-slate-700 dark:text-[#d1d5db]">
            Votre profil candidat n’a pas encore été trouvé. Veuillez contacter l’administration.
          </p>
        </div>
      )}

      {candidatRecord && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {candidatures.length > 0 && (
              <div className={`${CARD} p-5`}>
                <h2 className="mb-5 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                  Suivi de vos candidatures
                </h2>
                <div className="flex items-center justify-between gap-2">
                  {['Dépôt', 'Étude du dossier', 'Décision'].map((stepTitle, idx) => (
                    <div key={stepTitle} className="flex flex-1 flex-col items-center">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors ${
                          idx < currentStepIndex
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : idx === currentStepIndex
                              ? 'border-[#1d4ed8] bg-[#eff4ff] text-[#1d4ed8] dark:border-[#3b82f6] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa]'
                              : 'border-[#d5dbe2] bg-[#ffffff] text-[#848e9a] dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#6e7681]'
                        }`}
                      >
                        {idx < currentStepIndex ? <CheckCircle size={17} /> : <Clock size={17} />}
                      </div>
                      <p
                        className={`mt-2 text-center text-xs font-medium ${
                          idx <= currentStepIndex
                            ? 'text-slate-900 dark:text-[#f3f4f6]'
                            : 'text-slate-400 dark:text-[#6e7681]'
                        }`}
                      >
                        {stepTitle}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={`${CARD} p-5`}>
              <h2 className="mb-4 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                Mes candidatures ({candidatures.length})
              </h2>

              {candidatures.length === 0 ? (
                <div className="py-10 text-center">
                  <Briefcase size={28} className="mx-auto mb-2 text-slate-300 dark:text-[#6e7681]" />
                  <p className="text-sm text-slate-500 dark:text-[#9ca3af]">
                    Vous n’avez pas encore déposé de candidature.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {candidatures.map((c) => {
                    const poste =
                      typeof c.poste === 'object' ? c.poste : postes.find((p) => p._id === c.poste);
                    return (
                      <div
                        key={c._id}
                        className="flex items-center justify-between gap-3 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3.5 dark:border-[#232830] dark:bg-[#171b21]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#eff4ff] text-[#1d4ed8] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa]">
                            <Briefcase size={16} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#f3f4f6]">
                              {poste?.titre || 'Poste'}
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-[#9ca3af]">
                              {poste?.grade || 'FSB'}
                            </p>
                          </div>
                        </div>
                        <Badge variant={STATUT_VARIANT[c.statut] || 'neutral'} dot>
                          {STATUT_LABELS[c.statut] || c.statut}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {showApplyForm && (
              <div className={`${CARD} border-[#1d4ed8]/40 p-5 dark:border-[#3b82f6]/40`}>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                    Nouvelle candidature
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowApplyForm(false)}
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1e232b]"
                  >
                    <ChevronUp size={18} />
                  </button>
                </div>

                <form onSubmit={handleApply} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#d1d5db]">
                      Poste souhaité
                    </label>
                    <select
                      required
                      className="mt-1.5 w-full rounded-md border border-[#d5dbe2] bg-[#ffffff] px-3 py-2 text-sm outline-none focus:border-[#1d4ed8] dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#f1f3f5] dark:focus:border-[#3b82f6]"
                      value={selectedPoste}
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
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#d1d5db]">
                      Remarques / Motivation
                    </label>
                    <textarea
                      rows={3}
                      className="mt-1.5 w-full rounded-md border border-[#d5dbe2] bg-[#ffffff] px-3 py-2 text-sm outline-none focus:border-[#1d4ed8] dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#f1f3f5] dark:focus:border-[#3b82f6]"
                      value={remarques}
                      onChange={(e) => setRemarques(e.target.value)}
                      placeholder="Présentez brièvement votre profil…"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowApplyForm(false)}
                      className="rounded-md border border-[#d5dbe2] px-4 py-2 text-xs font-semibold text-[#3e4852] hover:bg-[#f6f7f8] dark:border-[#2a303a] dark:text-[#c5cbd3] dark:hover:bg-[#1e232b]"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !selectedPoste}
                      className="inline-flex items-center gap-2 rounded-md bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60"
                    >
                      <Send size={14} />
                      {submitting ? 'Envoi…' : 'Soumettre'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className={`${CARD} h-fit p-5`}>
              <h2 className="mb-4 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                Mon profil candidat
              </h2>
              <div className="flex items-center gap-3 border-b border-[#e2e6eb] pb-4 dark:border-[#232830]">
                <Avatar name={`${candidatRecord.prenom} ${candidatRecord.nom}`} size="lg" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#f3f4f6]">
                    {candidatRecord.prenom} {candidatRecord.nom}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-[#9ca3af]">
                    {candidatRecord.email}
                  </p>
                </div>
              </div>
              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500 dark:text-[#9ca3af]">Téléphone</dt>
                  <dd className="font-mono font-medium text-slate-800 dark:text-[#e5e7eb]">
                    {candidatRecord.telephone || '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500 dark:text-[#9ca3af]">CIN</dt>
                  <dd className="font-mono font-medium text-slate-800 dark:text-[#e5e7eb]">
                    {candidatRecord.CIN || '—'}
                  </dd>
                </div>
              </dl>
            </div>

            {availablePostes.length > 0 && (
              <div className={`${CARD} p-5`}>
                <h2 className="mb-3 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
                  Postes ouverts ({availablePostes.length})
                </h2>
                <div className="space-y-2.5">
                  {availablePostes.slice(0, 4).map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between gap-2 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3 dark:border-[#232830] dark:bg-[#171b21]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">
                          {p.titre}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-[#9ca3af]">
                          {p.grade || 'FSB'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPoste(p._id);
                          setShowApplyForm(true);
                        }}
                        className="shrink-0 rounded-md bg-[#eff4ff] px-2.5 py-1 text-[11px] font-semibold text-[#1d4ed8] hover:bg-[#dbeafe] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa] dark:hover:bg-[#1d4ed8]/25"
                      >
                        Postuler
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateDashboard;

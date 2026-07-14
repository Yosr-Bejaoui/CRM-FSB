import { useState } from 'react';
import { BriefcaseBusiness, Building2, CalendarDays, CheckCircle2, Send, Sparkles, FileText, Upload, User, Clock } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { useAuth } from '../hooks/useAuth';

const OFFERS = [
  {
    id: 'stage-1',
    title: 'Developpeur React / Node.js',
    partner: 'Bizerte Digital Lab',
    location: 'Bizerte',
    duration: '2 mois',
    deadline: '2026-07-20',
    type: 'PFE',
    tags: ['React', 'API', 'CRM'],
    description: 'Participation au developpement de modules frontend et integration API pour une plateforme SaaS.',
  },
  {
    id: 'stage-2',
    title: 'Assistant data analyst',
    partner: 'Smart Industry Tunisia',
    location: 'Tunis',
    duration: '3 mois',
    deadline: '2026-07-28',
    type: 'PFE',
    tags: ['Python', 'BI', 'Reporting'],
    description: 'Creation de tableaux de bord, nettoyage de donnees et automatisation de rapports metiers.',
  },
  {
    id: 'stage-3',
    title: 'Technicien reseaux et securite',
    partner: 'North Cyber Services',
    location: 'Menzel Bourguiba',
    duration: '1 mois',
    deadline: '2026-08-05',
    type: 'Stage d\'été',
    tags: ['Reseaux', 'Linux', 'Securite'],
    description: 'Audit de configuration, documentation reseau et support aux operations de securite.',
  },
];

const statusVariant = {
  'Candidature envoyée': 'brand',
  'Convention en cours': 'warning',
  'Convention signée': 'success',
  'Rapport déposé': 'success',
  'Soutenance planifiée': 'success',
  'Validé': 'success',
};

const StagesPage = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([
    {
      id: 'app-1',
      offerId: 'stage-2',
      status: 'Convention en cours',
      supervisor: 'Dr. Mohamed Ben Ali',
      defenseDate: '2026-09-15',
      reportUploaded: false,
      createdAt: '2026-07-01',
    },
  ]);
  const [isConventionModalOpen, setIsConventionModalOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [reportFile, setReportFile] = useState(null);

  const applyToOffer = (offer) => {
    if (applications.some((application) => application.offerId === offer.id)) return;

    setSelectedOffer(offer);
    setIsConventionModalOpen(true);
  };

  const submitConvention = () => {
    if (!selectedOffer) return;

    setApplications((current) => [
      {
        id: `app-${Date.now()}`,
        offerId: selectedOffer.id,
        status: 'Candidature envoyée',
        supervisor: '',
        defenseDate: '',
        reportUploaded: false,
        createdAt: new Date().toISOString(),
      },
      ...current,
    ]);
    setIsConventionModalOpen(false);
    setSelectedOffer(null);
  };

  const uploadReport = (applicationId, file) => {
    if (!file) return;
    setApplications((current) =>
      current.map((app) =>
        app.id === applicationId
          ? { ...app, reportUploaded: true, status: 'Rapport déposé' }
          : app
      )
    );
    setReportFile(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion des Stages"
        description="Convention de stage, dépôt de rapport et suivi académique"
      />

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-blue-800 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Offres disponibles</p>
            <BriefcaseBusiness size={18} />
          </div>
          <p className="mt-2 text-2xl font-semibold">{OFFERS.length}</p>
        </div>
        <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-amber-800 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Convention en cours</p>
            <FileText size={18} />
          </div>
          <p className="mt-2 text-2xl font-semibold">{applications.filter((a) => a.status === 'Convention en cours').length}</p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-800 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Rapports déposés</p>
            <Upload size={18} />
          </div>
          <p className="mt-2 text-2xl font-semibold">{applications.filter((a) => a.reportUploaded).length}</p>
        </div>
        <div className="rounded-xl border border-purple-100 bg-purple-50 p-4 text-purple-800 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Soutenances planifiées</p>
            <CalendarDays size={18} />
          </div>
          <p className="mt-2 text-2xl font-semibold">{applications.filter((a) => a.defenseDate).length}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="grid gap-4">
          {OFFERS.map((offer) => {
            const application = applications.find((item) => item.offerId === offer.id);
            return (
              <article key={offer.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-blue-700">{offer.partner}</p>
                      <Badge variant="neutral" size="sm">{offer.type}</Badge>
                    </div>
                    <h2 className="mt-1 text-lg font-semibold text-slate-900">{offer.title}</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{offer.description}</p>
                  </div>
                  {application ? (
                    <Badge variant={statusVariant[application.status] ?? 'neutral'}>{application.status}</Badge>
                  ) : (
                    <button
                      type="button"
                      onClick={() => applyToOffer(offer)}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                    >
                      <FileText size={16} />
                      Demander convention
                    </button>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {offer.tags.map((tag) => <Badge key={tag} variant="neutral">{tag}</Badge>)}
                </div>

                <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
                  <span className="inline-flex items-center gap-2"><Building2 size={15} /> {offer.location}</span>
                  <span className="inline-flex items-center gap-2"><CalendarDays size={15} /> {offer.duration}</span>
                  <span className="inline-flex items-center gap-2">Limite: {new Date(offer.deadline).toLocaleDateString('fr-FR')}</span>
                </div>

                {application && (
                  <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <h4 className="text-sm font-semibold text-slate-900 mb-3">Détails académiques</h4>
                    <div className="grid gap-2 text-sm">
                      {application.supervisor && (
                        <div className="flex items-center gap-2">
                          <User size={14} className="text-slate-500" />
                          <span className="text-slate-600">Encadrant: </span>
                          <span className="font-medium text-slate-800">{application.supervisor}</span>
                        </div>
                      )}
                      {application.defenseDate && (
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-slate-500" />
                          <span className="text-slate-600">Soutenance: </span>
                          <span className="font-medium text-slate-800">{new Date(application.defenseDate).toLocaleDateString('fr-FR')}</span>
                        </div>
                      )}
                      {!application.reportUploaded && application.status !== 'Candidature envoyée' && (
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100">
                          <Upload size={14} />
                          Déposer le rapport
                          <input
                            type="file"
                            className="hidden"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) uploadReport(application.id, file);
                            }}
                          />
                        </label>
                      )}
                      {application.reportUploaded && (
                        <div className="flex items-center gap-2 text-emerald-600">
                          <CheckCircle2 size={14} />
                          <span className="text-sm font-medium">Rapport déposé</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        <aside className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <CheckCircle2 size={18} className="text-emerald-600" />
              Suivi académique
            </h2>
            <div className="mt-4 space-y-3">
              {applications.map((application) => {
                const offer = OFFERS.find((item) => item.id === application.offerId);
                return (
                  <div key={application.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{offer?.title}</p>
                        <p className="text-xs text-slate-500">{offer?.partner}</p>
                      </div>
                      <Badge variant={statusVariant[application.status] ?? 'neutral'} size="sm">{application.status}</Badge>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Début: {new Date(application.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-indigo-100 bg-indigo-50 p-5 text-indigo-900 shadow-sm">
            <h2 className="flex items-center gap-2 font-semibold">
              <Sparkles size={18} />
              Procédure académique
            </h2>
            <ol className="mt-2 space-y-2 text-sm leading-6 list-decimal list-inside">
              <li>Sélectionner une offre de stage</li>
              <li>Demander la convention</li>
              <li>Obtenir signature encadrant</li>
              <li>Déposer le rapport de stage</li>
              <li>Passer la soutenance</li>
            </ol>
          </section>
        </aside>
      </div>

      {isConventionModalOpen && selectedOffer && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => setIsConventionModalOpen(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
              <h3 className="mb-4 text-base font-semibold text-slate-900">Demande de convention de stage</h3>
              <div className="space-y-4">
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="font-medium text-slate-900">{selectedOffer.title}</p>
                  <p className="text-sm text-slate-600">{selectedOffer.partner}</p>
                  <p className="text-xs text-slate-500 mt-1">{selectedOffer.location} · {selectedOffer.duration}</p>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Encadrant académique (optionnel)</label>
                  <input
                    type="text"
                    placeholder="Nom de l'encadrant"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={submitConvention}
                    className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Envoyer la demande
                  </button>
                  <button
                    onClick={() => setIsConventionModalOpen(false)}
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

export default StagesPage;

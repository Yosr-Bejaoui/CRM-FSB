import { ArrowRight, Briefcase, FolderKanban, HandHeart, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import SparkStatCard from '../../components/ui/SparkStatCard';

const CARD =
  'rounded-lg border border-[#e2e6eb] bg-[#ffffff] dark:border-[#232830] dark:bg-[#13161b]';

const PartnerDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-4">
      <div className={`${CARD} flex flex-wrap items-center justify-between gap-3 px-5 py-3.5`}>
        <div>
          <h1 className="text-[16px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
            Espace Partenaire — {user?.nom || 'Entreprise'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#9ca3af]">
            Stages, PFE, projets tutorés et séminaires avec la Faculté des Sciences de Bizerte
          </p>
        </div>
        <Link
          to="/app/partner/offers"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
        >
          Publier une offre
          <ArrowRight size={14} className="rtl:rotate-180" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SparkStatCard
          title="Offres actives"
          value="3"
          delta="Stages & PFE"
          deltaTone="muted"
          icon={Briefcase}
          accent="blue"
          to="/app/partner/offers"
        />
        <SparkStatCard
          title="Projets en cours"
          value="2"
          delta="GL / Info"
          deltaTone="muted"
          icon={FolderKanban}
          accent="slate"
          to="/app/partner/projects"
        />
        <SparkStatCard
          title="Intervenants"
          value="1"
          delta="Séminaires"
          deltaTone="muted"
          icon={Users}
          accent="green"
          to="/app/partner/interventions"
        />
        <SparkStatCard
          title="Mécénat"
          value="Actif"
          delta="2025–2026"
          icon={HandHeart}
          accent="slate"
          to="/app/partner/sponsorship"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={`${CARD} p-5`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
              Activité récente
            </h2>
            <Link
              to="/app/partner/offers"
              className="text-xs font-semibold text-[#1d4ed8] hover:underline dark:text-[#60a5fa]"
            >
              Voir tout
            </Link>
          </div>
          <div className="space-y-2.5">
            {[
              {
                title: 'Nouvelle candidature',
                desc: 'Un étudiant a postulé à l’offre « Développeur Fullstack ».',
                time: 'Il y a 2h',
                icon: Briefcase,
                cls: 'bg-[#eff4ff] text-[#1d4ed8] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa]',
              },
              {
                title: 'Projet validé',
                desc: 'Le sujet « Refonte CRM » a été affecté à l’équipe GL-31.',
                time: 'Hier',
                icon: FolderKanban,
                cls: 'bg-[#eff1f4] text-[#3e4852] dark:bg-[#1e232b] dark:text-[#c5cbd3]',
              },
              {
                title: 'Intervention planifiée',
                desc: 'Séminaire sur l’ingénierie logicielle le 15 juin.',
                time: 'Il y a 2 jours',
                icon: Users,
                cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex gap-3 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3.5 dark:border-[#232830] dark:bg-[#171b21]"
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.cls}`}>
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-[#f3f4f6]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9ca3af]">{item.desc}</p>
                    <p className="mt-1 text-[11px] font-medium text-slate-400 dark:text-[#6e7681]">
                      {item.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`${CARD} p-5`}>
          <h2 className="mb-4 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
            Actions rapides
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { to: '/app/partner/offers', label: 'Publier une offre', sub: 'Stage, PFE ou Emploi', icon: Briefcase, cls: 'bg-[#eff4ff] text-[#1d4ed8] dark:bg-[#1d4ed8]/15 dark:text-[#60a5fa]' },
              { to: '/app/partner/projects', label: 'Soumettre un projet', sub: 'Projet tutoré d’étude', icon: FolderKanban, cls: 'bg-[#eff1f4] text-[#3e4852] dark:bg-[#1e232b] dark:text-[#c5cbd3]' },
              { to: '/app/partner/interventions', label: 'Proposer un expert', sub: 'Intervention ou jury', icon: Users, cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' },
              { to: '/app/partner/sponsorship', label: 'Devenir mécène', sub: 'Sponsoring & partenariats', icon: HandHeart, cls: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400' },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="flex flex-col items-start gap-2.5 rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-4 transition-colors hover:border-[#1d4ed8] dark:border-[#232830] dark:bg-[#171b21] dark:hover:border-[#3b82f6]"
                >
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.cls}`}>
                    <Icon size={17} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-[#f3f4f6]">
                      {action.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9ca3af]">{action.sub}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Key FSB Partnership Dates */}
      <div className={`${CARD} p-5`}>
        <h2 className="mb-3 text-[15px] font-semibold text-slate-900 dark:text-[#f3f4f6]">
          Calendrier entreprises & stages FSB
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            { date: '30 Mai', title: 'Clôture dépôt des rapports L3', desc: 'Validation des stages et projets tutorés.' },
            { date: '02–12 Juin', title: 'Soutenances PFE & jurys', desc: 'Participation des encadrants industriels.' },
            { date: 'Octobre 2026', title: 'Journée Entreprises FSB', desc: 'Rencontres recrutement stages d’été & PFE.' },
          ].map((ev) => (
            <div
              key={ev.title}
              className="rounded-md border border-[#e2e6eb] bg-[#f6f7f8] p-3.5 dark:border-[#232830] dark:bg-[#171b21]"
            >
              <span className="font-mono text-[11px] font-semibold text-[#1d4ed8] dark:text-[#60a5fa]">{ev.date}</span>
              <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-[#f3f4f6]">{ev.title}</p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#9ca3af]">{ev.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PartnerDashboard;

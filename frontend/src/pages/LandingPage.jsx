import { ArrowRight, BarChart3, GraduationCap, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const FEATURE_CARDS = [
  {
    icon: GraduationCap,
    title: 'Pilotage académique',
    description: 'Vue consolidée des étudiants, des notes, des absences et des alertes dans un seul espace.',
  },
  {
    icon: BarChart3,
    title: 'Lecture rapide des indicateurs',
    description: 'Les tableaux de bord mettent en avant les cohortes, les risques et les priorités opérationnelles.',
  },
  {
    icon: ShieldCheck,
    title: 'Processus administratifs',
    description: 'Documents, notifications et suivi des demandes s\'alignent sur les usages de la FSB.',
  },
];

const METRICS = [
  { value: '360°', label: 'vue du dossier étudiant' },
  { value: 'LMD', label: 'parcours universitaire' },
  { value: 'FSB', label: 'référentiel universitaire' },
];

const LandingPage = () => {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#06111f] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.45),transparent_36%),radial-gradient(circle_at_80%_20%,rgba(14,165,233,0.25),transparent_30%),linear-gradient(180deg,#07111f_0%,#091424_55%,#0b1728_100%)]" />
      <div className="absolute inset-0 opacity-30 bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-size-[72px_72px]" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6 lg:px-10">
        <header className="flex items-center justify-between rounded-full border border-white/10 bg-white/5 px-5 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/30">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">FSB EduCRM</p>
              <p className="text-xs text-slate-300">Faculté des Sciences de Bizerte</p>
            </div>
          </div>

          <Link
            to="/app"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition-transform hover:-translate-y-px"
          >
            Accéder au CRM
            <ArrowRight size={16} />
          </Link>
        </header>

        <div className="grid flex-1 items-start gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <section className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-sm text-blue-100">
              <Users size={16} />
              Plateforme universitaire unifiée pour la FSB
            </div>

            <div className="space-y-5">
              <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Un CRM académique pensé pour la FSB et les établissements publics tunisiens.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
                Centralisez le suivi étudiant, les absences, les documents et les alertes dans une interface claire, alignée sur les processus de scolarité.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 rounded-full bg-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-transform hover:-translate-y-0.5"
              >
                Explorer le tableau de bord
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {METRICS.map((metric) => (
                <div key={metric.label} className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                  <p className="text-3xl font-semibold text-white">{metric.value}</p>
                  <p className="mt-2 text-sm text-slate-300">{metric.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="relative">
            <div className="absolute -left-10 top-8 h-28 w-28 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="absolute -right-8 bottom-20 h-36 w-36 rounded-full bg-cyan-400/15 blur-3xl" />

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">Pourquoi ce CRM</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {FEATURE_CARDS.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div key={card.title} className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-blue-200">
                        <Icon size={18} />
                      </div>
                      <h3 className="mt-4 text-base font-semibold text-white">{card.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{card.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default LandingPage;

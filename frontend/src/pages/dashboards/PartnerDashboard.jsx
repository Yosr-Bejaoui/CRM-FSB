import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import { Briefcase, FolderKanban, Users, HandHeart, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const PartnerDashboard = () => {
  const { user } = useAuth();
  
  return (
    <div className="space-y-6">
      <PageHeader
        title={`Bienvenue, ${user?.nom || 'Partenaire'}`}
        description="Espace Entreprise & Partenariats"
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Offres actives" value="3" icon={Briefcase} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Projets en cours" value="2" icon={FolderKanban} iconBg="bg-indigo-50" iconColor="text-indigo-600" />
        <StatCard title="Intervenants" value="1" icon={Users} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
        <StatCard title="Dons & Mécénat" value="Actif" icon={HandHeart} iconBg="bg-rose-50" iconColor="text-rose-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Activité récente</h2>
            <button onClick={(e) => e.preventDefault()} className="text-sm font-medium text-blue-600 hover:text-blue-700">Voir tout</button>
          </div>
          <div className="space-y-4">
            {[
              { title: 'Nouvelle candidature', desc: 'Un étudiant a postulé à l\'offre "Développeur Fullstack"', time: 'Il y a 2h', type: 'offer' },
              { title: 'Projet validé', desc: 'Le sujet "Refonte CRM" a été affecté à l\'équipe GL-31', time: 'Hier', type: 'project' },
              { title: 'Intervention planifiée', desc: 'Séminaire sur l\'IA le 15 Juin', time: 'Il y a 2 jours', type: 'event' },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  item.type === 'offer' ? 'bg-blue-100 text-blue-600' : item.type === 'project' ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'
                }`}>
                  {item.type === 'offer' ? <Briefcase size={18} /> : item.type === 'project' ? <FolderKanban size={18} /> : <Users size={18} />}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-500 mt-0.5">{item.desc}</p>
                  <p className="text-xs text-slate-400 mt-1">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Actions rapides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button onClick={(e) => e.preventDefault()} className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-6 text-slate-700 transition-all hover:border-blue-500 hover:bg-white hover:text-blue-600 hover:shadow-md">
              <Briefcase size={28} className="mb-2 text-slate-400 group-hover:text-blue-600" />
              <span className="text-sm font-semibold">Publier une offre</span>
              <span className="text-xs text-slate-500 text-center">Stage, PFE ou Emploi</span>
            </button>
            <button onClick={(e) => e.preventDefault()} className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-6 text-slate-700 transition-all hover:border-indigo-500 hover:bg-white hover:text-indigo-600 hover:shadow-md">
              <FolderKanban size={28} className="mb-2 text-slate-400 group-hover:text-indigo-600" />
              <span className="text-sm font-semibold">Soumettre un projet</span>
              <span className="text-xs text-slate-500 text-center">Projet tutoré d'étude</span>
            </button>
            <button onClick={(e) => e.preventDefault()} className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-6 text-slate-700 transition-all hover:border-emerald-500 hover:bg-white hover:text-emerald-600 hover:shadow-md">
              <Users size={28} className="mb-2 text-slate-400 group-hover:text-emerald-600" />
              <span className="text-sm font-semibold">Proposer un expert</span>
              <span className="text-xs text-slate-500 text-center">Intervention ou Jury</span>
            </button>
            <button onClick={(e) => e.preventDefault()} className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-6 text-slate-700 transition-all hover:border-rose-500 hover:bg-white hover:text-rose-600 hover:shadow-md">
              <HandHeart size={28} className="mb-2 text-slate-400 group-hover:text-rose-600" />
              <span className="text-sm font-semibold">Devenir Mécène</span>
              <span className="text-xs text-slate-500 text-center">Sponsoring & Taxe</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 p-8 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-white">
          <h2 className="text-xl font-bold mb-2">Rencontrez nos étudiants !</h2>
          <p className="text-slate-300 text-sm max-w-lg">Le forum des métiers se tiendra le 20 Octobre. Réservez votre stand dès maintenant pour échanger avec nos talents.</p>
        </div>
        <button onClick={(e) => e.preventDefault()} className="shrink-0 flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100 transition-colors">
          Réserver un stand <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default PartnerDashboard;

import PageHeader from '../../components/ui/PageHeader';
import { HandHeart, Building2, ExternalLink, ArrowRight } from 'lucide-react';

const Sponsorship = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Mécénat & Sponsoring"
        description="Soutenez nos initiatives, financez des bourses ou participez à la taxe d'apprentissage."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Taxe d'apprentissage */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm flex flex-col">
          <div className="p-6 flex-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 mb-6">
              <Building2 size={24} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Taxe d'Apprentissage</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              En versant le solde de votre taxe d'apprentissage à notre établissement, vous investissez directement dans la formation de vos futurs collaborateurs. 
              Vos contributions financent l'achat de matériel de pointe, l'innovation pédagogique et le développement de nos formations.
            </p>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <h3 className="text-sm font-semibold text-slate-800 mb-2">Comment faire ?</h3>
              <ul className="text-sm text-slate-600 space-y-2 list-decimal list-inside">
                <li>Connectez-vous sur la plateforme SOLTéA.</li>
                <li>Recherchez notre établissement (Code UAI: 0000000X).</li>
                <li>Affectez le pourcentage souhaité à nos formations.</li>
              </ul>
            </div>
          </div>
          <div className="p-6 border-t border-slate-100 bg-slate-50 mt-auto rounded-b-2xl">
            <button className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-700 transition-colors shadow-sm">
              Accéder à SOLTéA <ExternalLink size={16} />
            </button>
          </div>
        </div>

        {/* Mécénat */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm flex flex-col">
          <div className="p-6 flex-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600 mb-6">
              <HandHeart size={24} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Mécénat et Bourses</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Devenez un partenaire privilégié en soutenant des projets spécifiques ou en finançant des bourses d'excellence et de critères sociaux pour nos étudiants. 
              Le mécénat ouvre droit à une réduction fiscale de 60% du montant du don.
            </p>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="h-2 w-2 rounded-full bg-purple-500"></div>
                <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 flex-1">Bourses d'excellence</span>
                <ArrowRight size={16} className="text-slate-400 group-hover:text-purple-600" />
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 flex-1">Sponsoring d'événements (Hackathons, Forums)</span>
                <ArrowRight size={16} className="text-slate-400 group-hover:text-blue-600" />
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 flex-1">Financement de matériel de recherche</span>
                <ArrowRight size={16} className="text-slate-400 group-hover:text-emerald-600" />
              </div>
            </div>
          </div>
          <div className="p-6 border-t border-slate-100 bg-slate-50 mt-auto rounded-b-2xl">
            <button className="w-full flex items-center justify-center gap-2 rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors shadow-sm">
              Contacter le service mécénat
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Sponsorship;

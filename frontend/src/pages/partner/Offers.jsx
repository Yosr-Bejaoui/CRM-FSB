import { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import { useUI } from '../../contexts/UIContext';
import { Search, Plus, Edit2, Trash2, Briefcase, Eye } from 'lucide-react';

const MOCK_OFFERS = [
  { id: 1, title: 'Développeur Fullstack Junior', type: 'Emploi', date: '14 Juin 2025', status: 'Active', applications: 12 },
  { id: 2, title: 'Stage PFE - Data Scientist', type: 'Stage', date: '10 Juin 2025', status: 'Active', applications: 5 },
  { id: 3, title: 'Consultant ERP', type: 'Emploi', date: '01 Juin 2025', status: 'Pourvue', applications: 24 },
];

const typeColors = {
  'Emploi': 'bg-blue-100 text-blue-800',
  'Stage': 'bg-emerald-100 text-emerald-800'
};

const Offers = () => {
  const { toast, confirm } = useUI();
  const [offers, setOffers] = useState(MOCK_OFFERS);
  const [search, setSearch] = useState('');
  
  const filtered = offers.filter(o => o.title.toLowerCase().includes(search.toLowerCase()));

  const handleDelete = async (id) => {
    const ok = await confirm({
      title: 'Supprimer l’offre',
      message: 'Voulez-vous vraiment supprimer cette offre ?',
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (ok) {
      setOffers((prev) => prev.filter((o) => o.id !== id));
      toast('Offre supprimée');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Offres & Stages"
        description="Gérez vos offres d'emploi pour les alumni et de stage pour les étudiants."
        actions={
          <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
            <Plus size={16} />
            Publier une offre
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-md flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une offre..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80">
              <tr className="border-b border-slate-100">
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Titre de l'offre</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Type</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Date publication</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Candidatures</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((o) => (
                <tr key={o.id} className="group hover:bg-slate-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Briefcase size={16} />
                      </div>
                      <span className="font-semibold text-slate-900">{o.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${typeColors[o.type]}`}>
                      {o.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{o.date}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-700">{o.applications}</span>
                      <span className="text-xs text-slate-400">candidat(s)</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={o.status === 'Active' ? 'success' : 'neutral'}>{o.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                      <button className="rounded-lg p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50" title="Voir les candidatures">
                        <Eye size={16} />
                      </button>
                      <button className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50" title="Modifier">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(o.id)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50" title="Supprimer">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-500">Aucune offre trouvée.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Offers;

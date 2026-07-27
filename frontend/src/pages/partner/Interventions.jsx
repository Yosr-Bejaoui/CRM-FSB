import { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import { Plus, Users, Search, Calendar, UserCheck } from 'lucide-react';

const MOCK_INTERVENTIONS = [
  { id: 1, title: 'Conférence sur l\'Intelligence Artificielle', type: 'Cours/Séminaire', expert: 'Jean Dupont', date: '15 Juin 2025', status: 'Planifiée' },
  { id: 2, title: 'Jury Soutenance Master GL', type: 'Jury', expert: 'Marie Martin', date: '20 Juin 2025', status: 'En attente' },
];

const Interventions = () => {
  const [interventions, setInterventions] = useState(MOCK_INTERVENTIONS);
  const [search, setSearch] = useState('');
  
  const filtered = interventions.filter(i => i.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Interventions & Jurys"
        description="Gérez les participations de vos experts aux événements académiques."
        actions={
          <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
            <Plus size={16} />
            Proposer un intervenant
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
              placeholder="Rechercher une intervention..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80">
              <tr className="border-b border-slate-100">
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Titre</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Type</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Expert Délégué</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Date prévue</th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((i) => (
                <tr key={i.id} className="group hover:bg-slate-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                        <Users size={16} />
                      </div>
                      <span className="font-semibold text-slate-900">{i.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-700">{i.type}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <UserCheck size={16} className="text-slate-400" />
                      <span className="text-slate-700">{i.expert}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-slate-400" />
                      <span className="text-slate-600">{i.date}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={i.status === 'Planifiée' ? 'success' : 'warning'}>{i.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-500">Aucune intervention trouvée.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Interventions;

import { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { Search, Plus, FolderKanban, Users, MessageSquare } from 'lucide-react';

const MOCK_PROJECTS = [
  { id: 1, title: 'Refonte CRM et Intégration ERP', team: 'Groupe GL-31 (4 étudiants)', status: 'En cours', progress: 65, nextMilestone: '15 Juin 2025' },
  { id: 2, title: 'Dashboard Analytics RH', team: 'Non assigné', status: 'En attente', progress: 0, nextMilestone: '-' },
  { id: 3, title: 'Application mobile E-commerce', team: 'Groupe DS-22 (3 étudiants)', status: 'Terminé', progress: 100, nextMilestone: 'Soutenance validée' },
];

const statusVariant = {
  'En cours': 'brand',
  'En attente': 'warning',
  'Terminé': 'success'
};

const Projects = () => {
  const [projects, setProjects] = useState(MOCK_PROJECTS);
  const [search, setSearch] = useState('');
  
  const filtered = projects.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projets Tutorés"
        description="Proposez des sujets de projets et suivez l'avancement des équipes étudiantes."
        actions={
          <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">
            <Plus size={16} />
            Proposer un sujet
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
              placeholder="Rechercher un projet..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-6">
          {filtered.map((p) => (
            <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-indigo-100">
              <div className="flex justify-between items-start mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <FolderKanban size={20} />
                </div>
                <Badge variant={statusVariant[p.status]}>{p.status}</Badge>
              </div>
              <h3 className="font-semibold text-slate-900 line-clamp-2 min-h-[48px]">{p.title}</h3>
              
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Users size={16} className="text-slate-400" />
                  <span>{p.team}</span>
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-500">Avancement</span>
                    <span className="text-indigo-600">{p.progress}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${p.progress}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">Prochaine étape</p>
                  <p className="text-xs font-medium text-slate-700 mt-0.5">{p.nextMilestone}</p>
                </div>
                <button className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors">
                  <MessageSquare size={14} />
                  Contacter
                </button>
              </div>
            </div>
          ))}
          
          {filtered.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm text-slate-500">Aucun projet trouvé.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Projects;

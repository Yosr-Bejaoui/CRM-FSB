import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { Search, Filter, Eye, Check, X, Download } from 'lucide-react';
import Avatar from '../components/ui/Avatar';

const statusVariant = {
  'En cours de traitement': 'warning',
  'Accepté': 'success',
  'Refusé': 'danger',
  'Soumis': 'info',
};

const MOCK_CANDIDATES = [
  { id: 1, name: 'Ben Salah Ahmed', email: 'ahmed.bensalah@gmail.com', programme: 'Master GL', gpa: 14.5, prev: 'FST', status: 'Soumis', date: '12 Juin 2025' },
  { id: 2, name: 'Gharbi Yassine', email: 'yassine.gharbi@yahoo.fr', programme: 'Master DS', gpa: 15.2, prev: 'ISI', status: 'En cours de traitement', date: '10 Juin 2025' },
  { id: 3, name: 'Khemiri Asma', email: 'asma.khem@gmail.com', programme: 'Licence Info', gpa: 12.1, prev: 'Lycée Pilote', status: 'Accepté', date: '05 Juin 2025' },
  { id: 4, name: 'Trabelsi Rami', email: 'rami.trab@outlook.com', programme: 'Master GL', gpa: 10.8, prev: 'ISG', status: 'Refusé', date: '01 Juin 2025' },
];

const Candidates = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [candidates, setCandidates] = useState(MOCK_CANDIDATES);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const filtered = candidates.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleStatusChange = (id, newStatus) => {
    setCandidates(candidates.map(c => c.id === id ? { ...c, status: newStatus } : c));
    setSelectedCandidate(null);
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-6rem)]">
      <PageHeader
        title="Gestion des Candidatures"
        description="Examinez et traitez les dossiers d'admission"
        actions={
          <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            <Download size={16} />
            Exporter la liste
          </button>
        }
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Main List */}
        <div className={`flex flex-col flex-1 rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden transition-all ${selectedCandidate ? 'mr-6 lg:w-2/3 max-w-[66%]' : 'w-full'}`}>
          <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un candidat..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">Tous les statuts</option>
                <option value="Soumis">Soumis</option>
                <option value="En cours de traitement">En cours</option>
                <option value="Accepté">Acceptés</option>
                <option value="Refusé">Refusés</option>
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-50/90 backdrop-blur-sm shadow-sm z-10">
                <tr className="border-b border-slate-100">
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Candidat</th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Programme</th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Moyenne</th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.id} className={`group hover:bg-blue-50/30 cursor-pointer ${selectedCandidate?.id === c.id ? 'bg-blue-50' : ''}`} onClick={() => setSelectedCandidate(c)}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={c.name} size="sm" />
                        <div>
                          <p className="font-medium text-slate-900">{c.name}</p>
                          <p className="text-xs text-slate-400">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4"><span className="font-medium text-slate-700">{c.programme}</span></td>
                    <td className="px-6 py-4 font-semibold text-slate-800">{c.gpa}</td>
                    <td className="px-6 py-4"><Badge variant={statusVariant[c.status]}>{c.status}</Badge></td>
                    <td className="px-6 py-4 text-right">
                      <button className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors" onClick={(e) => { e.stopPropagation(); setSelectedCandidate(c); }}>
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Details Sidebar */}
        {selectedCandidate && (
          <div className="w-1/3 flex flex-col rounded-2xl border border-slate-200/80 bg-white shadow-lg overflow-hidden animate-in slide-in-from-right-8">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50">
              <h3 className="font-semibold text-slate-800">Détails du dossier</h3>
              <button onClick={() => setSelectedCandidate(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200">
                <X size={16} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="flex items-center gap-4">
                <Avatar name={selectedCandidate.name} size="lg" />
                <div>
                  <h4 className="text-lg font-bold text-slate-900">{selectedCandidate.name}</h4>
                  <p className="text-sm text-slate-500">{selectedCandidate.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-100">
                <div>
                  <p className="text-xs font-medium text-slate-500">Programme</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{selectedCandidate.programme}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Établissement préc.</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{selectedCandidate.prev}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Moyenne (Licence)</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{selectedCandidate.gpa} / 20</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Date soumission</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{selectedCandidate.date}</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-800 mb-2">Lettre de motivation</h4>
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 leading-relaxed italic">
                  "Je suis très motivé pour rejoindre votre établissement afin de poursuivre mes études en Master GL. Ayant obtenu d'excellents résultats en Licence..."
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-800 mb-2">Documents joints</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50 cursor-pointer">
                    <span className="text-sm font-medium text-slate-700 flex items-center gap-2"><Download size={14} className="text-blue-600"/> Relevé de notes global.pdf</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50 cursor-pointer">
                    <span className="text-sm font-medium text-slate-700 flex items-center gap-2"><Download size={14} className="text-blue-600"/> Copie CIN.pdf</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 p-4 bg-slate-50 flex flex-col gap-3">
              {selectedCandidate.status === 'Soumis' && (
                <button
                  onClick={() => handleStatusChange(selectedCandidate.id, 'En cours de traitement')}
                  className="w-full rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-900"
                >
                  Marquer 'En cours de traitement'
                </button>
              )}
              
              <div className="flex gap-3">
                <button
                  onClick={() => handleStatusChange(selectedCandidate.id, 'Accepté')}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Check size={16} /> Accepter
                </button>
                <button
                  onClick={() => handleStatusChange(selectedCandidate.id, 'Refusé')}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  <X size={16} /> Refuser
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Candidates;

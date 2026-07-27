import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { Search, Upload, Download, FileText, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const MOCK_DOCUMENTS = [
  { id: 1, title: 'Attestation d\'inscription', category: 'Administratif', date: '12 Juin 2025', status: 'Validé', size: '1.2 MB' },
  { id: 2, title: 'Relevé de notes S1', category: 'Académique', date: '10 Juin 2025', status: 'Validé', size: '845 KB' },
  { id: 3, title: 'Justificatif médical', category: 'Absences', date: '05 Juin 2025', status: 'En attente', size: '2.1 MB' },
  { id: 4, title: 'Convention de stage', category: 'Stages', date: '01 Juin 2025', status: 'Refusé', size: '3.4 MB' },
];

const Documents = () => {
  const { can } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [docs, setDocs] = useState(MOCK_DOCUMENTS);

  const canManage = can('documents.manage');

  const filtered = docs.filter((d) => {
    const matchesSearch = d.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || d.category === category;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer ce document ?')) {
      setDocs(docs.filter(d => d.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description="Gérez vos documents administratifs et académiques"
        actions={
          <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
            <Upload size={16} />
            Importer un fichier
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
              placeholder="Rechercher un document..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">Toutes les catégories</option>
              <option value="Administratif">Administratif</option>
              <option value="Académique">Académique</option>
              <option value="Absences">Absences</option>
              <option value="Stages">Stages</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((doc) => (
            <div key={doc.id} className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
              <div className="mb-4 flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <FileText size={24} />
                </div>
                <Badge variant={doc.status === 'Validé' ? 'success' : doc.status === 'En attente' ? 'warning' : 'danger'}>
                  {doc.status}
                </Badge>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 line-clamp-1" title={doc.title}>{doc.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{doc.category} • {doc.size}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-400">{doc.date}</p>
                <div className="flex gap-2">
                  <button className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50 transition-colors" title="Télécharger">
                    <Download size={18} />
                  </button>
                  {canManage && (
                    <button onClick={() => handleDelete(doc.id)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 transition-colors" title="Supprimer">
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {filtered.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm text-slate-500">Aucun document trouvé.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Documents;

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { apiGet, apiPost } from '../api/client';

const usePaiements = () => {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPaiements = async () => {
    try {
      setLoading(true);
      const data = await apiGet('/paiements');
      setPaiements(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error('Erreur lors du chargement des paiements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPaiements(); }, []);

  return { paiements, loading, fetchPaiements };
};

export default function PaiementsList() {
  const navigate = useNavigate();
  const { paiements, loading } = usePaiements();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ method: 'all', status: 'all' });

  const filteredPaiements = paiements.filter((p) => {
    const matchSearch =
      (p.etudiantNom && p.etudiantNom.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.etudiantPrenom && p.etudiantPrenom.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.etudiantId?.nom && p.etudiantId.nom.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.etudiantId?.prenom && p.etudiantId.prenom.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p._id && p._id.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchMethod = filters.method === 'all' || p.methode === filters.method;
    const matchStatus =
      filters.status === 'all' ||
      (filters.status === 'valide' && p.statut === 'valide') ||
      (filters.status === 'en_attente' && p.statut === 'en_attente') ||
      (filters.status === 'annule' && p.statut === 'annule');

    return matchSearch && matchMethod && matchStatus;
  });

  const getStudentName = (p) => {
    if (p.etudiantNom && p.etudiantPrenom) return `${p.etudiantNom} ${p.etudiantPrenom}`;
    if (p.etudiantId?.nom && p.etudiantId?.prenom) return `${p.etudiantId.nom} ${p.etudiantId.prenom}`;
    return '—';
  };

  const stats = {
    total: paiements.length,
    totalMontant: paiements.filter((p) => p.statut === 'valide').reduce((s, p) => s + (p.montant || 0), 0),
    enAttente: paiements.filter((p) => p.statut === 'en_attente').length,
    valides: paiements.filter((p) => p.statut === 'valide').length,
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <p className="text-sm text-slate-500">Chargement des paiements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Paiements</h1>
          <p className="text-sm text-slate-500">Gestion des paiements et transactions</p>
        </div>
        <button
          onClick={() => navigate('/paiements/new')}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          + Nouveau paiement
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <StatCard label="Total paiements" value={stats.total} />
        <StatCard label="Montant total" value={`${stats.totalMontant.toLocaleString('fr-FR')} MAD`} />
        <StatCard label="En attente" value={stats.enAttente} accent="amber" />
        <StatCard label="Validés" value={stats.valides} accent="emerald" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          placeholder="Rechercher un étudiant ou description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
        <select
          value={filters.method}
          onChange={(e) => setFilters({ ...filters, method: e.target.value })}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500"
        >
          <option value="all">Toutes méthodes</option>
          <option value="especes">Espèces</option>
          <option value="virement">Virement</option>
          <option value="cheque">Chèque</option>
          <option value="carte">Carte</option>
        </select>
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500"
        >
          <option value="all">Tous statuts</option>
          <option value="valide">Validé</option>
          <option value="en_attente">En attente</option>
          <option value="annule">Annulé</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Étudiant</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Montant</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Méthode</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Statut</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPaiements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500">
                    Aucun paiement trouvé
                  </td>
                </tr>
              ) : (
                filteredPaiements.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                      {getStudentName(p)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-slate-900">
                      {(p.montant || 0).toLocaleString('fr-FR')} MAD
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600 capitalize">
                      {p.methode || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={p.statut} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-500">
                      {new Date(p.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-sm text-slate-500">
                      {p.description || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  const color = accent === 'amber' ? 'text-amber-600' : accent === 'emerald' ? 'text-emerald-600' : 'text-slate-900';
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    valide: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    en_attente: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    annule: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  };
  const labels = { valide: 'Validé', en_attente: 'En attente', annule: 'Annulé' };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status] || styles.en_attente}`}>
      {labels[status] || status}
    </span>
  );
}

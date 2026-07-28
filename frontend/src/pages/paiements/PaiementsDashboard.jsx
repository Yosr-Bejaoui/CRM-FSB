import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { apiGet, apiPost } from '../../api/client';

export default function PaiementsDashboard() {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await apiGet('/paiements');
        setPaiements(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const stats = {
    total: paiements.length,
    totalMontant: paiements.filter((p) => p.statut === 'valide').reduce((s, p) => s + (p.montant || 0), 0),
    enAttente: paiements.filter((p) => p.statut === 'en_attente').length,
    valides: paiements.filter((p) => p.statut === 'valide').length,
    annules: paiements.filter((p) => p.statut === 'annule').length,
    especes: paiements.filter((p) => p.methode === 'especes').reduce((s, p) => s + (p.montant || 0), 0),
    virements: paiements.filter((p) => p.methode === 'virement').reduce((s, p) => s + (p.montant || 0), 0),
    cheques: paiements.filter((p) => p.methode === 'cheque').reduce((s, p) => s + (p.montant || 0), 0),
    cartes: paiements.filter((p) => p.methode === 'carte').reduce((s, p) => s + (p.montant || 0), 0),
  };

  const recentPaiements = [...paiements].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <p className="text-sm text-slate-500">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tableau de bord - Paiements</h1>
        <p className="text-sm text-slate-500">Vue d'ensemble des paiements et finances</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashCard label="Montant total" value={`${stats.totalMontant.toLocaleString('fr-FR')} MAD`} accent="blue" />
        <DashCard label="En attente" value={stats.enAttente} accent="amber" />
        <DashCard label="Validés" value={stats.valides} accent="emerald" />
        <DashCard label="Annulés" value={stats.annules} accent="slate" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Par méthode de paiement</h3>
          <div className="space-y-3">
            <MethodBar label="Espèces" value={stats.especes} total={stats.totalMontant} />
            <MethodBar label="Virement" value={stats.virements} total={stats.totalMontant} />
            <MethodBar label="Chèque" value={stats.cheques} total={stats.totalMontant} />
            <MethodBar label="Carte" value={stats.cartes} total={stats.totalMontant} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Derniers paiements</h3>
          {recentPaiements.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">Aucun paiement</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentPaiements.map((p) => (
                <li key={p._id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {p.etudiantNom && p.etudiantPrenom
                        ? `${p.etudiantNom} ${p.etudiantPrenom}`
                        : p.etudiantId?.nom
                          ? `${p.etudiantId.nom} ${p.etudiantId.prenom || ''}`
                          : '—'}
                    </p>
                    <p className="text-xs text-slate-500">{new Date(p.date).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    {(p.montant || 0).toLocaleString('fr-FR')} MAD
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function DashCard({ label, value, accent }) {
  const colors = {
    blue: 'text-blue-600',
    amber: 'text-amber-600',
    emerald: 'text-emerald-600',
    slate: 'text-slate-600',
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${colors[accent] || 'text-slate-900'}`}>{value}</p>
    </div>
  );
}

function MethodBar({ label, value, total }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs text-slate-600">{label}</span>
        <span className="text-xs font-medium text-slate-500">{value.toLocaleString('fr-FR')} MAD ({pct}%)</span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100">
        <div className="h-2 rounded-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

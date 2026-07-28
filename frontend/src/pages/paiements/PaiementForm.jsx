import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { apiPost, apiGet } from '../../api/client';

export default function PaiementForm() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [etudiants, setEtudiants] = useState([]);
  const [loadingEtudiants, setLoadingEtudiants] = useState(true);

  const [form, setForm] = useState({
    etudiantId: '',
    montant: '',
    methode: 'especes',
    description: '',
    date: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    const fetchEtudiants = async () => {
      try {
        const data = await apiGet('/etudiants');
        setEtudiants(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Erreur lors du chargement des étudiants');
      } finally {
        setLoadingEtudiants(false);
      }
    };
    fetchEtudiants();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.etudiantId || !form.montant) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    try {
      setSubmitting(true);
      await apiPost('/paiements', { ...form, montant: Number(form.montant) });
      toast.success('Paiement enregistré avec succès');
      navigate('/paiements');
    } catch (err) {
      toast.error(err.message || "Erreur lors de l'enregistrement");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <button onClick={() => navigate('/paiements')} className="mb-4 text-sm text-slate-500 hover:text-slate-700">
          &larr; Retour
        </button>
        <h1 className="text-2xl font-bold text-slate-900">Nouveau paiement</h1>
        <p className="text-sm text-slate-500">Enregistrer un paiement pour un étudiant</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Étudiant *</label>
          {loadingEtudiants ? (
            <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <select
              name="etudiantId"
              value={form.etudiantId}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Sélectionner un étudiant</option>
              {etudiants.map((e) => (
                <option key={e._id} value={e._id}>
                  {e.prenom} {e.nom}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Montant (MAD) *</label>
            <input
              type="number"
              name="montant"
              value={form.montant}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Méthode</label>
            <select
              name="methode"
              value={form.methode}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="especes">Espèces</option>
              <option value="virement">Virement</option>
              <option value="cheque">Chèque</option>
              <option value="carte">Carte</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            placeholder="Motif du paiement..."
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/paiements')}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </div>
  );
}

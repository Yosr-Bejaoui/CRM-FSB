import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { apiGet, apiPost } from '../../api/client';

export default function NotificationForm() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [etudiants, setEtudiants] = useState([]);
  const [loadingEtudiants, setLoadingEtudiants] = useState(true);

  const [form, setForm] = useState({
    etudiantId: '',
    titre: '',
    message: '',
    type: 'info',
    canal: 'email',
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
    if (!form.etudiantId || !form.titre || !form.message) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    try {
      setSubmitting(true);
      await apiPost('/notifications', form);
      toast.success('Notification envoyée avec succès');
      navigate('/notifications');
    } catch (err) {
      toast.error(err.message || "Erreur lors de l'envoi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <button onClick={() => navigate('/notifications')} className="mb-4 text-sm text-slate-500 hover:text-slate-700">
          &larr; Retour
        </button>
        <h1 className="text-2xl font-bold text-slate-900">Nouvelle notification</h1>
        <p className="text-sm text-slate-500">Envoyer une notification à un étudiant</p>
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
            <label className="mb-1 block text-sm font-medium text-slate-700">Type</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="info">Info</option>
              <option value="alerte">Alerte</option>
              <option value="rappel">Rappel</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Canal</label>
            <select
              name="canal"
              value={form.canal}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="push">Push</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Titre *</label>
          <input
            type="text"
            name="titre"
            value={form.titre}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            placeholder="Titre de la notification"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Message *</label>
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            required
            rows={4}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            placeholder="Contenu du message..."
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/notifications')}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Envoi...' : 'Envoyer'}
          </button>
        </div>
      </form>
    </div>
  );
}

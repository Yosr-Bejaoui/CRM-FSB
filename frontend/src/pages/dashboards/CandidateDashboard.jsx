import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import { Upload, CheckCircle, Clock, FileText, Send } from 'lucide-react';

const steps = ['Brouillon', 'Soumis', 'En cours de traitement', 'Accepté / Refusé'];

const CandidateDashboard = () => {
  const { user } = useAuth();
  const displayName = user?.prenom || 'Candidat';
  const [status, setStatus] = useState('Brouillon');
  const [formData, setFormData] = useState({
    programme: 'Master GL',
    etablissementPrecedent: 'FST',
    moyenneDerniereAnnee: '14.5',
    lettreMotivation: '',
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleSubmit = () => {
    if (window.confirm('Voulez-vous vraiment soumettre votre candidature ? Vous ne pourrez plus la modifier.')) {
      setStatus('Soumis');
    }
  };

  const statusIndex = steps.indexOf(status);

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Bienvenue, ${displayName}`}
        description="Portail de candidature pour l'année universitaire 2025-2026"
      />

      {/* Progress Tracker */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-base font-semibold text-slate-900">État de votre candidature</h2>
        <div className="flex items-center justify-between">
          {steps.map((stepTitle, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                idx <= statusIndex || (idx === 3 && statusIndex >= 3)
                  ? 'border-blue-600 bg-blue-50 text-blue-600'
                  : 'border-slate-200 bg-white text-slate-400'
              }`}>
                {idx < statusIndex ? <CheckCircle size={20} /> : <Clock size={20} />}
              </div>
              <p className={`mt-2 text-xs font-medium ${
                idx <= statusIndex || (idx === 3 && statusIndex >= 3) ? 'text-slate-800' : 'text-slate-400'
              }`}>
                {stepTitle}
              </p>
            </div>
          ))}
        </div>
      </div>

      {status === 'Brouillon' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Form */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Dossier de candidature</h2>
              {saved && <span className="text-sm text-green-600 font-medium">Brouillon sauvegardé !</span>}
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Programme souhaité</label>
                  <select
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={formData.programme}
                    onChange={(e) => setFormData({ ...formData, programme: e.target.value })}
                  >
                    <option>Master GL</option>
                    <option>Master DS</option>
                    <option>Licence Informatique</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Établissement précédent</label>
                  <input
                    type="text"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={formData.etablissementPrecedent}
                    onChange={(e) => setFormData({ ...formData, etablissementPrecedent: e.target.value })}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700">Moyenne de la dernière année (sur 20)</label>
                <input
                  type="number"
                  step="0.01"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={formData.moyenneDerniereAnnee}
                  onChange={(e) => setFormData({ ...formData, moyenneDerniereAnnee: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Lettre de motivation</label>
                <textarea
                  rows="4"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={formData.lettreMotivation}
                  onChange={(e) => setFormData({ ...formData, lettreMotivation: e.target.value })}
                  placeholder="Expliquez pourquoi vous souhaitez rejoindre ce programme..."
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="submit" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Enregistrer le brouillon
                </button>
                <button type="button" onClick={handleSubmit} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                  <Send size={16} />
                  Soumettre la candidature
                </button>
              </div>
            </form>
          </div>

          {/* Documents */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Pièces jointes</h2>
            <div className="space-y-4">
              {['Carte d\'identité nationale (CIN)', 'Relevé de notes global', 'Diplôme le plus récent'].map((doc, idx) => (
                <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-white p-2 shadow-sm">
                        <FileText size={20} className="text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-700">{doc}</p>
                        <p className="text-xs text-rose-500">Requis</p>
                      </div>
                    </div>
                  </div>
                  <button onClick={(e) => e.preventDefault()} className="mt-3 w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white py-2 text-xs font-medium text-slate-600 hover:border-blue-500 hover:text-blue-600">
                    <Upload size={14} />
                    Téléverser un fichier
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <CheckCircle size={32} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Candidature soumise avec succès</h2>
          <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
            Votre dossier est actuellement <strong>{status}</strong>. Vous recevrez une notification par e-mail dès qu'une décision sera prise par la commission d'admission.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <button onClick={(e) => e.preventDefault()} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Télécharger un récapitulatif
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateDashboard;

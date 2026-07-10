import { useEffect, useState } from 'react';
import { KeyRound, Mail, Phone, Save, Shield } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useStudent } from '../../hooks/useStudent';
import PageHeader from '../../components/ui/PageHeader';
import StudentNotFound from '../../components/ui/StudentNotFound';
import { fetchAccountProfile, saveAccountProfile } from '../../data/studentRequestsStore';

const MonCompte = () => {
  const { user } = useAuth();
  const { student, found } = useStudent();
  const [telephone, setTelephone] = useState(student?.phone ?? user.telephone ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    fetchAccountProfile(user.id).then((profile) => {
      if (profile?.telephone) setTelephone(profile.telephone);
      else if (student?.phone) setTelephone(student.phone);
    });
  }, [user?.id, student?.phone]);

  const handleSave = async (event) => {
    event.preventDefault();
    setMessage(null);

    if (newPassword && newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Les mots de passe ne correspondent pas.' });
      return;
    }
    if (newPassword && newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Le mot de passe doit contenir au moins 8 caractères.' });
      return;
    }

    setSaving(true);
    try {
      await saveAccountProfile(user.id, {
        telephone: telephone.trim(),
        passwordUpdated: Boolean(newPassword),
      });
      setMessage({ type: 'success', text: 'Vos informations ont été enregistrées.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setMessage({ type: 'error', text: 'Erreur lors de l\'enregistrement. Réessayez.' });
    } finally {
      setSaving(false);
    }
  };

  if (!found) {
    return (
      <div className="space-y-6">
        <PageHeader title="Mon compte" description="Gérez vos coordonnées et votre mot de passe" />
        <StudentNotFound />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mon compte"
        description="Modifiez vos coordonnées. Le CIN et l'email institutionnel ne sont pas modifiables."
      />

      <form onSubmit={handleSave} className="mx-auto max-w-2xl space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Shield size={16} className="text-slate-500" />
            Identité (lecture seule)
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-500">Email institutionnel</span>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
                <Mail size={14} className="text-slate-400" />
                {user.email}
              </div>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-500">CIN</span>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
                {user.CIN ?? student?.cin ?? '—'}
              </div>
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Phone size={16} className="text-slate-500" />
            Coordonnées
          </h2>
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">Téléphone</span>
            <input
              type="tel"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              placeholder="+216 XX XXX XXX"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </label>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <KeyRound size={16} className="text-slate-500" />
            Mot de passe
          </h2>
          <div className="space-y-4">
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Mot de passe actuel</span>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                autoComplete="current-password"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Nouveau mot de passe</span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                autoComplete="new-password"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Confirmer le mot de passe</span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                autoComplete="new-password"
              />
            </label>
          </div>
        </section>

        {message && (
          <p
            className={`rounded-xl px-4 py-3 text-sm ${
              message.type === 'success'
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {message.text}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Save size={16} />
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </form>
    </div>
  );
};

export default MonCompte;

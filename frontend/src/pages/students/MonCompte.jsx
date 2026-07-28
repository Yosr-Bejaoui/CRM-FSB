import { useState } from 'react';
import { KeyRound, Mail, Phone, Save, User, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { apiPost } from '../../api/client';
import PageHeader from '../../components/ui/PageHeader';

const MonCompte = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [nom, setNom] = useState(user?.nom ?? '');
  const [prenom, setPrenom] = useState(user?.prenom ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [telephone, setTelephone] = useState(user?.telephone ?? '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [profileMsg, setProfileMsg] = useState(null);
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const result = await apiPost('/auth/profile', { nom, prenom, email, telephone }, 'PATCH');
      const updated = result?.user || result;
      setUser({ ...user, ...updated });
      setProfileMsg({ type: 'success', text: 'Profil mis à jour avec succès.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Erreur lors de la mise à jour.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (!currentPassword) {
      setPasswordMsg({ type: 'error', text: 'Veuillez saisir votre mot de passe actuel.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Les mots de passe ne correspondent pas.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'Le mot de passe doit contenir au moins 6 caractères.' });
      return;
    }

    setSavingPassword(true);
    try {
      await apiPost('/auth/password', { currentPassword, newPassword }, 'PATCH');
      setPasswordMsg({ type: 'success', text: 'Mot de passe modifié avec succès.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.message || 'Erreur lors du changement de mot de passe.' });
    } finally {
      setSavingPassword(false);
    }
  };

  const ProfileBanner = ({ msg }) => {
    if (!msg) return null;
    const ok = msg.type === 'success';
    return (
      <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
        ok ? 'border border-emerald-200 bg-emerald-50 text-emerald-800' : 'border border-rose-200 bg-rose-50 text-rose-800'
      }`}>
        {ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
        {msg.text}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft size={16} />
        Retour
      </button>

      <PageHeader
        title="Mon compte"
        description="Modifiez vos informations personnelles et votre mot de passe"
      />

      <form onSubmit={handleSaveProfile} className="mx-auto max-w-2xl space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <User size={16} className="text-slate-500" />
            Informations personnelles
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-500">Prénom</span>
              <input
                type="text"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-500">Nom</span>
              <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-500">Email</span>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-500">Téléphone</span>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-slate-400" />
                <input
                  type="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  placeholder="+216 XX XXX XXX"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </label>
          </div>
        </section>

        <ProfileBanner msg={profileMsg} />

        <button
          type="submit"
          disabled={savingProfile}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors"
        >
          <Save size={16} />
          {savingProfile ? 'Enregistrement...' : 'Enregistrer le profil'}
        </button>
      </form>

      <form onSubmit={handleChangePassword} className="mx-auto max-w-2xl">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <KeyRound size={16} className="text-slate-500" />
            Changer le mot de passe
          </h2>
          <div className="space-y-4">
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Mot de passe actuel</span>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                autoComplete="current-password"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-sm font-medium text-slate-700">Nouveau mot de passe</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  autoComplete="new-password"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-sm font-medium text-slate-700">Confirmer</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  autoComplete="new-password"
                />
              </label>
            </div>
          </div>
        </section>

        <ProfileBanner msg={passwordMsg} />

        <button
          type="submit"
          disabled={savingPassword}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60 transition-colors"
        >
          <KeyRound size={16} />
          {savingPassword ? 'Enregistrement...' : 'Modifier le mot de passe'}
        </button>
      </form>
    </div>
  );
};

export default MonCompte;

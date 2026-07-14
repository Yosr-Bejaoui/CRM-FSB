import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, requestPasswordReset } from '../auth/auth';
import { useAuth } from '../hooks/useAuth';
import { GraduationCap } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mode, setMode] = useState('login');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (mode === 'forgot') {
        const data = await requestPasswordReset(form.email);
        setSuccess(data.message);
        setForm({ email: '', password: '' });
      } else {
        const data = await loginUser({
          email: form.email,
          password: form.password,
        });
        if (!data.user) {
          throw new Error('Données utilisateur manquantes');
        }
        setUser({ ...data.user, token: data.token });
        // Role‑based redirection after login (case‑insensitive)
        const role = (data.user.role || '').toUpperCase();
        if (role === 'PARTENAIRE') {
          navigate('/partner/offers');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-lg">
              <GraduationCap size={28} className="text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">FSB EduCRM</h1>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'forgot' ? 'Réinitialiser votre mot de passe' : 'Connexion à votre compte'}
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Adresse e-mail
              </label>
              <input
                type="email"
                required
                placeholder="vous@fsb.edu.tn"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </div>

            {/* Password */}
            {mode !== 'forgot' && (
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Mot de passe
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                />
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200">
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700 border border-green-200">
                {success}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed mt-6"
            >
              {loading ? 'Traitement...' : mode === 'forgot' ? 'Envoyer le code' : 'Se connecter'}
            </button>
          </form>

          {/* Toggle Mode */}
          <div className="mt-4 text-center text-sm">
            {mode === 'forgot' ? (
              <>
                <p className="text-slate-600">
                  Vous vous souvenez de votre mot de passe ?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                      setSuccess('');
                    }}
                    className="font-medium text-blue-600 hover:text-blue-700"
                  >
                    Retour à la connexion
                  </button>
                </p>
              </>
            ) : (
              <>
                <p className="text-slate-600">
                  Mot de passe oublié ?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError('');
                      setSuccess('');
                    }}
                    className="font-medium text-blue-600 hover:text-blue-700"
                  >
                    Réinitialiser
                  </button>
                </p>
              </>
            )}
          </div>
        </div>

        {/* Footer Help */}
        <p className="mt-6 text-center text-xs text-slate-500">
          Comptes de test : admin@fsb.edu.tn, karim.benali@fsb.edu.tn, ahmed.bensalah@gmail.com (Candidat), contact@techcorp.com (Partenaire)
        </p>
      </div>
    </div>
  );
};

export default Login;

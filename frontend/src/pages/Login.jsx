import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GraduationCap,
  Moon,
  Sun,
} from 'lucide-react';
import { loginUser, registerUser, requestPasswordReset } from '../auth/auth';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

const DEMO_ACCOUNTS = [
  { label: 'Admin système', email: 'admin@fsb.tn' },
  { label: 'Administration', email: 'salma.trabelsi@fsb.tn' },
  { label: 'Direction', email: 'nadia.gharbi@fsb.tn' },
  { label: 'Chef de département', email: 'hichem.mansouri@fsb.tn' },
  { label: 'Enseignant', email: 'karim.benali@fsb.tn' },
  { label: 'Étudiant', email: 'amira.trabelsi@fsb.tn' },
  { label: 'Candidat', email: 'ahmed.bensalah@gmail.com' },
  { label: 'Partenaire', email: 'contact@techcorp.com' },
];

const Login = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const { lang, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    telephone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mode, setMode] = useState('login');
  const [showDemo, setShowDemo] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigateForUser = (user) => {
    const role = (user?.role || '').toUpperCase();
    navigate(role === 'PARTENAIRE' ? '/app/partner/offers' : '/app');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (mode === 'forgot') {
        const data = await requestPasswordReset(form.email);
        setSuccess(data.message);
        setForm((prev) => ({ ...prev, email: '' }));
      } else if (mode === 'register') {
        const data = await registerUser({
          nom: form.nom,
          prenom: form.prenom,
          email: form.email,
          motDePasse: form.password,
          telephone: form.telephone,
          role: 'ETUDIANT',
        });
        setUser(data.user, data.token);
        navigateForUser(data.user);
      } else {
        const data = await loginUser({ email: form.email, password: form.password });
        if (!data.user) throw new Error('Données utilisateur manquantes');
        setUser(data.user, data.token);
        navigateForUser(data.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (email) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = await loginUser({ email, password: 'password123' });
      setUser(data.user, data.token);
      navigateForUser(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setSuccess('');
  };

  const inputCls =
    'mt-1.5 w-full rounded-md border border-[#d5dbe2] bg-[#ffffff] px-3 py-2.5 text-sm text-[#0f1419] placeholder:text-[#848e9a] transition-colors focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/15 dark:border-[#2a303a] dark:bg-[#171b21] dark:text-[#f1f3f5] dark:focus:border-[#3b82f6]';

  return (
    <div className="grid min-h-screen bg-[#f6f7f8] transition-colors duration-200 lg:grid-cols-[1.05fr_0.95fr] dark:bg-[#0c0e11]">
      {/* Left: Quiet editorial campus photograph */}
      <aside className="relative hidden overflow-hidden bg-[#0f1419] lg:flex lg:flex-col lg:justify-between">
        <img
          src="/images/fsb-campus-real.png"
          alt="Façade de la Faculté des Sciences de Bizerte"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-[50%_22%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f1419]/90 via-[#0f1419]/25 to-[#0f1419]/40" />

        <div className="relative z-10 p-10">
          <Link to="/" className="font-display inline-flex items-center gap-2 text-[16px] font-bold tracking-[-0.02em] text-white">
            <span>{t('facultyShort')}</span>
            <span className="font-normal text-white/70">Bizerte</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-4 p-10 text-white">
          <p className="text-[12px] font-medium text-white/75">
            {t('university')} · {t('faculty')}
          </p>
          <h2 className="font-display text-[30px] font-bold leading-[1.15] tracking-[-0.025em]">
            {lang === 'ar'
              ? 'فضاء موحّد لمتابعة كل مسار جامعي.'
              : 'Un espace unifié pour chaque parcours universitaire.'}
          </h2>
          <p className="text-[14px] leading-relaxed text-white/80">
            {lang === 'ar'
              ? 'الأعداد، الغيابات، جداول الأوقات، الوثائق الإدارية والتنبيهات ضمن بوابة رسمية واحدة.'
              : 'Notes, absences, plannings, demandes administratives et alertes réunis dans un seul portail institutionnel.'}
          </p>
          <div className="flex items-center justify-between gap-4 border-t border-white/20 pt-5 text-[12px] text-white/75">
            <span>{t('republic')}</span>
            <span className="font-mono tabular-nums">2025–2026</span>
          </div>
        </div>
      </aside>

      {/* Right: Crisp Swiss auth form */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-10">
        <div className="fsb-page-enter mx-auto w-full max-w-[400px]">
          <div className="mb-10 flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#52606d] transition-colors hover:text-[#0f1419] dark:text-[#848e9a] dark:hover:text-white"
            >
              <ArrowLeft size={14} className="rtl:rotate-180" />
              {lang === 'ar' ? 'الرئيسية' : 'Accueil'}
            </Link>
            <div className="flex items-center gap-2">
              <span className="font-display inline-flex items-center gap-1.5 text-[14px] font-bold text-[#0f1419] lg:hidden dark:text-white">
                <GraduationCap size={15} />
                {t('facultyShort')}
              </span>
              <LanguageSwitcher subtle />
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-[24px] w-[24px] items-center justify-center rounded border border-[#e2e6eb] bg-[#ffffff] text-[#52606d] transition-colors hover:border-[#cbd2d9] hover:text-[#0f1419] dark:border-[#2a303a] dark:bg-[#13161b] dark:text-[#c5cbd3]"
                aria-label={isDark ? 'Mode clair' : 'Mode sombre'}
                title={isDark ? 'Mode clair' : 'Mode sombre'}
              >
                {isDark ? <Sun size={12} /> : <Moon size={12} />}
              </button>
            </div>
          </div>

          <div className="mb-7">
            <h1 className="font-display text-[26px] font-bold tracking-[-0.025em] text-[#0f1419] dark:text-[#f1f3f5]">
              {mode === 'forgot'
                ? lang === 'ar' ? 'نسيت كلمة المرور' : 'Mot de passe oublié'
                : mode === 'register'
                  ? lang === 'ar' ? 'إنشاء حساب طالب' : 'Créer un compte étudiant'
                  : t('signIn')}
            </h1>
            <p className="mt-1.5 text-[13px] text-[#64707d] dark:text-[#848e9a]">
              {mode === 'forgot'
                ? lang === 'ar' ? 'أدخل بريدك الإلكتروني لإرسال رابط إعادة التعيين.' : 'Entrez votre adresse e-mail pour recevoir un lien.'
                : mode === 'register'
                  ? lang === 'ar' ? 'سجّل باستخدام بريدك الإلكتروني الجامعي.' : 'Inscrivez-vous avec votre adresse universitaire.'
                  : lang === 'ar' ? `الدخول إلى فضاء ${t('faculty')}` : `Accès sécurisé · ${t('university')}.`}
            </p>
          </div>

          {mode !== 'forgot' && (
            <div className="mb-6 flex gap-6 border-b border-[#e2e6eb] text-[13px] dark:border-[#232830]">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`relative pb-2.5 font-medium transition-colors ${
                  mode === 'login'
                    ? 'text-[#0f1419] after:absolute after:bottom-0 after:start-0 after:h-[2px] after:w-full after:bg-[#1d4ed8] dark:text-white dark:after:bg-[#3b82f6]'
                    : 'text-[#64707d] hover:text-[#0f1419] dark:text-[#848e9a] dark:hover:text-white'
                }`}
              >
                Connexion
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`relative pb-2.5 font-medium transition-colors ${
                  mode === 'register'
                    ? 'text-[#0f1419] after:absolute after:bottom-0 after:start-0 after:h-[2px] after:w-full after:bg-[#1d4ed8] dark:text-white dark:after:bg-[#3b82f6]'
                    : 'text-[#64707d] hover:text-[#0f1419] dark:text-[#848e9a] dark:hover:text-white'
                }`}
              >
                Inscription
              </button>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#3e4852] dark:text-[#c5cbd3]">Prénom</label>
                  <input
                    type="text"
                    required
                    placeholder="Amira"
                    className={inputCls}
                    value={form.prenom}
                    onChange={(event) => setForm({ ...form, prenom: event.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#3e4852] dark:text-[#c5cbd3]">Nom</label>
                  <input
                    type="text"
                    required
                    placeholder="Trabelsi"
                    className={inputCls}
                    value={form.nom}
                    onChange={(event) => setForm({ ...form, nom: event.target.value })}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[12px] font-medium text-[#3e4852] dark:text-[#c5cbd3]">Adresse e-mail</label>
              <input
                type="email"
                required
                placeholder="vous@fsb.tn"
                className={inputCls}
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-[12px] font-medium text-[#3e4852] dark:text-[#c5cbd3]">Téléphone</label>
                <input
                  type="tel"
                  placeholder="+216 20 000 000"
                  className={inputCls}
                  value={form.telephone}
                  onChange={(event) => setForm({ ...form, telephone: event.target.value })}
                />
              </div>
            )}

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[12px] font-medium text-[#3e4852] dark:text-[#c5cbd3]">
                    Mot de passe
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-[12px] font-medium text-[#1d4ed8] hover:underline dark:text-[#60a5fa]"
                    >
                      Oublié ?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'register' ? 6 : undefined}
                    placeholder="••••••••"
                    className={`${inputCls} pe-10`}
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute end-2.5 top-[calc(50%+3px)] -translate-y-1/2 rounded p-1 text-[#7b8794] transition-colors hover:text-[#0f1419] dark:hover:text-white"
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-[#0f1419] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#f1f3f5] dark:text-[#0f1419] dark:hover:bg-white"
            >
              {loading
                ? 'Traitement...'
                : mode === 'forgot'
                  ? 'Envoyer le lien'
                  : mode === 'register'
                    ? 'Créer mon compte'
                    : 'Se connecter'}
            </button>
          </form>

          {mode === 'forgot' && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-xs font-medium text-[#1d4ed8] hover:underline dark:text-[#60a5fa]"
              >
                Retour à la connexion
              </button>
            </div>
          )}

          {/* Hairline collapsible demo accounts */}
          <div className="mt-8 border-t border-[#e2e6eb] pt-4 dark:border-[#232830]">
            <button
              type="button"
              onClick={() => setShowDemo((v) => !v)}
              className="flex w-full items-center justify-between py-1 text-[12px] font-medium text-[#52606d] transition-colors hover:text-[#0f1419] dark:text-[#9ca5b0] dark:hover:text-white"
              aria-expanded={showDemo}
            >
              <span>Comptes de démonstration ({DEMO_ACCOUNTS.length})</span>
              {showDemo ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {showDemo && (
              <div className="fsb-popover-in mt-3 divide-y divide-[#e2e6eb] border-y border-[#e2e6eb] dark:divide-[#232830] dark:border-[#232830]">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loading}
                    onClick={() => handleDemoLogin(acc.email)}
                    className="flex w-full items-center justify-between gap-2 px-1 py-2.5 text-start transition-colors hover:text-[#1d4ed8] disabled:opacity-50 dark:hover:text-[#60a5fa]"
                  >
                    <span className="text-[12px] font-medium text-[#0f1419] dark:text-[#e2e6eb]">
                      {acc.label}
                    </span>
                    <span className="truncate font-mono text-[11px] text-[#7b8794] dark:text-[#687382]">
                      {acc.email}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

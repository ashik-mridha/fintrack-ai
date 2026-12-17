import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import LanguageSwitcher from '../components/LanguageSwitcher.jsx';

export default function Login() {
  const { login, user, checking } = useAuth();
  const { push } = useToast();
  const { t } = useLang();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const demoCredentials = {
    email: 'kironmala578@gmail.com',
    password: '12345678',
  };

  if (!checking && user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(form.email, form.password);
      push(t('welcome'));
      navigate('/');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.request ? 'Cannot reach server. Please try again.' : err.message) ||
        t('loginFailed');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setForm(demoCredentials);
    setError('');
    setShowDemo(false);
    push(t('demoFilled'));
  };

  const handleCopy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      push(`${label} ${t('copied')}`);
    } catch {
      push(t('copyFailed'), 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-slate-950 py-10">
      <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full bg-emerald-500/40 blur-3xl animate-pulse" />
      <div className="absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-teal-400/30 blur-3xl" />
      <div className="absolute top-5 right-5 z-20">
        <LanguageSwitcher floating />
      </div>


      <div className="w-full max-w-sm relative z-10">
        <motion.form
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="card w-full space-y-4 bg-white/95 dark:bg-slate-900/95 !p-6"
        >
          <div className="text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-xl shadow-glow">
              ✦
            </span>
            <h2 className="mt-3 text-2xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              {t('appName')}
            </h2>
            <p className="text-sm text-slate-500 mt-1">{t('tagline')}</p>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 dark:bg-red-950/40 p-2 rounded-xl">{error}</p>
          )}

          <input
            className="input"
            type="email"
            placeholder={t('email')}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <input
            className="input"
            type="password"
            placeholder={t('password')}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          <button className="btn w-full !py-3" disabled={loading}>
            {loading ? t('wait') : t('login')}
          </button>

          <p className="text-sm text-center text-slate-600 dark:text-slate-400">
            {t('noAccount')}{' '}
            <Link to="/register" className="text-emerald-600 font-semibold hover:underline">
              {t('registerNow')}
            </Link>
          </p>
        </motion.form>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => setShowDemo((v) => !v)}
            className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition"
          >
            <span>🔑</span>
            {showDemo ? t('hideDemo') : t('demoAccount')}
            <span className={`transition-transform duration-300 ${showDemo ? 'rotate-180' : ''}`}>▼</span>
          </button>

          <AnimatePresence>
            {showDemo && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="mt-3 rounded-xl border border-emerald-500/30 bg-slate-900/95 p-4 space-y-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">{t('demoEmail')}</p>
                    <div className="flex justify-between items-center gap-2">
                      <p className="text-sm text-white font-medium break-all">{demoCredentials.email}</p>
                      <button
                        type="button"
                        onClick={() => handleCopy(demoCredentials.email, t('email'))}
                        className="text-xs text-emerald-400 hover:text-emerald-300 shrink-0"
                      >
                        {t('copy')}
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 mb-1">{t('demoPassword')}</p>
                    <div className="flex justify-between items-center gap-2">
                      <p className="text-sm text-white font-medium">{demoCredentials.password}</p>
                      <button
                        type="button"
                        onClick={() => handleCopy(demoCredentials.password, t('password'))}
                        className="text-xs text-emerald-400 hover:text-emerald-300 shrink-0"
                      >
                        {t('copy')}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 transition"
                  >
                    <span className="mr-2">⚡</span>
                    {t('useDemo')}
                  </button>

                  <p className="text-center text-xs text-slate-500">{t('demoHint')}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

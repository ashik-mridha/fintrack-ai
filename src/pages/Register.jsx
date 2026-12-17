import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import LanguageSwitcher from '../components/LanguageSwitcher.jsx';

export default function Register() {
  const { register, user, checking } = useAuth();
  const { push } = useToast();
  const { t } = useLang();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!checking && user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      push(t('accountCreated'));
      navigate('/');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.request ? 'Cannot reach server. Please try again.' : err.message) ||
        t('registerFailed');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-slate-950 py-10">
      <div className="absolute top-10 right-0 h-72 w-72 rounded-full bg-cyan-400/30 blur-3xl animate-pulse" />
      <div className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-emerald-500/30 blur-3xl" />
      <div className="absolute top-5 right-5 z-20">
        <LanguageSwitcher floating />
      </div>

      <motion.form
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="card w-full max-w-sm space-y-4 relative z-10 !p-6 bg-white/95 dark:bg-slate-900/95"
      >
        <div className="text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-xl shadow-glow">
            ✦
          </span>
          <h2 className="mt-3 text-2xl font-extrabold">{t('createAccount')}</h2>
          <p className="text-sm text-slate-500 mt-1">{t('tagline')}</p>
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-950/40 p-2 rounded-xl">{error}</p>}

        <input
          className="input"
          placeholder={t('name')}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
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
          placeholder={`${t('password')} (6+)`}
          minLength={6}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button className="btn w-full !py-3" disabled={loading}>
          {loading ? t('wait') : t('registerNow')}
        </button>
        <p className="text-sm text-center text-slate-600 dark:text-slate-400">
          {t('haveAccount')}{' '}
          <Link to="/login" className="text-emerald-600 font-semibold hover:underline">
            {t('login')}
          </Link>
        </p>
      </motion.form>
    </div>
  );
}

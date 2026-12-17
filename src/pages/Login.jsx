
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Login() {
  const { login, user, checking } = useAuth();
  const { push } = useToast();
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
      push('স্বাগতম!');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'লগইন করা যায়নি');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setForm({
      email: demoCredentials.email,
      password: demoCredentials.password,
    });

    setError('');
    setShowDemo(false);
    push('Demo credentials filled!');
  };

  const handleCopy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      push(`${label} কপি হয়েছে!`);
    } catch {
      push('কপি করা যায়নি');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-slate-950">
      <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full bg-emerald-500/40 blur-3xl animate-pulse" />
      <div className="absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-teal-400/30 blur-3xl" />

      <div className="w-full max-w-sm relative z-10">

        {/* Login Form */}
        <motion.form
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="card w-full space-y-4 bg-white/90 dark:bg-slate-900/90"
        >
          <h2 className="text-2xl font-bold text-center bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
            FinTrack AI
          </h2>

          <p className="text-center text-sm text-slate-500">
            আপনার খরচ, স্মার্টভাবে
          </p>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-2 rounded-xl">
              {error}
            </p>
          )}

          <input
            className="input"
            type="email"
            placeholder="ইমেইল"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            required
          />

          <input
            className="input"
            type="password"
            placeholder="পাসওয়ার্ড"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            required
          />

          <button className="btn w-full" disabled={loading}>
            {loading ? 'অপেক্ষা করুন...' : 'লগইন'}
          </button>

          <p className="text-sm text-center text-slate-600 dark:text-slate-400">
            অ্যাকাউন্ট নেই?{' '}
            <Link
              to="/register"
              className="text-emerald-600 font-medium"
            >
              রেজিস্টার করুন
            </Link>
          </p>
        </motion.form>

        {/* Demo Account */}
        <div className="mt-5">

          <button
            type="button"
            onClick={() => setShowDemo(!showDemo)}
            className="w-full flex items-center justify-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition"
          >
            <span>🔑</span>

            {showDemo
              ? 'Hide Demo Account'
              : 'Demo Username & Password'}

            <span
              className={`transition-transform duration-300 ${showDemo ? 'rotate-180' : ''
                }`}
            >
              ▼
            </span>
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

                  {/* Demo Email */}
                  <div>
                    <p className="text-xs text-slate-400 mb-1">
                      Demo Email
                    </p>

                    <div className="flex justify-between items-center gap-2">
                      <p className="text-sm text-white font-medium break-all">
                        {demoCredentials.email}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(demoCredentials.email, 'Email')
                        }
                        className="text-xs text-emerald-400 hover:text-emerald-300 shrink-0"
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  {/* Demo Password */}
                  <div>
                    <p className="text-xs text-slate-400 mb-1">
                      Demo Password
                    </p>

                    <div className="flex justify-between items-center gap-2">
                      <p className="text-sm text-white font-medium">
                        {demoCredentials.password}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(demoCredentials.password, 'Password')
                        }
                        className="text-xs text-emerald-400 hover:text-emerald-300 shrink-0"
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  {/* Auto Fill Button */}
                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 transition"
                  >
                    <span className="mr-2">⚡</span>
                    Use Demo Account
                  </button>

                  <p className="text-center text-xs text-slate-500">
                    Click to automatically fill login credentials.
                  </p>

                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

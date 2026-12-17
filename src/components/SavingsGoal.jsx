import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLang } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { transactionApi } from '../services/api.js';
import { currentMonth, formatTaka } from '../constants.js';

export default function SavingsGoal() {
  const { t } = useLang();
  const { user } = useAuth();
  const storageKey = `fintrack:goal:${user?._id || 'guest'}`;

  const [goal, setGoal] = useState(() => Number(localStorage.getItem(storageKey)) || 0);
  const [draft, setDraft] = useState(String(Number(localStorage.getItem(storageKey)) || ''));
  const [saved, setSaved] = useState(0);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let alive = true;
    transactionApi
      .list({ month: currentMonth() })
      .then(({ data }) => {
        if (!alive) return;
        const income = data.filter((x) => x.type === 'income').reduce((sum, x) => sum + x.amount, 0);
        const expense = data.filter((x) => x.type === 'expense').reduce((sum, x) => sum + x.amount, 0);
        setSaved(Math.max(income - expense, 0));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const percent = goal > 0 ? Math.min(Math.round((saved / goal) * 100), 100) : 0;

  const submit = (e) => {
    e.preventDefault();
    const value = Math.max(Number(draft) || 0, 0);
    setGoal(value);
    localStorage.setItem(storageKey, String(value));
    setEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="card relative overflow-hidden"
    >
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-400/20 blur-2xl" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">🎯 {t('savingsGoal')}</p>
          <p className="text-xs text-slate-400 mt-1">{t('monthlyGoal')} · {t('thisMonth')}</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="text-xs font-semibold text-emerald-600 hover:underline"
        >
          {t('setGoal')}
        </button>
      </div>

      {editing && (
        <form onSubmit={submit} className="relative flex gap-2 mt-3">
          <input
            className="input"
            type="number"
            min="0"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t('monthlyGoal')}
            autoFocus
          />
          <button className="btn !px-3">{t('saveGoal')}</button>
        </form>
      )}

      {goal > 0 ? (
        <div className="relative mt-4">
          <div className="flex items-end justify-between gap-2">
            <p className="text-2xl font-bold text-emerald-600">{formatTaka(saved)}</p>
            <p className="text-sm text-slate-500">/ {formatTaka(goal)}</p>
          </div>
          <div className="mt-3 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.6 }}
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
            />
          </div>
          <p className="text-xs mt-2 text-slate-500">
            {percent >= 100 ? t('goalReached') : `${percent}% ${t('goalProgress')}`}
          </p>
        </div>
      ) : (
        <p className="relative mt-4 text-sm text-slate-500">{t('noGoal')}</p>
      )}
    </motion.div>
  );
}

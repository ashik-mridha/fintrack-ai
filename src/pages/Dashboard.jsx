import { useCallback, useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard.jsx';
import PageMotion from '../components/PageMotion.jsx';
import EmptyState from '../components/EmptyState.jsx';
import QuickInsights from '../components/QuickInsights.jsx';
import SavingsGoal from '../components/SavingsGoal.jsx';
import RecentTransactions from '../components/RecentTransactions.jsx';
import { aiApi, budgetApi, transactionApi } from '../services/api.js';
import { CHART_COLORS, categoryLabel, currentMonth, formatTaka } from '../constants.js';
import { useLang } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0, byCategory: [] });
  const [ai, setAi] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [monthly, setMonthly] = useState({ income: 0, expense: 0 });
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    transactionApi
      .summary()
      .then(({ data }) => setSummary(data))
      .catch(() => setError(t('loadFailed')));
    transactionApi
      .list({ month: currentMonth() })
      .then(({ data }) => {
        const income = data.filter((x) => x.type === 'income').reduce((sum, x) => sum + x.amount, 0);
        const expense = data.filter((x) => x.type === 'expense').reduce((sum, x) => sum + x.amount, 0);
        setMonthly({ income, expense });
        setRecent(data.slice(0, 5));
      })
      .catch(() => {});
    aiApi
      .summary(lang)
      .then(({ data }) => setAi(data))
      .catch(() => setAi(null));
    budgetApi
      .list()
      .then(({ data }) => setAlerts((data.items || []).filter((i) => i.percent >= 80)))
      .catch(() => {});
  }, [lang, t]);

  useEffect(() => {
    load();
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [load]);

  const chartData = summary.byCategory.map((item) => ({
    ...item,
    label: categoryLabel(item.category, t),
  }));

  return (
    <PageMotion className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 px-6 py-7 text-white shadow-glow">
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-14 left-1/3 h-32 w-32 rounded-full bg-cyan-300/20 blur-2xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-emerald-100">
              {new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold">
              {t('dashboard')}{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 👋
            </h2>
            <p className="mt-1 text-sm text-emerald-50">{t('dashboardSub')}</p>
          </div>
          <Link to="/add" className="rounded-xl bg-white text-emerald-700 px-4 py-2.5 text-sm font-bold shadow-lg hover:bg-emerald-50 transition">
            {t('newEntry')}
          </Link>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {alerts.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 p-4 text-sm">
          {alerts.map((a) => (
            <p key={a._id}>
              ⚠️ {categoryLabel(a.category, t)} {t('budgetAlert')} {a.percent}% ({formatTaka(a.spent)} / {formatTaka(a.limit)})
            </p>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title={t('totalIncome')} amount={summary.income} color="text-emerald-600" delay={0.05} />
        <StatCard title={t('totalExpense')} amount={summary.expense} color="text-red-500" delay={0.12} />
        <StatCard
          title={t('balance')}
          amount={summary.balance}
          color={summary.balance >= 0 ? 'text-teal-600' : 'text-red-500'}
          delay={0.2}
        />
      </div>

      <QuickInsights summary={summary} monthly={monthly} daysElapsed={new Date().getDate()} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold mb-4">📈 {t('expenseByCategory')}</h3>
          {chartData.length === 0 ? (
            <EmptyState title={t('noExpensesYet')} hint={t('addNewEntryHint')} />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={chartData} dataKey="total" nameKey="label" innerRadius={55} outerRadius={100}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatTaka(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card bg-gradient-to-br from-emerald-600 to-teal-500 text-white border-0">
          <h3 className="font-semibold mb-2">{t('aiTips')}</h3>
          {ai ? (
            <>
              <p className="text-sm text-emerald-50 leading-relaxed">{ai.summary}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {(ai.tips || []).map((tip, i) => (
                  <li key={i} className="bg-white/15 rounded-xl px-3 py-2">
                    {tip}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-emerald-100">{t('aiLoading')}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <SavingsGoal />
        <RecentTransactions items={recent} />
      </div>
    </PageMotion>
  );
}

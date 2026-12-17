import { motion } from 'framer-motion';
import { useLang } from '../context/LanguageContext.jsx';
import { categoryLabel } from '../constants.js';

export default function QuickInsights({ summary, monthly, daysElapsed }) {
  const { t } = useLang();
  const top = summary.byCategory?.[0];
  const income = monthly.income || 0;
  const expense = monthly.expense || 0;
  const rate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
  const avg = daysElapsed > 0 ? Math.round(expense / daysElapsed) : 0;

  const items = [
    {
      label: t('topCategory'),
      value: top ? categoryLabel(top.category, t) : '—',
      tone: 'text-emerald-600',
    },
    {
      label: t('dailyAvg'),
      value: `৳ ${avg.toLocaleString('en-IN')}`,
      tone: 'text-amber-600',
    },
    {
      label: t('savingsRate'),
      value: `${rate}%`,
      tone: rate >= 0 ? 'text-teal-600' : 'text-red-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {items.map((item, i) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 * i }}
          className="card !p-4"
        >
          <p className="text-xs uppercase tracking-wide text-slate-400">{item.label}</p>
          <p className={`mt-1 text-lg font-bold truncate ${item.tone}`}>{item.value}</p>
        </motion.div>
      ))}
    </div>
  );
}

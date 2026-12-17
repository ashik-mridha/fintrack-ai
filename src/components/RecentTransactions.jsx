import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { categoryLabel, formatTaka } from '../constants.js';

export default function RecentTransactions({ items = [] }) {
  const { t, locale } = useLang();

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">🕒 {t('recentTransactions')}</h3>
        <Link to="/transactions" className="text-xs font-semibold text-emerald-600 hover:underline">
          {t('viewAll')} →
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500 py-4 text-center">{t('noTransactions')}</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 px-3 py-2"
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm ${
                  item.type === 'income'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                    : 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300'
                }`}
              >
                {item.type === 'income' ? '↗' : '↘'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{categoryLabel(item.category, t)}</p>
                <p className="text-xs text-slate-400 truncate">
                  {item.note || new Date(item.date).toLocaleDateString(locale)}
                </p>
              </div>
              <p className={`text-sm font-bold ${item.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                {item.type === 'income' ? '+' : '-'} {formatTaka(item.amount)}
              </p>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

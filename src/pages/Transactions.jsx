import { useEffect, useState } from 'react';
import { transactionApi } from '../services/api.js';
import { categoryLabel, categoryOptions, formatTaka } from '../constants.js';
import { useToast } from '../context/ToastContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import PageMotion from '../components/PageMotion.jsx';
import EmptyState from '../components/EmptyState.jsx';

const allOptionSets = [...categoryOptions('expense', () => ''), ...categoryOptions('income', () => '')];
const allCategories = [...new Set(allOptionSets.map((c) => c.value))];

export default function Transactions() {
  const { push } = useToast();
  const { t, locale } = useLang();
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ month: '', category: '', search: '', type: '' });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await transactionApi.list(params);
      setItems(data);
    } catch {
      push(t('loadFailed'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.month, filters.category, filters.type]);

  const handleDelete = async (id) => {
    if (!confirm(t('confirmDelete'))) return;
    try {
      await transactionApi.remove(id);
      setItems((list) => list.filter((item) => item._id !== id));
      push(t('transactionDeleted'));
    } catch (err) {
      push(err.response?.data?.message || t('transactionDeleteFailed'), 'error');
    }
  };

  const saveEdit = async (payload) => {
    setSaving(true);
    try {
      const { data } = await transactionApi.update(editing._id, payload);
      setItems((list) => list.map((item) => (item._id === data._id ? data : item)));
      setEditing(null);
      push(t('transactionUpdated'));
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    const header = 'date,type,category,amount,note';
    const rows = items.map((item) =>
      [
        item.date?.slice(0, 10),
        item.type,
        item.category,
        item.amount,
        `"${(item.note || '').replace(/"/g, '""')}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fintrack-transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PageMotion className="space-y-4">
      <div className="flex flex-wrap justify-between gap-3 items-end">
        <div>
          <h2 className="text-2xl font-bold">📒 {t('transactions')}</h2>
          <p className="text-sm text-slate-500">{items.length} {t('transactions').toLowerCase()}</p>
        </div>
        <button
          className="btn-ghost border border-slate-200 dark:border-slate-700"
          onClick={exportCsv}
          disabled={!items.length}
        >
          ⬇ {t('exportCsv')}
        </button>
      </div>

      <div className="card flex flex-wrap gap-3">
        <input
          type="month"
          className="input max-w-[180px]"
          value={filters.month}
          onChange={(e) => setFilters({ ...filters, month: e.target.value })}
        />
        <select
          className="input max-w-[160px]"
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
        >
          <option value="">{t('allTypes')}</option>
          <option value="expense">{t('expense')}</option>
          <option value="income">{t('income')}</option>
        </select>
        <select
          className="input max-w-[180px]"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">{t('allCategories')}</option>
          {allCategories.map((c) => (
            <option key={c} value={c}>
              {categoryLabel(c, t)}
            </option>
          ))}
        </select>
        <form
          className="flex gap-2 flex-1 min-w-[200px]"
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <input
            className="input"
            placeholder={t('searchNote')}
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <button className="btn">{t('search')}</button>
        </form>
      </div>

      <div className="hidden md:block card overflow-x-auto p-0">
        {loading ? (
          <p className="p-5 text-slate-500">{t('loading')}</p>
        ) : items.length === 0 ? (
          <EmptyState title={t('noData')} hint={t('adjustFilter')} />
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-left text-slate-500">
              <tr>
                <th className="p-3">{t('date')}</th>
                <th className="p-3">{t('category')}</th>
                <th className="p-3">{t('note')}</th>
                <th className="p-3 text-right">{t('amount')}</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item._id}
                  className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="p-3">{new Date(item.date).toLocaleDateString(locale)}</td>
                  <td className="p-3">{categoryLabel(item.category, t)}</td>
                  <td className="p-3 text-slate-500">{item.note || '—'}</td>
                  <td
                    className={`p-3 text-right font-bold ${
                      item.type === 'income' ? 'text-emerald-600' : 'text-red-500'
                    }`}
                  >
                    {item.type === 'income' ? '+' : '-'} {formatTaka(item.amount)}
                  </td>
                  <td className="p-3 text-right space-x-3 whitespace-nowrap">
                    <button onClick={() => setEditing(item)} className="text-emerald-600 hover:underline">
                      {t('edit')}
                    </button>
                    <button onClick={() => handleDelete(item._id)} className="text-red-500 hover:underline">
                      {t('delete')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="md:hidden space-y-3">
        {loading && <p className="text-slate-500">{t('loading')}</p>}
        {!loading && items.length === 0 && <EmptyState title={t('noTransactions')} />}
        {items.map((item) => (
          <div key={item._id} className="card">
            <div className="flex justify-between gap-3">
              <div>
                <p className="font-medium">{categoryLabel(item.category, t)}</p>
                <p className="text-xs text-slate-500">{new Date(item.date).toLocaleDateString(locale)}</p>
                {item.note && <p className="text-sm mt-1">{item.note}</p>}
              </div>
              <p className={`font-bold ${item.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                {item.type === 'income' ? '+' : '-'} {formatTaka(item.amount)}
              </p>
            </div>
            <div className="flex gap-4 mt-3 text-sm">
              <button onClick={() => setEditing(item)} className="text-emerald-600 font-medium">
                {t('edit')}
              </button>
              <button onClick={() => handleDelete(item._id)} className="text-red-500 font-medium">
                {t('delete')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setEditing(null)} />
          <div className="card relative z-10 w-full max-w-lg">
            <div className="flex justify-between mb-3">
              <h3 className="font-semibold">{t('editTransaction')}</h3>
              <button onClick={() => setEditing(null)}>✕</button>
            </div>
            <TransactionForm
              initial={editing}
              onSubmit={saveEdit}
              saving={saving}
              submitLabel={t('transactionUpdated')}
            />
          </div>
        </div>
      )}
    </PageMotion>
  );
}

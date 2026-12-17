import { useEffect, useState } from 'react';
import { budgetApi } from '../services/api.js';
import { categoryOptions, currentMonth, formatTaka, categoryLabel } from '../constants.js';
import { useToast } from '../context/ToastContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import PageMotion from '../components/PageMotion.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Budgets() {
  const { push } = useToast();
  const { t } = useLang();
  const [month, setMonth] = useState(currentMonth());
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ category: categoryOptions('expense', t)[0].value, limit: '' });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await budgetApi.list({ month });
      setItems(data.items || []);
    } catch {
      push(t('budgetLoadFailed'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  const save = async (e) => {
    e.preventDefault();
    try {
      await budgetApi.upsert({ category: form.category, limit: Number(form.limit) });
      push(t('budgetSaved'));
      setForm((f) => ({ ...f, limit: '' }));
      load();
    } catch (err) {
      push(err.response?.data?.message || t('budgetSaveFailed'), 'error');
    }
  };

  const remove = async (id) => {
    try {
      await budgetApi.remove(id);
      push(t('budgetDeleted'));
      load();
    } catch {
      push(t('budgetDeleteFailed'), 'error');
    }
  };

  return (
    <PageMotion className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">🎯 {t('budgetsTitle')}</h2>
        <p className="text-sm text-slate-500 mt-1">{t('budgetsSub')}</p>
      </div>

      <form onSubmit={save} className="card flex flex-wrap gap-3 items-end">
        <label className="flex-1 min-w-[140px]">
          <span className="text-sm text-slate-500">{t('month')}</span>
          <input className="input mt-1" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </label>
        <label className="flex-1 min-w-[140px]">
          <span className="text-sm text-slate-500">{t('category')}</span>
          <select
            className="input mt-1"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {categoryOptions('expense', t).map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex-1 min-w-[140px]">
          <span className="text-sm text-slate-500">{t('limit')}</span>
          <input
            className="input mt-1"
            type="number"
            min="0"
            value={form.limit}
            onChange={(e) => setForm({ ...form, limit: e.target.value })}
            required
          />
        </label>
        <button className="btn">{t('save')}</button>
      </form>

      {loading ? (
        <p className="text-slate-500">{t('loading')}</p>
      ) : items.length === 0 ? (
        <div className="card">
          <EmptyState title={t('noBudgets')} hint={t('noBudgetsHint')} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((b) => (
            <div key={b._id} className="card">
              <div className="flex justify-between gap-3 mb-2">
                <div>
                  <p className="font-medium">{categoryLabel(b.category, t)}</p>
                  <p className="text-xs text-slate-500">{formatTaka(b.spent)} / {formatTaka(b.limit)}</p>
                </div>
                <button className="text-red-500 text-sm hover:underline" onClick={() => remove(b._id)}>
                  {t('delete')}
                </button>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    b.percent >= 100 ? 'bg-red-500' : b.percent >= 80 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(b.percent, 100)}%` }}
                />
              </div>
              <p className="text-xs mt-2 text-slate-500">{b.percent}% {t('used')}</p>
            </div>
          ))}
        </div>
      )}
    </PageMotion>
  );
}

import { useEffect, useState } from 'react';
import { aiApi } from '../services/api.js';
import { categoryLabel, categoryOptions, today } from '../constants.js';
import { useLang } from '../context/LanguageContext.jsx';

export default function TransactionForm({ initial, onSubmit, saving, submitLabel }) {
  const { t, lang } = useLang();
  const options = [...categoryOptions('expense', t), ...categoryOptions('income', t)].filter(
    (c, i, arr) => arr.findIndex((x) => x.value === c.value) === i
  );

  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    category: categoryOptions('expense', t)[0].value,
    date: today(),
    note: '',
    ...initial,
  });
  const [error, setError] = useState('');
  const [hint, setHint] = useState('');

  useEffect(() => {
    if (initial) {
      setForm({
        type: initial.type || 'expense',
        amount: initial.amount ?? '',
        category: initial.category || categoryOptions('expense', t)[0].value,
        date: initial.date ? String(initial.date).slice(0, 10) : today(),
        note: initial.note || '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const changeType = (type) =>
    setForm((f) => ({ ...f, type, category: categoryOptions(type, t)[0].value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await onSubmit({ ...form, amount: Number(form.amount) });
    } catch (err) {
      setError(err.response?.data?.message || t('saveFailed'));
    }
  };

  const smartFill = async () => {
    if (!form.note.trim()) return;
    try {
      const { data } = await aiApi.categorize(form.note, lang);
      setForm((f) => ({
        ...f,
        type: data.type || f.type,
        category: data.category || f.category,
        amount: data.amount || f.amount,
      }));
      setHint(`${t('auto')}: ${categoryLabel(data.category, t)}${data.amount ? ` · ৳${data.amount}` : ''}`);
    } catch {
      setHint(t('autoFailed'));
    }
  };

  const typeOptions = [
    { key: 'expense', label: t('expense') },
    { key: 'income', label: t('income') },
  ];

  const categoryList = categoryOptions(form.type, t);
  if (!categoryList.some((c) => c.value === form.category)) {
    categoryList.unshift({ value: form.category, label: categoryLabel(form.category, t) });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-950/40 p-2 rounded-xl">{error}</p>}
      {hint && <p className="text-xs text-emerald-700 dark:text-emerald-300">{hint}</p>}

      <div className="grid grid-cols-2 gap-2">
        {typeOptions.map((item) => (
          <button
            type="button"
            key={item.key}
            onClick={() => changeType(item.key)}
            className={`py-2.5 rounded-xl border font-medium transition ${
              form.type === item.key
                ? item.key === 'income'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-glow'
                  : 'bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/30'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label className="block">
        <span className="text-sm text-slate-500">{t('noteSmart')}</span>
        <div className="flex gap-2 mt-1">
          <input
            className="input"
            value={form.note}
            placeholder={t('notePlaceholder')}
            onChange={(e) => update('note', e.target.value)}
          />
          <button
            type="button"
            className="btn-ghost border border-emerald-300 text-emerald-600 font-semibold"
            onClick={smartFill}
          >
            ✨ AI
          </button>
        </div>
      </label>

      <label className="block">
        <span className="text-sm text-slate-500">{t('amountLabel')}</span>
        <input
          className="input mt-1"
          type="number"
          min="1"
          value={form.amount}
          onChange={(e) => update('amount', e.target.value)}
          required
        />
      </label>

      <label className="block">
        <span className="text-sm text-slate-500">{t('category')}</span>
        <select className="input mt-1" value={form.category} onChange={(e) => update('category', e.target.value)}>
          {categoryList.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm text-slate-500">{t('date')}</span>
        <input
          className="input mt-1"
          type="date"
          value={form.date}
          onChange={(e) => update('date', e.target.value)}
          required
        />
      </label>

      <button className="btn w-full !py-3" disabled={saving}>
        {saving ? t('saving') : submitLabel || t('saveTransaction')}
      </button>
    </form>
  );
}

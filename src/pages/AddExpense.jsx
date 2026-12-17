import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { transactionApi } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import PageMotion from '../components/PageMotion.jsx';

export default function AddExpense() {
  const navigate = useNavigate();
  const { push } = useToast();
  const { t } = useLang();
  const [saving, setSaving] = useState(false);

  const onSubmit = async (payload) => {
    setSaving(true);
    try {
      await transactionApi.create(payload);
      push(t('savedTransaction'));
      navigate('/transactions');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageMotion className="max-w-lg mx-auto">
      <div className="mb-5">
        <p className="text-xs uppercase tracking-widest text-emerald-600 font-semibold">✦ FinTrack AI</p>
        <h2 className="text-2xl font-bold mt-1">{t('newEntryTitle')}</h2>
        <p className="text-sm text-slate-500 mt-1">{t('newEntrySub')}</p>
      </div>
      <div className="card !p-6">
        <TransactionForm onSubmit={onSubmit} saving={saving} />
      </div>
    </PageMotion>
  );
}

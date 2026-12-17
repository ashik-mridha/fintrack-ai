export const CATEGORY_KEYS = {
  expense: ['food', 'transport', 'bills', 'groceries', 'shopping', 'health', 'education', 'entertainment', 'other'],
  income: ['salary', 'freelance', 'business', 'gift', 'other'],
};

// Map legacy Bengali stored values to keys (for existing DB data)
export const BN_TO_KEY = {
  খাবার: 'food',
  যাতায়াত: 'transport',
  বিল: 'bills',
  বাজার: 'groceries',
  শপিং: 'shopping',
  স্বাস্থ্য: 'health',
  শিক্ষা: 'education',
  বিনোদন: 'entertainment',
  অন্যান্য: 'other',
  বেতন: 'salary',
  ফ্রিল্যান্সিং: 'freelance',
  ব্যবসা: 'business',
  উপহার: 'gift',
};

export const KEY_TO_BN = Object.fromEntries(Object.entries(BN_TO_KEY).map(([bn, k]) => [k, bn]));

export function categoryLabel(value, t) {
  const key = BN_TO_KEY[value] || value;
  const label = t(`categories.${key}`);
  return label === `categories.${key}` ? value : label;
}

export function categoryOptions(type, t) {
  return CATEGORY_KEYS[type].map((key) => ({
    key,
    value: KEY_TO_BN[key] || key,
    label: t(`categories.${key}`),
  }));
}

export const NAV_LINKS = [
  { to: '/', labelKey: 'dashboard', icon: '🏠' },
  { to: '/add', labelKey: 'addEntry', icon: '➕' },
  { to: '/transactions', labelKey: 'transactions', icon: '📒' },
  { to: '/reports', labelKey: 'reports', icon: '📊' },
  { to: '/budgets', labelKey: 'budgets', icon: '🎯' },
];

export const CHART_COLORS = [
  '#10b981',
  '#3b82f6',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#6366f1',
  '#64748b',
];

export const formatTaka = (n) => `৳ ${Number(n || 0).toLocaleString('en-IN')}`;
export const today = () => new Date().toISOString().slice(0, 10);
export const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

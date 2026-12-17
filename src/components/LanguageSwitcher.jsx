import { motion } from 'framer-motion';
import { useLang } from '../context/LanguageContext.jsx';

export default function LanguageSwitcher({ compact = false }) {
  const { lang, setLang } = useLang();
  const next = lang === 'bn' ? 'en' : 'bn';

  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      className={
        compact
          ? 'btn-ghost !px-2 text-sm font-semibold'
          : 'btn-ghost border border-slate-200 dark:border-slate-700'
      }
      aria-label="Change language"
      title={next === 'bn' ? 'বাংলা' : 'English'}
    >
      <motion.span
        key={lang}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="inline-flex items-center gap-1"
      >
        <span>{lang === 'bn' ? '🇧🇩' : '🇬🇧'}</span>
        <span className={compact ? 'hidden sm:inline' : ''}>{lang === 'bn' ? 'বাংলা' : 'EN'}</span>
      </motion.span>
    </button>
  );
}

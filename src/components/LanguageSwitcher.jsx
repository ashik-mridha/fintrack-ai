import { motion } from 'framer-motion';
import { useLang } from '../context/LanguageContext.jsx';

export default function LanguageSwitcher({ compact = false, floating = false }) {
  const { lang, setLang } = useLang();
  const next = lang === 'bn' ? 'en' : 'bn';

  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      className={
        floating
          ? 'inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/40 ring-2 ring-emerald-300/50 hover:bg-emerald-400 active:scale-[0.98] transition'
          : compact
            ? 'inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-sm font-bold text-white shadow-md shadow-emerald-500/25 hover:bg-emerald-400 active:scale-[0.98] transition'
            : 'inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/40 hover:bg-emerald-400 transition'
      }
      aria-label="Change language"
      title={next === 'bn' ? 'বাংলা' : 'English'}
    >
      <motion.span
        key={lang}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="inline-flex items-center gap-1.5"
      >
        <span className="text-base leading-none">🌐</span>
        <span>{lang === 'bn' ? 'EN' : 'বাংলা'}</span>
      </motion.span>
    </button>
  );
}

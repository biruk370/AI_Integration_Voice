import type { Language } from '../types/chat';

interface LanguageSelectorProps {
  language: Language;
  onChange: (lang: Language) => void;
  label?: string;
}

export function LanguageSelector({
  language,
  onChange,
  label = 'Language',
}: LanguageSelectorProps) {
  return (
    <div
      className="inline-flex items-center gap-2"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        aria-pressed={language === 'en'}
        onClick={() => onChange('en')}
        className={`rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition cursor-pointer ${
          language === 'en'
            ? 'border-blue-400 bg-blue-100 text-blue-700'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
        }`}
      >
        🌐 English
      </button>

      <button
        type="button"
        aria-pressed={language === 'am'}
        onClick={() => onChange('am')}
        className={`rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition cursor-pointer ${
          language === 'am'
            ? 'border-blue-400 bg-blue-100 text-blue-700'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
        }`}
      >
        🇪🇹 አማርኛ
      </button>
    </div>
  );
}
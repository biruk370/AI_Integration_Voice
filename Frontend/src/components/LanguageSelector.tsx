import type { SupportedLanguage } from "../api/client";

interface LanguageSelectorProps {
  value: SupportedLanguage;
  onChange: (lang: SupportedLanguage) => void;
}

export function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
  return (
    <div className="inline-flex items-center gap-2" role="group" aria-label="Language">
      <button
        type="button"
        aria-pressed={value === "en-US"}
        onClick={() => onChange("en-US")}
        className={`rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition cursor-pointer ${
          value === "en-US"
            ? "border-blue-400 bg-blue-100 text-blue-700"
            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        }`}
      >
        🌐 English
      </button>

      <button
        type="button"
        aria-pressed={value === "am-ET"}
        onClick={() => onChange("am-ET")}
        className={`rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition cursor-pointer ${
          value === "am-ET"
            ? "border-blue-400 bg-blue-100 text-blue-700"
            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        }`}
      >
        🇪🇹 አማርኛ
      </button>
    </div>
  );
}
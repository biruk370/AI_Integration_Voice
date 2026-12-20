import type { SupportedLanguage } from "../api/client";

interface Props {
  value: SupportedLanguage;
  onChange: (lang: SupportedLanguage) => void;
}

export function LanguageSelector({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange("en-US")}
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition cursor-pointer ${
          value === "en-US"
            ? "bg-blue-600 text-white shadow-sm"
            : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
        }`}
      >
        <span>🌐</span>
        <span>English</span>
      </button>

      <button
        type="button"
        onClick={() => onChange("am-ET")}
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition cursor-pointer ${
          value === "am-ET"
            ? "bg-blue-600 text-white shadow-sm"
            : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
        }`}
      >
        <span>🇪🇹</span>
        <span>አማርኛ</span>
      </button>
    </div>
  );
}
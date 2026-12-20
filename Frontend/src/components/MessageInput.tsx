import { useState, type FormEvent, type ReactNode } from 'react';
import type { Translations } from '../utils/i18n';

interface MessageInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  micSlot?: ReactNode;
  t: Translations;
}

export function MessageInput({
  onSend,
  disabled = false,
  micSlot,
  t,
}: MessageInputProps) {
  const [text, setText] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2.5 border-t border-slate-100 bg-slate-50/80 px-3 py-3 sm:px-4"
    >
      {micSlot}

      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t.placeholder}
        aria-label={t.placeholder}
        disabled={disabled}
        className="h-11 min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
      />

      <button
        type="submit"
        aria-label={t.send}
        disabled={disabled || !text.trim()}
        className="h-11 shrink-0 cursor-pointer rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:from-blue-600 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {t.send}
      </button>
    </form>
  );
}
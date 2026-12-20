import { useEffect, useRef, type ReactNode } from 'react';
import type { ChatMessage, VoiceState } from '../types/chat';
import type { Translations } from '../utils/i18n';
import { MessageBubble } from './MessageBubble';

interface ChatWindowProps {
  messages: ChatMessage[];
  voiceState: VoiceState;
  error?: string;
  onClearChat: () => void;
  renderAudioSlot?: (message: ChatMessage) => ReactNode;
  inputSlot?: ReactNode;
  t: Translations;
}

export function ChatWindow({
  messages,
  voiceState,
  error,
  onClearChat,
  renderAudioSlot,
  inputSlot,
  t,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, voiceState]);

  return (
    <section className="flex min-h-[480px] flex-1 flex-col overflow-hidden rounded-2xl border border-blue-100 bg-white/95 shadow-lg shadow-blue-950/5">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 text-sm text-white"
          >
            💬
          </span>
          <h2 className="text-base font-bold text-[#0f1c3f] sm:text-lg">
            {t.chatTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClearChat}
          disabled={messages.length === 0}
          className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
        >
          🗑 {t.clearChat}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mx-4 mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:px-5">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-12 text-center text-slate-500">
            <span className="mb-2 text-4xl" aria-hidden="true">🤖</span>
            <p className="max-w-xs text-sm">{t.emptyChat}</p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              audioSlot={renderAudioSlot ? renderAudioSlot(msg) : undefined}
            />
          ))
        )}

        {voiceState === 'thinking' && (
          <div
            aria-label={t.thinking}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#eef2fa] px-4 py-2.5 text-xs text-slate-600"
          >
            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:120ms]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:240ms]" />
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {inputSlot}
    </section>
  );
}
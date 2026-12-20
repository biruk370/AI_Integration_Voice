import type { ReactNode } from 'react';
import type { ChatMessage } from '../types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
  audioSlot?: ReactNode;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function MessageBubble({ message, audioSlot }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <article
      className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#0b2472] text-sm text-sky-300 shadow-sm"
        >
          🤖
        </div>
      )}

      <div
        className={`flex max-w-[82%] flex-col sm:max-w-[75%] ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs sm:text-[15px] ${
            isUser
              ? 'rounded-tr-sm bg-[#c7ddff] text-[#0b1a44]'
              : 'rounded-tl-sm bg-[#eef2fa] text-[#0f1c3f]'
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
          {!isUser && audioSlot && <div className="mt-2.5">{audioSlot}</div>}
        </div>
        <span className="mt-1 text-[11px] text-slate-500">
          {formatTime(message.createdAt)}
        </span>
      </div>

      {isUser && (
        <div
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-600 text-sm text-white shadow-sm"
        >
          👤
        </div>
      )}
    </article>
  );
}
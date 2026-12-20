import type { ConversationSession } from '../types/chat';
import type { Translations } from '../utils/i18n';

interface HistorySidebarProps {
  sessions: ConversationSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
  t: Translations;
}

export function HistorySidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  isOpen,
  onClose,
  t,
}: HistorySidebarProps) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-slate-950/50 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label={t.historyTitle}
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-gradient-to-b from-[#02175d] via-[#03154b] to-[#1d1466] p-4 text-white transition-transform duration-200 md:static md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold leading-tight">{t.appTitle}</h2>
            <p className="text-xs italic text-blue-200">Speak • Ask • Get Answer</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeMenu}
            className="rounded-lg bg-white/10 px-2.5 py-1 text-sm text-white md:hidden"
          >
            ✕
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="mb-4 w-full cursor-pointer rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/30 transition hover:from-blue-500 hover:to-blue-400"
        >
          + {t.newChat}
        </button>

        <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-blue-200/80">
          {t.historyTitle}
        </h3>

        <nav className="flex-1 space-y-1.5 overflow-y-auto">
          {sessions.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-blue-200/70">
              {t.noHistory}
            </p>
          ) : (
            sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              const title = session.title || t.untitled;

              return (
                <div
                  key={session.id}
                  className={`flex items-center rounded-xl transition ${
                    isActive
                      ? 'bg-blue-600/80 text-white shadow-sm'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSession(session.id);
                      onClose();
                    }}
                    className="flex-1 cursor-pointer truncate px-3 py-2.5 text-left text-sm font-medium"
                  >
                    {title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(session.id)}
                    aria-label={`${t.deleteChat}: ${title}`}
                    title={t.deleteChat}
                    className="cursor-pointer px-2.5 py-2 text-xs text-blue-200 hover:text-red-300"
                  >
                    🗑
                  </button>
                </div>
              );
            })
          )}
        </nav>

        <div className="mt-4 border-t border-white/10 pt-3 text-center text-xs text-blue-200/80">
          Smart AI for a Smarter Tomorrow
        </div>
      </aside>
    </>
  );
}
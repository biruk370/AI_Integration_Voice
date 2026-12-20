import { useState } from 'react';
import type { ChatMessage, ConversationSession, Language } from './types/chat';
import { getTranslations } from './utils/i18n';
import { HistorySidebar } from './components/HistorySidebar';
import { LanguageSelector } from './components/LanguageSelector';
import { ChatWindow } from './components/ChatWindow';
import { MessageInput } from './components/MessageInput';

export function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessions, setSessions] = useState<ConversationSession[]>([
    { id: 'session-1', title: 'Tell me about Ethiopia' },
  ]);
  const [activeSessionId, setActiveSessionId] = useState('session-1');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const t = getTranslations(language);

  const handleSend = (text: string) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      language,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newMsg]);
    // Developer 1 integrates backend POST /api/chat here
  };

  const handleNewChat = () => {
    const newId = `session-${Date.now()}`;
    setSessions((prev) => [{ id: newId, title: t.untitled }, ...prev]);
    setActiveSessionId(newId);
    setMessages([]);
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (id === activeSessionId) setMessages([]);
  };

  return (
    <div className="flex min-h-dvh">
      <HistorySidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        t={t}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-4 p-3 sm:p-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t.openMenu}
              className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-sm shadow-xs md:hidden"
            >
              ☰
            </button>
            <div>
              <h1 className="text-xl font-bold text-[#0b1a44] sm:text-2xl">
                {t.greeting}
              </h1>
              <p className="text-xs text-slate-600 sm:text-sm">{t.subGreeting}</p>
            </div>
          </div>

          <LanguageSelector
            language={language}
            onChange={setLanguage}
            label={t.languageLabel}
          />
        </header>

        <main className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
          {/* Developer 1's Voice Interaction panel mounts here */}
          <div className="hidden rounded-2xl border border-dashed border-blue-200 bg-white/50 p-6 text-center text-sm text-slate-500 lg:flex lg:items-center lg:justify-center">
            Developer 1 Voice Panel Slot
          </div>

          <ChatWindow
            messages={messages}
            voiceState="idle"
            onClearChat={() => setMessages([])}
            t={t}
            inputSlot={
              <MessageInput
                onSend={handleSend}
                t={t}
                // Developer 1 passes <MicButton /> into micSlot here
              />
            }
          />
        </main>
      </div>
    </div>
  );
}

export default App;
import { useEffect, useRef, useState } from "react";
import {
  checkHealth,
  sendChatMessage,
  type SupportedLanguage,
} from "../api/client";
import { LanguageSelector } from "../components/LanguageSelector";
import { Sidebar, type NavTab } from "../components/Sidebar";

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  time: string;
  hasAudio?: boolean;
}

const QUICK_SUGGESTIONS = [
  "Tell me about Ethiopia",
  "What is AI?",
  "የኢትዮጵያ ስለሰዎች ይወራል?",
  "Weather today",
];

const WAVE_BARS = [
  22, 38, 62, 46, 86, 58, 96, 52, 78, 42, 90, 56, 70, 44, 60, 34, 48, 24,
];

function nowTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function Dashboard() {
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [language, setLanguage] = useState<SupportedLanguage>("en-US");
  const [isOnline, setIsOnline] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "user",
      text: "Tell me about Ethiopia",
      time: "10:24 AM",
    },
    {
      id: "2",
      sender: "assistant",
      text: "Ethiopia is a beautiful country in Africa, known for its rich history, unique culture, and stunning landscapes. It is also the land of coffee. 🇪🇹",
      time: "10:24 AM",
      hasAudio: true,
    },
    {
      id: "3",
      sender: "user",
      text: "ኢትዮጵያ ስለሰዎች ይወራል?",
      time: "10:26 AM",
    },
    {
      id: "4",
      sender: "assistant",
      text: "ኢትዮጵያ በታሪክ፣ ባህል፣ በተፈጥሮ ውበት የታወቀች አገር ናት፡፡ ክቡር ሀገር ትባላለች፡፡ 🇪🇹",
      time: "10:26 AM",
      hasAudio: true,
    },
  ]);

  useEffect(() => {
    let active = true;
    checkHealth()
      .then(() => active && setIsOnline(true))
      .catch(() => active && setIsOnline(false));
    return () => {
      active = false;
    };
  }, []);

  async function handleSend(textOverride?: string) {
    const text = (textOverride ?? inputText).trim();
    if (!text || isSending) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      sender: "user",
      text,
      time: nowTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInputText("");
    setIsSending(true);

    try {
      const res = await sendChatMessage({
        session_id: sessionId,
        language,
        message: text,
      });
      setSessionId(res.session_id);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          sender: "assistant",
          text: res.reply,
          time: nowTime(),
          hasAudio: true,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          sender: "assistant",
          text:
            language === "am-ET"
              ? "Backend ገና አልተገናኘም። FastAPI server ሲጀምር እንደገና ይሞክሩ።"
              : "Backend is not connected yet. Start FastAPI and try again.",
          time: nowTime(),
          hasAudio: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="min-h-screen p-2.5 sm:p-4 md:p-5 bg-gradient-to-br from-[#dceaff] via-[#f0f6ff] to-[#d5e6ff]">
      <div className="max-w-[1400px] mx-auto bg-white/85 backdrop-blur-md rounded-3xl md:rounded-[28px] shadow-2xl border border-white p-3 md:p-5 flex flex-col lg:flex-row gap-5">
            <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onNewChat={() => {
          setMessages([]);
          setSessionId(undefined);
        }}
        onLogout={() => {
          console.log("User logged out");
        }}
      />

        <div className="flex-1 flex flex-col gap-4 min-w-0">
          {/* Top Header */}
          <header className="flex flex-wrap items-center justify-between gap-3 px-1 py-1">
            <div className="flex items-center gap-3">
              {/* Mobile Hamburger Menu Button */}
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden w-10 h-10 rounded-xl bg-gradient-to-br from-[#0b2672] to-[#1e60e8] text-white flex items-center justify-center shadow-md cursor-pointer"
                aria-label="Open menu"
              >
                ☰
              </button>

              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Hello, Devo!
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  I am your AI Assistant. How can I help you today?
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <LanguageSelector value={language} onChange={setLanguage} />
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold border ${
                  isOnline
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isOnline ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                {isOnline ? "Online" : "Offline"}
              </span>
            </div>
          </header>

          {/* Main 2-Column Workspace */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 flex-1">
            {/* Left: Voice Interaction (Reference Gradient) */}
            <section className="xl:col-span-5 flex flex-col gap-4">
              <div
                className="rounded-3xl p-6 shadow-xl border border-blue-200/70 flex flex-col items-center justify-between gap-5"
                style={{
                  background:
                    "linear-gradient(180deg, #0b2d8a 0%, #1b5ee0 38%, #69a7fb 74%, #e8f2ff 100%)",
                }}
              >
                <div className="w-full flex items-center gap-3 text-white">
                  <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-xl">
                    🎙️
                  </div>
                  <div>
                    <h2 className="font-bold text-lg leading-tight">
                      Voice Interaction
                    </h2>
                    <p className="text-xs text-blue-100">
                      Click the microphone and speak...
                    </p>
                  </div>
                </div>

                {/* Waveform */}
                <div className="w-full h-24 flex items-center justify-center gap-1.5 px-2">
                  {WAVE_BARS.map((h, i) => (
                    <span
                      key={i}
                      style={{
                        height: `${isRecording ? Math.min(100, h + 12) : h}%`,
                      }}
                      className={`w-1.5 rounded-full transition-all duration-300 ${
                        isRecording
                          ? "bg-cyan-200 shadow-[0_0_8px_rgba(165,243,252,0.9)] animate-pulse"
                          : "bg-sky-200/85"
                      }`}
                    />
                  ))}
                </div>

                {/* Big Mic Button */}
                <button
                  type="button"
                  onClick={() => setIsRecording((r) => !r)}
                  className={`w-28 h-28 rounded-full flex items-center justify-center text-4xl text-white transition transform hover:scale-105 cursor-pointer ${
                    isRecording
                      ? "bg-gradient-to-b from-rose-400 to-rose-600 ring-8 ring-rose-300/45 shadow-[0_0_35px_rgba(244,63,94,0.65)]"
                      : "bg-gradient-to-b from-[#39b6ff] via-[#1c72ff] to-[#0a3ec2] ring-8 ring-white/35 shadow-[0_12px_35px_rgba(10,62,194,0.55)]"
                  }`}
                  aria-label="Toggle microphone"
                >
                  🎤
                </button>

                <div className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-sm px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      isRecording ? "bg-rose-500 animate-ping" : "bg-emerald-500"
                    }`}
                  />
                  {isRecording ? "Listening..." : "Ready to listen"}
                </div>

                <div className="w-full grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsRecording(true)}
                    className="rounded-xl bg-gradient-to-r from-[#0e42c6] to-[#2c7eff] hover:brightness-110 text-white font-semibold py-2.5 px-3 text-sm shadow-md transition cursor-pointer"
                  >
                    🎙️ Start Recording
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRecording(false)}
                    className="rounded-xl bg-white/90 hover:bg-white text-slate-700 font-semibold py-2.5 px-3 text-sm border border-blue-100 shadow-sm transition cursor-pointer"
                  >
                    ■ Stop
                  </button>
                </div>
              </div>

              {/* Quick Action Tiles */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => inputRef.current?.focus()}
                  className="rounded-2xl bg-gradient-to-b from-white to-blue-50/70 border border-blue-100 p-3.5 shadow-sm hover:border-blue-300 transition flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center text-sm shadow-sm">
                    💬
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    Type Text
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setLanguage((l) => (l === "en-US" ? "am-ET" : "en-US"))
                  }
                  className="rounded-2xl bg-gradient-to-b from-white to-blue-50/70 border border-blue-100 p-3.5 shadow-sm hover:border-blue-300 transition flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-100 to-blue-100 text-blue-700 flex items-center justify-center text-sm">
                    🌐
                  </span>
                  <span className="text-xs font-semibold text-slate-700 text-center">
                    {language === "en-US" ? "Language : English" : "ቋንቋ : አማርኛ"}
                  </span>
                </button>

                <button
                  type="button"
                  className="rounded-2xl bg-gradient-to-b from-white to-blue-50/70 border border-blue-100 p-3.5 shadow-sm hover:border-blue-300 transition flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center text-sm shadow-sm">
                    🔊
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    Play Audio
                  </span>
                </button>
              </div>

              {/* Quick Suggestions */}
              <div className="rounded-2xl bg-white border border-blue-100 p-4 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-3">
                  <span className="text-amber-500">⚡</span>
                  <span>Quick Suggestions</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_SUGGESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-medium px-3.5 py-2 transition cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Right: Chat Conversation */}
            <section className="xl:col-span-7 rounded-3xl bg-white border border-blue-100 shadow-sm flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50/70">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center text-xs font-bold">
                    •••
                  </span>
                  <h2 className="font-bold text-slate-800">Chat Conversation</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setMessages([])}
                  className="rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition cursor-pointer"
                >
                  🗑️ Clear Chat
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[540px] bg-gradient-to-b from-white to-blue-50/30">
                {messages.map((m) =>
                  m.sender === "user" ? (
                    <div
                      key={m.id}
                      className="flex items-start justify-end gap-2.5"
                    >
                      <div className="max-w-[78%] flex flex-col items-end">
                        <div className="rounded-2xl rounded-tr-sm bg-[#dbeafe] text-slate-900 px-4 py-2.5 text-sm font-medium shadow-xs">
                          {m.text}
                        </div>
                        <span className="text-[11px] text-slate-400 mt-1">
                          {m.time}
                        </span>
                      </div>
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center shrink-0 text-sm">
                        👤
                      </div>
                    </div>
                  ) : (
                    <div key={m.id} className="flex items-start gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center shrink-0 text-lg">
                        🤖
                      </div>
                      <div className="max-w-[82%]">
                        <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200 p-4 shadow-xs space-y-3">
                          <p className="text-sm text-slate-800 leading-relaxed">
                            {m.text}
                          </p>
                          {m.hasAudio && (
                            <div className="flex items-center gap-3 pt-2 border-t border-slate-100 text-xs text-slate-500">
                              <button
                                type="button"
                                className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 cursor-pointer"
                                aria-label="Play reply audio"
                              >
                                ▶
                              </button>
                              <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                                <div className="w-1/3 h-full bg-blue-600 rounded-full" />
                              </div>
                              <span>0:00 / 0:08</span>
                              <span>🔊</span>
                              <span>⬇</span>
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 mt-1 block">
                          {m.time}
                        </span>
                      </div>
                    </div>
                  )
                )}
              </div>

              {/* Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="p-3.5 border-t border-slate-100 bg-white flex items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => setIsRecording((r) => !r)}
                  className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 hover:brightness-110 text-white flex items-center justify-center shrink-0 shadow cursor-pointer"
                  aria-label="Voice input"
                >
                  🎤
                </button>

                <div className="flex-1 flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 focus-within:border-blue-500 focus-within:bg-white">
                  <span className="text-slate-400 text-sm">📎</span>
                  <input
                    ref={inputRef}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={
                      language === "am-ET"
                        ? "መልእክትዎን ይጻፉ..."
                        : "Type your message..."
                    }
                    className="w-full bg-transparent text-sm text-slate-800 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSending}
                  className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 hover:brightness-110 disabled:opacity-50 text-white flex items-center justify-center shrink-0 shadow cursor-pointer"
                  aria-label="Send message"
                >
                  ➤
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useEffect, useRef, useState } from "react";
import {
  checkHealth,
  getConversation,
  listConversations,
  sendChatMessage,
  synthesizeSpeech,
  transcribeAudio,
  type SupportedLanguage,
} from "../api/client";
import { LanguageSelector } from "../components/LanguageSelector";
import { Sidebar, type NavTab, type RecentChatItem } from "../components/Sidebar";

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  time: string;
  language: SupportedLanguage;
  hasAudio?: boolean;
}

const QUICK_SUGGESTIONS = [
  "Tell me about Ethiopia",
  "What is AI?",
  "ስለ ኢትዮጵያ ንገረኝ",
  "Weather today",
];

const WAVE_BARS = [
  22, 38, 62, 46, 86, 58, 96, 52, 78, 42, 90, 56, 70, 44, 60, 34, 48, 24,
];

function formatTime(iso?: string) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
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
  const [recentChats, setRecentChats] = useState<RecentChatItem[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  async function refreshHistory() {
    try {
      const sessions = await listConversations();
      setRecentChats(
        sessions.map((s) => ({ id: s.session_id, title: s.title }))
      );
    } catch {
      // DB repository may return 503 until Developer 2 implements it
    }
  }

  useEffect(() => {
    let active = true;
    checkHealth()
      .then(() => {
        if (!active) return;
        setIsOnline(true);
        refreshHistory();
      })
      .catch(() => active && setIsOnline(false));

    return () => {
      active = false;
      stopPlayback();
    };
  }, []);

  function stopPlayback() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setPlayingId(null);
  }

  async function playAudioForMessage(msg: Message) {
    if (playingId === msg.id) {
      stopPlayback();
      return;
    }
    stopPlayback();
    setStatusError(null);
    setPlayingId(msg.id);

    try {
      const blob = await synthesizeSpeech({
        text: msg.text,
        language: msg.language,
      });
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => stopPlayback();
      audio.onerror = () => stopPlayback();
      await audio.play();
    } catch (err) {
      stopPlayback();
      setStatusError(err instanceof Error ? err.message : "Audio playback failed.");
    }
  }

  async function downloadAudioForMessage(msg: Message) {
    setStatusError(null);
    try {
      const blob = await synthesizeSpeech({
        text: msg.text,
        language: msg.language,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `reply-${msg.id}.mp3`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "Audio download failed.");
    }
  }

  async function startRecording() {
    if (isRecording) return;
    stopPlayback();
    setStatusError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setIsSending(true);
        try {
          const stt = await transcribeAudio(blob, language);
          if (stt.transcript.trim()) {
            await handleSend(stt.transcript);
          } else {
            setStatusError("No speech detected. Please try again.");
          }
        } catch (err) {
          setStatusError(err instanceof Error ? err.message : "Speech-to-Text failed.");
        } finally {
          setIsSending(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setStatusError("Microphone permission denied or unavailable.");
      setIsRecording(false);
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }

  async function handleSelectChat(chatId: string) {
    setStatusError(null);
    stopPlayback();
    try {
      const detail = await getConversation(chatId);
      setSessionId(detail.session_id);
      setMessages(
        detail.messages.map((m) => ({
          id: m.id,
          sender: m.role,
          text: m.content,
          time: formatTime(m.created_at),
          language: m.language,
          hasAudio: m.role === "assistant",
        }))
      );
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "Could not load conversation.");
    }
  }

  async function handleSend(textOverride?: string) {
    const text = (textOverride ?? inputText).trim();
    if (!text || isSending) return;

    setStatusError(null);
    const userMsg: Message = {
      id: crypto.randomUUID(),
      sender: "user",
      text,
      time: formatTime(),
      language,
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

      const assistantMsg: Message = {
        id: res.message_id || crypto.randomUUID(),
        sender: "assistant",
        text: res.reply,
        time: formatTime(res.created_at),
        language: res.language,
        hasAudio: true,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      refreshHistory();
      await playAudioForMessage(assistantMsg);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Backend is not connected yet. Start FastAPI and try again.";
      setStatusError(message);
    } finally {
      setIsSending(false);
    }
  }

  const lastAssistantMsg = [...messages].reverse().find((m) => m.sender === "assistant");

  return (
    <div className="min-h-screen p-2.5 sm:p-4 md:p-5 bg-gradient-to-br from-[#dceaff] via-[#f0f6ff] to-[#d5e6ff]">
      <div className="max-w-[1400px] mx-auto bg-white/85 backdrop-blur-md rounded-3xl md:rounded-[28px] shadow-2xl border border-white p-3 md:p-5 flex flex-col lg:flex-row gap-5">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          recentChats={recentChats}
          activeChatId={sessionId}
          onSelectChat={handleSelectChat}
          onNewChat={() => {
            stopPlayback();
            setMessages([]);
            setSessionId(undefined);
            setStatusError(null);
          }}
        />

        <div className="flex-1 flex flex-col gap-4 min-w-0">
          {/* Top Header */}
          <header className="flex flex-wrap items-center justify-between gap-3 px-1 py-1">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-bold cursor-pointer"
                aria-label="Open menu"
              >
                ☰
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900">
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
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold ${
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
            {/* Left: Voice Interaction */}
            <section className="xl:col-span-5 flex flex-col gap-4">
              <div
                className="rounded-3xl p-6 shadow-xl border border-blue-200/70 flex flex-col items-center gap-5"
                style={{
                  background:
                    "linear-gradient(180deg, #0b2d8a 0%, #1b5ee0 38%, #63a4ff 78%, #dbeafe 100%)",
                }}
              >
                <div className="w-full flex items-center gap-3 text-white">
                  <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-xl">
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
                <div className="w-full h-24 flex items-center justify-center gap-1.5">
                  {WAVE_BARS.map((h, i) => (
                    <span
                      key={i}
                      style={{ height: `${isRecording ? Math.min(100, h + 12) : h}%` }}
                      className={`w-1.5 rounded-full transition-all duration-300 ${
                        isRecording ? "bg-white animate-pulse" : "bg-sky-200/75"
                      }`}
                    />
                  ))}
                </div>

                {/* Big Mic Button */}
                <button
                  type="button"
                  onClick={() => (isRecording ? stopRecording() : startRecording())}
                  className={`w-28 h-28 rounded-full flex items-center justify-center text-4xl text-white border-4 border-white/80 shadow-xl transition cursor-pointer ${
                    isRecording
                      ? "bg-gradient-to-b from-rose-400 to-rose-600 animate-pulse"
                      : "bg-gradient-to-b from-[#39b6ff] via-[#1c72f3] to-[#0c3eb3] hover:scale-105"
                  }`}
                  aria-label="Toggle microphone"
                >
                  {isRecording ? "■" : "🎤"}
                </button>

                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-xs font-semibold text-slate-800 shadow">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      isRecording ? "bg-rose-500 animate-ping" : "bg-emerald-500"
                    }`}
                  />
                  {isRecording ? "Listening..." : isSending ? "Thinking..." : "Ready to listen"}
                </div>

                <div className="w-full grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={startRecording}
                    disabled={isRecording || isSending}
                    className="rounded-xl bg-gradient-to-r from-[#0d4ed8] to-[#2563eb] text-white py-2.5 text-sm font-semibold shadow cursor-pointer disabled:opacity-50"
                  >
                    🎙 Start Recording
                  </button>
                  <button
                    type="button"
                    onClick={stopRecording}
                    disabled={!isRecording}
                    className="rounded-xl bg-white/90 hover:bg-white text-slate-800 py-2.5 text-sm font-semibold shadow cursor-pointer disabled:opacity-50"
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
                  className="rounded-2xl bg-gradient-to-b from-white to-blue-50 border border-blue-100 p-3 flex flex-col items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <span className="text-lg">💬</span>
                  <span className="text-xs font-semibold text-slate-700">Type Text</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage((l) => (l === "en-US" ? "am-ET" : "en-US"))}
                  className="rounded-2xl bg-gradient-to-b from-white to-blue-50 border border-blue-100 p-3 flex flex-col items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <span className="text-lg">🌐</span>
                  <span className="text-xs font-semibold text-slate-700">
                    {language === "en-US" ? "English" : "አማርኛ"}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!lastAssistantMsg}
                  onClick={() => lastAssistantMsg && playAudioForMessage(lastAssistantMsg)}
                  className="rounded-2xl bg-gradient-to-b from-white to-blue-50 border border-blue-100 p-3 flex flex-col items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-45"
                >
                  <span className="text-lg">🔊</span>
                  <span className="text-xs font-semibold text-slate-700">Play Audio</span>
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
                  onClick={() => {
                    stopPlayback();
                    setMessages([]);
                  }}
                  className="rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition cursor-pointer"
                >
                  🗑️ Clear Chat
                </button>
              </div>

              {statusError && (
                <div
                  role="alert"
                  className="mx-5 mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800"
                >
                  {statusError}
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[540px] bg-gradient-to-b from-white to-blue-50/30">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center py-16 text-slate-400 text-sm text-center">
                    <span className="text-4xl mb-2">🤖</span>
                    <p>
                      {language === "am-ET"
                        ? "በድምፅ ወይም በጽሑፍ ውይይት ይጀምሩ።"
                        : "Start speaking or type a message below."}
                    </p>
                  </div>
                ) : (
                  messages.map((m) =>
                    m.sender === "user" ? (
                      <div key={m.id} className="flex items-start justify-end gap-2.5">
                        <div className="max-w-[78%] flex flex-col items-end">
                          <div className="rounded-2xl rounded-tr-sm bg-[#dbeafe] text-slate-900 px-4 py-2.5 text-sm font-medium shadow-xs">
                            {m.text}
                          </div>
                          <span className="text-[11px] text-slate-400 mt-1">{m.time}</span>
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
                                  onClick={() => playAudioForMessage(m)}
                                  className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 cursor-pointer"
                                  aria-label="Play reply audio"
                                >
                                  {playingId === m.id ? "■" : "▶"}
                                </button>
                                <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                                  <div
                                    className={`h-full bg-blue-600 rounded-full ${
                                      playingId === m.id ? "w-2/3 animate-pulse" : "w-0"
                                    }`}
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => downloadAudioForMessage(m)}
                                  className="hover:text-blue-600 cursor-pointer"
                                  aria-label="Download reply audio"
                                >
                                  ⬇
                                </button>
                              </div>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 mt-1 block">
                            {m.time}
                          </span>
                        </div>
                      </div>
                    )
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
                  onClick={() => (isRecording ? stopRecording() : startRecording())}
                  className={`w-11 h-11 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                    isRecording
                      ? "bg-rose-500 animate-pulse"
                      : "bg-gradient-to-br from-blue-500 to-blue-700 hover:brightness-110"
                  }`}
                  aria-label="Voice input"
                >
                  {isRecording ? "■" : "🎤"}
                </button>

                <div className="flex-1 flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 focus-within:border-blue-500 focus-within:bg-white">
                  <span className="text-slate-400 text-sm">📎</span>
                  <input
                    ref={inputRef}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={
                      language === "am-ET" ? "መልእክትዎን ይጻፉ..." : "Type your message..."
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
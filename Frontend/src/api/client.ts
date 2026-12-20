const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/$/, "");

export type SupportedLanguage = "en-US" | "am-ET";

export interface HealthResponse {
  status: string;
  service: string;
  environment?: string;
}

export interface ChatResponse {
  session_id: string;
  message_id: string;
  language: SupportedLanguage;
  reply: string;
  created_at: string;
}

export interface STTResponse {
  transcript: string;
  language: SupportedLanguage;
}

export interface ConversationSummary {
  session_id: string;
  title: string;
  updated_at: string;
}

export interface MessageRecord {
  id: string;
  session_id: string;
  role: "user" | "assistant";
  content: string;
  language: SupportedLanguage;
  created_at: string;
}

export interface ConversationDetail {
  session_id: string;
  messages: MessageRecord[];
}

async function readErrorDetail(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.json();
    if (data && typeof data.detail === "string") return data.detail;
  } catch {
    // ignore non-JSON error body
  }
  return `${fallback} (${response.status})`;
}

export async function checkHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/health`);
  if (!response.ok) {
    throw new Error(await readErrorDetail(response, "Health check failed"));
  }
  return response.json();
}

export async function sendChatMessage(payload: {
  session_id?: string;
  language: SupportedLanguage;
  message: string;
}): Promise<ChatResponse> {
  const body: Record<string, unknown> = {
    language: payload.language,
    message: payload.message,
  };
  if (payload.session_id) body.session_id = payload.session_id;

  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(await readErrorDetail(response, "Chat request failed"));
  }
  return response.json();
}

export async function transcribeAudio(
  audioBlob: Blob,
  language: SupportedLanguage
): Promise<STTResponse> {
  const formData = new FormData();
  formData.append("audio", audioBlob, "recording.webm");
  formData.append("language", language);

  const response = await fetch(`${API_BASE_URL}/api/stt`, {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    throw new Error(await readErrorDetail(response, "Speech-to-Text failed"));
  }
  return response.json();
}

export async function synthesizeSpeech(payload: {
  text: string;
  language: SupportedLanguage;
}): Promise<Blob> {
  const response = await fetch(`${API_BASE_URL}/api/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await readErrorDetail(response, "Text-to-Speech failed"));
  }
  return response.blob();
}

export async function listConversations(): Promise<ConversationSummary[]> {
  const response = await fetch(`${API_BASE_URL}/api/conversations`);
  if (!response.ok) {
    throw new Error(await readErrorDetail(response, "Failed to load conversations"));
  }
  return response.json();
}

export async function getConversation(sessionId: string): Promise<ConversationDetail> {
  const response = await fetch(
    `${API_BASE_URL}/api/conversations/${encodeURIComponent(sessionId)}`
  );
  if (!response.ok) {
    throw new Error(await readErrorDetail(response, "Failed to load conversation"));
  }
  return response.json();
}

export async function deleteConversation(sessionId: string): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/conversations/${encodeURIComponent(sessionId)}`,
    { method: "DELETE" }
  );
  if (!response.ok) {
    throw new Error(await readErrorDetail(response, "Failed to delete conversation"));
  }
}
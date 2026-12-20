export type Language = 'en' | 'am';

export type MessageRole = 'user' | 'assistant';

export type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  language: Language;
  createdAt: string;
}

export interface ConversationSession {
  id: string;
  title: string;
  updatedAt?: string;
}
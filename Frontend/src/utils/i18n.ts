import type { Language } from '../types/chat';

export interface Translations {
  appTitle: string;
  greeting: string;
  subGreeting: string;
  chatTitle: string;
  clearChat: string;
  historyTitle: string;
  newChat: string;
  noHistory: string;
  deleteChat: string;
  placeholder: string;
  send: string;
  thinking: string;
  emptyChat: string;
  openMenu: string;
  closeMenu: string;
  untitled: string;
  languageLabel: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appTitle: 'AI Voice Assistant',
    greeting: 'Hello, Devo!',
    subGreeting: 'I am your AI Assistant. How can I help you today?',
    chatTitle: 'Chat Conversation',
    clearChat: 'Clear Chat',
    historyTitle: 'Chat History',
    newChat: 'New Chat',
    noHistory: 'No conversations yet.',
    deleteChat: 'Delete conversation',
    placeholder: 'Type your message...',
    send: 'Send',
    thinking: 'Thinking...',
    emptyChat: 'Start a conversation by typing or using the microphone.',
    openMenu: 'Open history menu',
    closeMenu: 'Close history menu',
    untitled: 'New Conversation',
    languageLabel: 'Language',
  },
  am: {
    appTitle: 'የድምፅ AI ረዳት',
    greeting: 'ሰላም፣ ዴቮ!',
    subGreeting: 'እኔ የእርስዎ AI ረዳት ነኝ። ዛሬ በምን ልርዳዎት?',
    chatTitle: 'ውይይት',
    clearChat: 'ውይይት አጽዳ',
    historyTitle: 'የውይይት ታሪክ',
    newChat: 'አዲስ ውይይት',
    noHistory: 'እስካሁን ምንም ውይይት የለም።',
    deleteChat: 'ውይይት ሰርዝ',
    placeholder: 'መልዕክትዎን ይጻፉ...',
    send: 'ላክ',
    thinking: 'በማሰብ ላይ...',
    emptyChat: 'በጽሑፍ ወይም በድምፅ ውይይት ይጀምሩ።',
    openMenu: 'የታሪክ ምናሌ ክፈት',
    closeMenu: 'የታሪክ ምናሌ ዝጋ',
    untitled: 'አዲስ ውይይት',
    languageLabel: 'ቋንቋ',
  },
};

export function getTranslations(language: Language): Translations {
  return TRANSLATIONS[language];
}
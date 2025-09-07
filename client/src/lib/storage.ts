// Local storage utilities for client-side persistence
export class LocalStorageService {
  private prefix = 'auraai_';

  setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }

  getItem<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(this.prefix + key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Failed to read from localStorage:', error);
      return null;
    }
  }

  removeItem(key: string): void {
    try {
      localStorage.removeItem(this.prefix + key);
    } catch (error) {
      console.error('Failed to remove from localStorage:', error);
    }
  }

  clear(): void {
    try {
      Object.keys(localStorage)
        .filter(key => key.startsWith(this.prefix))
        .forEach(key => localStorage.removeItem(key));
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
    }
  }
}

export const localStorageService = new LocalStorageService();

// User preferences
export interface UserPreferences {
  userId: string;
  name: string;
  avatarStyle: string;
  voicePreference: 'male' | 'female' | 'neutral';
  darkMode: boolean;
}

export function saveUserPreferences(preferences: UserPreferences): void {
  localStorageService.setItem('user_preferences', preferences);
}

export function getUserPreferences(): UserPreferences | null {
  return localStorageService.getItem<UserPreferences>('user_preferences');
}

// Chat history (for offline viewing)
export interface ChatHistory {
  conversationId: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
  }>;
  lastUpdated: string;
}

export function saveChatHistory(conversationId: string, messages: any[]): void {
  const history: ChatHistory = {
    conversationId,
    messages: messages.map(msg => ({
      role: msg.role,
      content: msg.content,
      timestamp: msg.created_at
    })),
    lastUpdated: new Date().toISOString()
  };
  
  localStorageService.setItem(`chat_${conversationId}`, history);
}

export function getChatHistory(conversationId: string): ChatHistory | null {
  return localStorageService.getItem<ChatHistory>(`chat_${conversationId}`);
}

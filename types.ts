
export interface Message {
  id: string;
  timestamp: string;
  ip_address: string;
  receiver: string;
  sender: string;
  message: string;
  is_public: boolean;
  is_read: boolean;
  reply: string;
}

export interface Settings {
  [key: string]: string;
}

export interface SettingsContextType {
  settings: Settings;
  loading: boolean;
  error: string | null;
  refetchSettings: () => void;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
  error: string | null;
}

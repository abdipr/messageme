import type { Message, Settings } from '../types';

const APPSCRIPT_URL = process.env.VITE_APPSCRIPT_URL;

const fetchProxy = (window as any).aistudio?.proxy?.fetch || window.fetch;

async function apiRequest<T>(action: string, method: 'GET' | 'POST', params?: Record<string, any>): Promise<T> {
  if (!APPSCRIPT_URL) {
    throw new Error("VITE_APPSCRIPT_URL is not defined in your .env file.");
  }

  const url = new URL(APPSCRIPT_URL);
  let options: RequestInit = {
    method,
    redirect: 'follow',
  };

  if (method === 'GET') {
    url.searchParams.append('action', action);
    if (params) {
      for (const key in params) {
        url.searchParams.append(key, params[key]);
      }
    }
  } else { // POST
    options.headers = {
      'Content-Type': 'text/plain;charset=utf-8',
    };
    const body = {
      action,
      ...params,
    };
    options.body = JSON.stringify(body);
  }

  try {
    // IMPORTANT: Use the proxy fetch for all requests to work inside AI Studio
    const response = await fetchProxy(url.toString(), options);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }
    const data = await response.json();
    if (data.status === 'error') {
      throw new Error(data.message || 'An unknown API error occurred');
    }
    return data.data;
  } catch (error) {
    console.error(`API Error on action '${action}':`, error);
    throw error;
  }
}

// Public actions
export const getSettings = (): Promise<Settings> => apiRequest('getSettings', 'GET');
export const getPublicMessages = (page: number = 1): Promise<Message[]> => apiRequest('getPublicMessages', 'GET', { page });
export const sendMessage = async (messageData: Partial<Message>): Promise<any> => {
  let ip_address = 'unknown';
  try {
    const ipResponse = await fetchProxy('https://api.ipify.org?format=json');
    const ipData = await ipResponse.json();
    ip_address = ipData.ip;
  } catch (error) {
    console.warn("Could not fetch client IP address:", error);
  }
  
  const fullMessageData = { ...messageData, ip_address, receiver: 'default' };
  return apiRequest('addMessage', 'POST', { data: fullMessageData });
};

// Admin actions
const getAdminPassword = () => {
    // This is insecure for production, no JWT
    return localStorage.getItem('admin_password_for_api');
}

export const adminLogin = async (password: string): Promise<boolean> => {
    const result: { success: boolean } = await apiRequest('login', 'POST', { password });
    if(result.success) {
      // Temporarily store password for subsequent API calls.
      localStorage.setItem('admin_password_for_api', password);
    }
    return result.success;
};

export const getAllMessages = (): Promise<Message[]> => apiRequest('getAllMessages', 'POST', { password: getAdminPassword() });
export const getStats = (): Promise<{ total: number; public: number; unread: number }> => apiRequest('getStats', 'POST', { password: getAdminPassword() });
export const updateMessage = (id: string, updates: Partial<Message>): Promise<any> => apiRequest('updateMessage', 'POST', { password: getAdminPassword(), id, updates });
export const updateSettings = (newSettings: Settings): Promise<any> => apiRequest('updateSettings', 'POST', { password: getAdminPassword(), settings: newSettings });
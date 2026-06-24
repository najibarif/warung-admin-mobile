import { create } from 'zustand';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_URL } from '@/constants/api';

axios.defaults.headers.common['Accept'] = 'application/json';
axios.defaults.headers.common['Content-Type'] = 'application/json';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthReady: boolean;
  error: string | null;
  themeMode: 'light' | 'dark';
  toggleTheme: () => void;
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useStore = create<AuthState>((set: any, get: any) => ({
  user: null,
  token: null,
  isLoading: false,
  isAuthReady: false,
  error: null,
  themeMode: 'light',

  toggleTheme: () => set((state: AuthState) => ({ themeMode: state.themeMode === 'light' ? 'dark' : 'light' })),

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password }, { timeout: 10000 });
      const { user, token } = response.data;
      
      if (user.role !== 'admin') {
        set({ error: 'Akses ditolak. Akun bukan admin.', isLoading: false });
        return false;
      }

      await AsyncStorage.setItem('admin_token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      set({ user, token, isLoading: false });
      return true;
    } catch (err: any) {
      set({ 
        error: err.response?.data?.message || 'Email atau password salah', 
        isLoading: false 
      });
      return false;
    }
  },

  logout: async () => {
    try {
      const token = get().token;
      if (token) {
        await axios.post(`${API_URL}/logout`, {}, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 8000,
        });
      }
    } catch { /* logout error ignored */ }
    await AsyncStorage.removeItem('admin_token');
    delete axios.defaults.headers.common['Authorization'];
    set({ user: null, token: null });
  },

  checkAuth: async () => {
    const token = await AsyncStorage.getItem('admin_token');
    if (!token) {
      set({ isAuthReady: true });
      return;
    }
    
    try {
      const response = await axios.get(`${API_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      const user = response.data;
      if (user.role !== 'admin') {
        get().logout();
        set({ isAuthReady: true });
        return;
      }
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      set({ user, token, isAuthReady: true });
    } catch (err) {
      await AsyncStorage.removeItem('admin_token');
      set({ user: null, token: null, isAuthReady: true });
    }
  }
}));

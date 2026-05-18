import { create } from 'zustand';
import { authApi } from '@services/auth.service';

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  roles: string[];
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, firstName?: string, lastName?: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    const response = await authApi.login(email, password);
    const { user, accessToken } = response.data;
    
    localStorage.setItem('accessToken', accessToken);
    set({
      user,
      accessToken,
      isAuthenticated: true,
    });
  },

  register: async (email: string, password: string, firstName?: string, lastName?: string) => {
    await authApi.register(email, password, firstName, lastName);
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
    });
  },

  updateUser: (userData: Partial<User>) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...userData } : null,
    }));
  },
}));

// 初始化时从 localStorage 恢复 token
const savedToken = localStorage.getItem('accessToken');
if (savedToken) {
  // TODO: 验证 token 有效性并恢复用户信息
  useAuthStore.setState({
    accessToken: savedToken,
    isAuthenticated: true,
  });
}

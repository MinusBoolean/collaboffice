import apiClient from './api.client';

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    roles: string[];
  };
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post<any, { data: LoginResponse }>('/auth/login', {
      email,
      password,
    });
    return response;
  },

  register: async (email: string, password: string, firstName?: string, lastName?: string) => {
    const response = await apiClient.post('/auth/register', {
      email,
      password,
      firstName,
      lastName,
    });
    return response;
  },

  refreshToken: async (refreshToken: string) => {
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    return response;
  },

  verifyEmail: async (code: string, email: string) => {
    const response = await apiClient.post('/auth/verify-email', { code, email });
    return response;
  },

  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    return response;
  },
};

import apiClient from './api.client';

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  status: string;
  roles: Array<{ id: string; name: string }>;
  departments: Array<{ id: string; name: string; code: string }>;
  createdAt: string;
  updatedAt?: string;
}

export interface UserQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  roleId?: string;
  departmentId?: string;
}

export const userService = {
  findAll: async (params?: UserQueryParams) => {
    const response = await apiClient.get<any, { data: { users: User[]; total: number } }>('/users', { params });
    return response;
  },

  findById: async (id: string) => {
    const response = await apiClient.get(`/users/${id}`);
    return response;
  },

  create: async (data: { email: string; password: string; firstName: string; lastName: string; roleIds?: string[]; departmentIds?: string[] }) => {
    const response = await apiClient.post('/users', data);
    return response;
  },

  update: async (id: string, data: Partial<User>) => {
    const response = await apiClient.put(`/users/${id}`, data);
    return response;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/users/${id}`);
    return response;
  },
};

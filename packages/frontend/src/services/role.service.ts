import apiClient from './api.client';

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PermissionModule {
  module: string;
  label: string;
  actions: string[];
}

export const roleService = {
  findAll: async () => {
    const response = await apiClient.get<any, { data: Role[] }>('/roles');
    return response;
  },

  findById: async (id: string) => {
    const response = await apiClient.get(`/roles/${id}`);
    return response;
  },

  getPermissions: async () => {
    const response = await apiClient.get<any, { data: PermissionModule[] }>('/roles/permissions');
    return response;
  },

  create: async (data: { name: string; description?: string; permissions?: string[] }) => {
    const response = await apiClient.post('/roles', data);
    return response;
  },

  update: async (id: string, data: Partial<Role>) => {
    const response = await apiClient.put(`/roles/${id}`, data);
    return response;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/roles/${id}`);
    return response;
  },
};

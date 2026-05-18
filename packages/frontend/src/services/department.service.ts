import apiClient from './api.client';

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  level: number;
  parentId?: string;
  manager?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  children?: Department[];
  createdAt: string;
  updatedAt: string;
}

export const departmentService = {
  getTree: async () => {
    const response = await apiClient.get<any, { data: Department[] }>('/departments/tree');
    return response;
  },

  getAll: async () => {
    const response = await apiClient.get<any, { data: Array<{ id: string; name: string; code: string; level: number; parentId?: string }> >>('/departments/all');
    return response;
  },

  findById: async (id: string) => {
    const response = await apiClient.get(`/departments/${id}`);
    return response;
  },

  create: async (data: { name: string; code: string; description?: string; parentId?: string; managerId?: string; sortOrder?: number }) => {
    const response = await apiClient.post('/departments', data);
    return response;
  },

  update: async (id: string, data: Partial<Department>) => {
    const response = await apiClient.put(`/departments/${id}`, data);
    return response;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/departments/${id}`);
    return response;
  },
};

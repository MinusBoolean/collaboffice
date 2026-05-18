import apiClient from './api.client';

export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export const tagService = {
  findAll: async () => {
    const response = await apiClient.get<any, { data: Tag[] }>('/tags');
    return response;
  },

  create: async (name: string, color: string) => {
    const response = await apiClient.post('/tags', { name, color });
    return response;
  },

  update: async (id: string, data: Partial<Tag>) => {
    const response = await apiClient.put(`/tags/${id}`, data);
    return response;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/tags/${id}`);
    return response;
  },
};

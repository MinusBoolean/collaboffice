import apiClient from './api.client';

export interface Document {
  id: string;
  title: string;
  content: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  creator: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  category?: {
    id: string;
    name: string;
  };
  parent?: {
    id: string;
    title: string;
  };
  children?: Document[];
  versionCount?: number;
  favoriteCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentVersion {
  id: string;
  version: number;
  summary?: string;
  creator: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}

export const documentService = {
  getTree: async (categoryId?: string) => {
    const response = await apiClient.get<any, { data: Document[] }>('/documents/tree', {
      params: { categoryId },
    });
    return response;
  },

  findAll: async (params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    categoryId?: string;
    status?: string;
    creatorId?: string;
  }) => {
    const response = await apiClient.get<any, { data: { documents: Document[]; total: number } }>('/documents', { params });
    return response;
  },

  findById: async (id: string) => {
    const response = await apiClient.get(`/documents/${id}`);
    return response;
  },

  create: async (data: { title: string; content?: string; parentId?: string; categoryId?: string }) => {
    const response = await apiClient.post('/documents', data);
    return response;
  },

  update: async (id: string, data: { title?: string; content?: string; status?: string; categoryId?: string }) => {
    const response = await apiClient.put(`/documents/${id}`, data);
    return response;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/documents/${id}`);
    return response;
  },

  getVersions: async (documentId: string, version: number) => {
    const response = await apiClient.get(`/documents/${documentId}/versions`, { params: { version } });
    return response;
  },

  rollbackToVersion: async (documentId: string, versionId: string) => {
    const response = await apiClient.post(`/documents/${documentId}/versions/rollback`, { versionId });
    return response;
  },
};

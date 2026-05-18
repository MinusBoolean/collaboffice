import apiClient from './api.client';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate?: string;
  completedAt?: string;
  creator: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  assignee?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  tags: Array<{ id: string; name: string; color: string }>;
  commentCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskQueryParams {
  page?: number;
  pageSize?: number;
  status?: string;
  priority?: string;
  assigneeId?: string;
  creatorId?: string;
  search?: string;
  tagId?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
}

export const taskService = {
  findAll: async (params?: TaskQueryParams) => {
    const response = await apiClient.get<any, { data: { tasks: Task[]; total: number } }>('/tasks', { params });
    return response;
  },

  findById: async (id: string) => {
    const response = await apiClient.get(`/tasks/${id}`);
    return response;
  },

  getBoard: async () => {
    const response = await apiClient.get<any, { data: Record<string, Task[]> }>('/tasks/board');
    return response;
  },

  getStats: async () => {
    const response = await apiClient.get<any, { data: { todo: number; inProgress: number; review: number; done: number; overdue: number; total: number } }>('/tasks/stats');
    return response;
  },

  create: async (data: { title: string; description?: string; status?: string; priority?: string; dueDate?: string; assigneeId?: string; tagIds?: string[] }) => {
    const response = await apiClient.post('/tasks', data);
    return response;
  },

  update: async (id: string, data: Partial<Task>) => {
    const response = await apiClient.put(`/tasks/${id}`, data);
    return response;
  },

  assign: async (id: string, assigneeId: string) => {
    const response = await apiClient.post(`/tasks/${id}/assign`, { assigneeId });
    return response;
  },

  updateStatus: async (id: string, status: string, comment?: string) => {
    const response = await apiClient.post(`/tasks/${id}/status`, { status, comment });
    return response;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/tasks/${id}`);
    return response;
  },
};

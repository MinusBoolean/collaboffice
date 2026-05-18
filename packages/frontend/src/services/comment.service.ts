import apiClient from './api.client';

export interface Comment {
  id: string;
  content: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  parentId?: string;
  replies?: Comment[];
  createdAt: string;
  updatedAt?: string;
}

export const commentService = {
  findByTaskId: async (taskId: string) => {
    const response = await apiClient.get<any, { data: Comment[] }>(`/tasks/${taskId}/comments`);
    return response;
  },

  create: async (taskId: string, content: string, parentId?: string) => {
    const response = await apiClient.post(`/tasks/${taskId}/comments`, {
      taskId,
      content,
      parentId,
    });
    return response;
  },

  update: async (commentId: string, content: string) => {
    const response = await apiClient.put(`/tasks/comments/${commentId}`, { content });
    return response;
  },

  delete: async (commentId: string) => {
    const response = await apiClient.delete(`/tasks/comments/${commentId}`);
    return response;
  },
};

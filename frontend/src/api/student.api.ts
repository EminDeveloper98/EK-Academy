import { api } from '@/lib/api-client';
import type { ApiResponse } from '@/types';
import type { StudentLesson } from '@/types/student';

export const studentApi = {
  getLessons: async (status?: StudentLesson['status']) => {
    const response = await api.get<ApiResponse<StudentLesson[]>>('/student/lessons', {
      params: status ? { status } : undefined,
    });
    return response.data.data;
  },

  getFavorites: async () => {
    const response = await api.get<ApiResponse<unknown[]>>('/favorites');
    return response.data.data;
  },

  addFavorite: async (teacherId: string) => {
    const response = await api.post<ApiResponse<unknown>>(`/favorites/${teacherId}`);
    return response.data.data;
  },

  removeFavorite: async (teacherId: string) => {
    const response = await api.delete<ApiResponse<{ message: string }>>(`/favorites/${teacherId}`);
    return response.data.data;
  },

  getReviews: async () => {
    const response = await api.get<ApiResponse<unknown[]>>('/reviews/my');
    return response.data.data;
  },

  getConversations: async () => {
    const response = await api.get<ApiResponse<unknown[]>>('/messages/conversations');
    return response.data.data;
  },

  getConversationMessages: async (conversationId: string) => {
    const response = await api.get<ApiResponse<unknown[]>>(`/messages/conversations/${conversationId}`);
    return response.data.data;
  },

  sendMessage: async (recipientId: string, content: string) => {
    const response = await api.post<ApiResponse<unknown>>('/messages/send', { recipientId, content });
    return response.data.data;
  },
};

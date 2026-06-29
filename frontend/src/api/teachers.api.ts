import { api } from '@/lib/api-client';
import type {
  ApiResponse,
  TeachersResponse,
  TeacherListItem,
  TeacherDetail,
  PlatformStats,
} from '@/types';

export interface TeachersQuery {
  page?: number;
  limit?: number;
  search?: string;
  languageId?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'rating' | 'price' | 'reviews';
  sortOrder?: 'asc' | 'desc';
  featured?: boolean;
}

export const teachersApi = {
  getAll: async (query?: TeachersQuery) => {
    const res = await api.get<ApiResponse<TeachersResponse>>('/teachers', { params: query });
    return res.data.data;
  },

  getFeatured: async (limit = 6) => {
    const res = await api.get<ApiResponse<TeacherListItem[]>>('/teachers/featured', {
      params: { limit },
    });
    return res.data.data;
  },

  getBySlug: async (slug: string) => {
    const res = await api.get<ApiResponse<TeacherDetail>>(`/teachers/${slug}`);
    return res.data.data;
  },

  getStats: async () => {
    const res = await api.get<ApiResponse<PlatformStats>>('/teachers/stats');
    return res.data.data;
  },
};

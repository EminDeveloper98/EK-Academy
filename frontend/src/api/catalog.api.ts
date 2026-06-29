import { api } from '@/lib/api-client';
import type { ApiResponse, Language, Category, FeaturedReview } from '@/types';

export const languagesApi = {
  getAll: async () => {
    const res = await api.get<ApiResponse<Language[]>>('/languages');
    return res.data.data;
  },
};

export const categoriesApi = {
  getAll: async () => {
    const res = await api.get<ApiResponse<Category[]>>('/categories');
    return res.data.data;
  },
};

export const reviewsApi = {
  getFeatured: async (limit = 6) => {
    const res = await api.get<ApiResponse<FeaturedReview[]>>('/reviews/featured', {
      params: { limit },
    });
    return res.data.data;
  },
};

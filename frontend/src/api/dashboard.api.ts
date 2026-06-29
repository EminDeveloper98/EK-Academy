import { api } from '@/lib/api-client';
import type { ApiResponse, StudentDashboard, TeacherDashboard, AdminDashboard } from '@/types';

export const studentApi = {
  getDashboard: async () => {
    const res = await api.get<ApiResponse<StudentDashboard>>('/student/dashboard');
    return res.data.data;
  },

  getLessons: async (status?: string) => {
    const res = await api.get<ApiResponse<unknown[]>>('/student/lessons', { params: { status } });
    return res.data.data;
  },
};

export const teacherApi = {
  getDashboard: async () => {
    const res = await api.get<ApiResponse<TeacherDashboard>>('/teacher/dashboard');
    return res.data.data;
  },
};

export const adminApi = {
  getDashboard: async () => {
    const res = await api.get<ApiResponse<AdminDashboard>>('/admin/dashboard');
    return res.data.data;
  },

  getUsers: async (search?: string, role?: string) => {
    const res = await api.get<ApiResponse<AdminDashboard['recentUsers']>>('/admin/users', {
      params: { search, role },
    });
    return res.data.data;
  },

  getTeachers: async (approved?: boolean) => {
    const res = await api.get<ApiResponse<unknown[]>>('/admin/teachers', {
      params: { approved },
    });
    return res.data.data;
  },
};

export const bookingsApi = {
  create: async (data: {
    teacherId: string;
    startTime: string;
    endTime: string;
    message?: string;
  }) => {
    const res = await api.post<ApiResponse<unknown>>('/bookings', data);
    return res.data.data;
  },
};

export const usersApi = {
  getProfile: async () => {
    const res = await api.get<ApiResponse<unknown>>('/users/profile');
    return res.data.data;
  },
};

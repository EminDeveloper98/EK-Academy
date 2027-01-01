import { api } from '@/lib/api-client';
import type {
  ApiResponse,
  StudentDashboard,
  TeacherDashboard,
  AdminDashboard,
  TeacherProfile,
  TeacherScheduleInterval,
} from '@/types';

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

  getProfile: async () => {
    const res = await api.get<ApiResponse<TeacherProfile>>('/teacher/profile');
    return res.data.data;
  },

  updateProfile: async (data: {
    headline?: string;
    bio?: string;
    videoUrl?: string | null;
    hourlyRate?: number;
    timezone?: string;
  }) => {
    const res = await api.patch<ApiResponse<TeacherProfile>>('/teacher/profile', data);
    return res.data.data;
  },

  getLessons: async () => {
    const res = await api.get<ApiResponse<unknown[]>>('/teacher/lessons');
    return res.data.data;
  },

  updateLessonStatus: async (lessonId: string, status: 'COMPLETED' | 'CANCELLED' | 'NO_SHOW') => {
    const res = await api.patch<ApiResponse<unknown>>(`/teacher/lessons/${lessonId}/status`, {
      status,
    });
    return res.data.data;
  },

  getSchedule: async () => {
    const res = await api.get<ApiResponse<TeacherScheduleInterval[]>>('/teacher/schedule');
    return res.data.data;
  },

  updateSchedule: async (schedules: Omit<TeacherScheduleInterval, 'id' | 'isActive'>[]) => {
    const res = await api.patch<ApiResponse<TeacherScheduleInterval[]>>('/teacher/schedule', {
      schedules,
    });
    return res.data.data;
  },
};

export const adminApi = {
  getDashboard: async () => {
    const res = await api.get<ApiResponse<AdminDashboard>>('/admin/dashboard');
    return res.data.data;
  },

  getUsers: async (search?: string, role?: string, page = 1, limit = 20) => {
    const res = await api.get<
      ApiResponse<{
        users: AdminDashboard['recentUsers'];
        pagination: { page: number; limit: number; total: number; totalPages: number };
      }>
    >('/admin/users', {
      params: { search, role, page, limit },
    });
    return res.data.data;
  },

  getTeachers: async (approved?: boolean, page = 1, limit = 20) => {
    const res = await api.get<
      ApiResponse<{
        teachers: unknown[];
        pagination: { page: number; limit: number; total: number; totalPages: number };
      }>
    >('/admin/teachers', {
      params: { approved, page, limit },
    });
    return res.data.data;
  },

  updateUser: async (
    userId: string,
    data: { isActive?: boolean; role?: 'STUDENT' | 'TEACHER' | 'ADMIN' },
  ) => {
    const res = await api.patch<ApiResponse<unknown>>(`/admin/users/${userId}`, data);
    return res.data.data;
  },

  deleteUser: async (userId: string) => {
    const res = await api.delete<ApiResponse<{ message: string }>>(`/admin/users/${userId}`);
    return res.data.data;
  },

  approveTeacher: async (teacherId: string) => {
    const res = await api.patch<ApiResponse<unknown>>(`/admin/teachers/${teacherId}/approve`);
    return res.data.data;
  },

  getReviews: async () => {
    const res = await api.get<ApiResponse<unknown[]>>('/admin/reviews');
    return res.data.data;
  },

  toggleReview: async (reviewId: string) => {
    const res = await api.patch<ApiResponse<unknown>>(`/admin/reviews/${reviewId}/toggle`);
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

  getAll: async () => {
    const res = await api.get<ApiResponse<unknown[]>>('/bookings');
    return res.data.data;
  },

  confirm: async (bookingId: string) => {
    const res = await api.patch<ApiResponse<unknown>>(`/bookings/${bookingId}/confirm`);
    return res.data.data;
  },

  reject: async (bookingId: string) => {
    const res = await api.patch<ApiResponse<unknown>>(`/bookings/${bookingId}/reject`);
    return res.data.data;
  },

  cancel: async (bookingId: string) => {
    const res = await api.patch<ApiResponse<unknown>>(`/bookings/${bookingId}/cancel`);
    return res.data.data;
  },
};

export const usersApi = {
  getProfile: async () => {
    const res = await api.get<ApiResponse<Record<string, unknown>>>('/users/profile');
    return res.data.data;
  },

  updateProfile: async (data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    avatar?: string;
  }) => {
    const res = await api.patch<ApiResponse<Record<string, unknown>>>('/users/profile', data);
    return res.data.data;
  },
};

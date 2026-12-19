export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors: string[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type UserRole = 'STUDENT' | 'TEACHER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar: string | null;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface Language {
  id: string;
  name: string;
  code: string;
  flag: string | null;
  teacherCount: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  teacherCount: number;
}

export interface TeacherListItem {
  id: string;
  slug: string;
  name: string;
  avatar: string | null;
  headline: string | null;
  hourlyRate: number;
  rating: number;
  reviewCount: number;
  lessonCount: number;
  studentCount: number;
  experienceYears: number;
  isFeatured: boolean;
  languages: { id: string; name: string; code: string; flag: string | null }[];
  categories: { id: string; name: string; slug: string }[];
}

export interface TeacherDetail extends TeacherListItem {
  bio: string | null;
  videoUrl: string | null;
  memberSince: string;
  educations: {
    id: string;
    institution: string;
    degree: string;
    field: string | null;
    startYear: number | null;
    endYear: number | null;
  }[];
  certificates: { id: string; name: string; issuer: string | null; year: number | null }[];
  experiences: {
    id: string;
    title: string;
    company: string | null;
    description: string | null;
    startYear: number | null;
    endYear: number | null;
  }[];
  schedules: { id: string; dayOfWeek: number; startTime: string; endTime: string }[];
  reviews: {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    studentName: string;
    studentAvatar: string | null;
  }[];
}

export interface TeachersResponse {
  teachers: TeacherListItem[];
  pagination: Pagination;
}

export interface PlatformStats {
  totalTeachers: number;
  totalLessons: number;
  averageRating: number;
  totalReviews: number;
}

export interface FeaturedReview {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  teacher: { user: { firstName: string; lastName: string } };
  student: { user: { firstName: string; lastName: string; avatar: string | null } };
}

export interface StudentDashboard {
  profile: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar: string | null;
  };
  stats: {
    totalLessons: number;
    completedLessons: number;
    cancelledLessons: number;
    upcomingCount: number;
    favoritesCount: number;
  };
  upcomingLessons: {
    id: string;
    title: string | null;
    startTime: string;
    endTime: string;
    status: string;
    teacher: { name: string; avatar: string | null; slug: string };
  }[];
  favorites: {
    id: string;
    teacher: {
      id: string;
      slug: string;
      name: string;
      avatar: string | null;
      rating: number;
      hourlyRate: number;
    };
  }[];
  notifications: {
    id: string;
    type: string;
    title: string;
    message: string;
    isRead: boolean;
    link: string | null;
    createdAt: string;
  }[];
}

export interface TeacherDashboard {
  profile: {
    id: string;
    slug: string;
    firstName: string;
    lastName: string;
    avatar: string | null;
    isApproved: boolean;
  };
  stats: {
    studentCount: number;
    lessonCount: number;
    rating: number;
    reviewCount: number;
    completedLessons: number;
    pendingBookings: number;
  };
  upcomingLessons: unknown[];
  recentReviews: unknown[];
}

export interface TeacherProfile {
  id: string;
  slug: string;
  headline: string | null;
  bio: string | null;
  videoUrl: string | null;
  hourlyRate: number;
  rating: number;
  reviewCount: number;
  isApproved: boolean;
  user: {
    firstName: string;
    lastName: string;
    avatar: string | null;
  };
}

export interface TeacherScheduleInterval {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export interface AdminDashboard {
  stats: {
    totalUsers: number;
    totalTeachers: number;
    totalStudents: number;
    totalLessons: number;
    totalBookings: number;
    totalReviews: number;
    pendingTeachers: number;
  };
  recentUsers: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    isActive: boolean;
    createdAt: string;
  }[];
}

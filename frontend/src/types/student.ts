export interface StudentLesson {
  id: string;
  title: string | null;
  startTime: string;
  endTime: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  price: number;
  teacher: {
    slug: string;
    hourlyRate: number;
    user: { firstName: string; lastName: string; avatar: string | null };
  };
}

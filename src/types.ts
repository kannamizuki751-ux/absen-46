export type Role = 'admin' | 'teacher';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  created_at: string;
}

export interface Student {
  id: string;
  nism: string;
  name: string;
  class: string;
  created_at: string;
}

export interface TeacherAttendance {
  id: string;
  user_id: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'leave';
  timestamp: string;
  profiles?: Profile;
}

export interface StudentAttendance {
  id: string;
  student_id: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'leave';
  teacher_id: string;
  timestamp: string;
  students?: Student;
}

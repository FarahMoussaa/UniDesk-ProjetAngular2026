export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
  studyLevel?: 'L1' | 'L2' | 'L3' | 'M1' | 'M2' | 'PhD';
  academicLevel?: string;
  specialization?: string;
  avatarUrl?: string | null;
}

export interface StudentUpdate {
  firstName?: string;
  lastName?: string;
  email?: string;
  academicLevel?: string;
  specialization?: string;
  avatarUrl?: string | null;
}

export function studentFullName(student: Student): string {
  return `${student.firstName} ${student.lastName}`;
}

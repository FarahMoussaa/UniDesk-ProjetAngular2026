export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
  academicLevel?: string;
  specialization?: string;
  avatarUrl?: string;
}

export interface StudentUpdate {
  firstName?: string;
  lastName?: string;
  email?: string;
  academicLevel?: string;
  specialization?: string;
  avatarUrl?: string;
}

export function studentFullName(student: Student): string {
  return `${student.firstName} ${student.lastName}`;
}

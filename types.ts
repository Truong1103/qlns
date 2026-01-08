
export enum Role {
  MANAGER = 'MANAGER',
  EMPLOYEE = 'EMPLOYEE'
}

export enum AttendanceStatus {
  ON_TIME = 'OnTime',
  LATE = 'Late',
  ABSENT = 'Absent'
}

export enum LeaveStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected'
}

export interface User {
  id: string;
  username: string;
  password?: string;
  role: Role;
  fullName: string;
  email: string;
  phone: string;
  avatar?: string;
  departmentId?: string;
  position?: string;
  joinDate: string;
  baseSalary: number;
}

export interface Department {
  id: string;
  name: string;
  managerId?: string;
}

export interface Attendance {
  id: string;
  userId: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: AttendanceStatus;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  startDate: string;
  endDate: string;
  type: string;
  reason: string;
  status: LeaveStatus;
  createdAt: string;
}

export interface Payroll {
  id: string;
  userId: string;
  month: number;
  year: number;
  baseSalary: number;
  allowance: number;
  bonus: number;
  penalty: number;
  total: number;
  status: 'Paid' | 'Pending';
}

export interface Contract {
  id: string;
  userId: string;
  type: string;
  startDate: string;
  endDate: string;
  fileUrl?: string;
  status: 'Active' | 'Expired';
}

export interface Notification {
  id: string;
  userId?: string; // If undefined, it's a global notification
  title: string;
  content: string;
  date: string;
  isRead: boolean;
}

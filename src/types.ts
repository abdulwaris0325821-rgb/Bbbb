export type Language = 'en' | 'ur' | 'ps';

export interface CourseInfo {
  id: string;
  name: string;
  fee: number;
  duration: string;
  summary: string;
  modules: string[];
  level: string;
}

export interface Student {
  id: string; // e.g., BCA-1001
  name: string;
  fatherName: string;
  fatherWhatsapp: string;
  photo: string; // data URL or empty
  className: string; // e.g., Morning A, Afternoon B, Evening C
  course: string;
  fee: number;
  paid: number;
  feeStatus: 'Bring' | 'Not Bring';
  joinDate: string; // YYYY-MM-DD
  address?: string;
}

export type AttendanceStatus = 'P' | 'A';

export interface AttendanceRecord {
  // keyed by date YYYY-MM-DD -> studentId -> 'P' | 'A'
  [date: string]: {
    [studentId: string]: AttendanceStatus;
  };
}

export interface FeePayment {
  id: string; // RCP-2026-001
  studentId: string;
  studentName: string;
  fatherName: string;
  course: string;
  amount: number;
  date: string; // YYYY-MM-DD
  remainingAfter: number;
  method: 'Cash' | 'JazzCash' | 'EasyPaisa' | 'Bank';
  note?: string;
}

export interface CertificateOrder {
  id: string; // CERT-101
  name: string;
  fatherName: string;
  whatsapp: string;
  city: string;
  course: string;
  type: 'Regular' | 'Urgent' | 'Diploma' | 'Short Course';
  status: 'Pending' | 'Ready' | 'Delivered';
  requestDate: string;
  issueDate?: string;
  grade?: string;
}

export interface SubjectMark {
  subject: string;
  total: number;
  obtained: number;
}

export interface ResultEntry {
  id: string;
  studentId: string;
  examTitle: string; // e.g., Mid-Term 2026
  date: string;
  subjects: SubjectMark[];
  remarks?: string;
}

export interface AdmissionApplication {
  id: string; // ADM-201
  name: string;
  fatherName: string;
  fatherWhatsapp: string;
  course: string;
  className: string;
  city: string;
  address: string;
  photo: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  appliedDate: string;
  assignedStudentId?: string;
}

export interface TimetableSlot {
  id: string;
  day: string; // Mon - Sat
  time: string; // 09:00 AM - 10:30 AM
  course: string;
  className: string;
  teacher: string;
  room: string;
}

export interface Teacher {
  id: string; // TCH-01
  name: string;
  phone: string;
  salary: number;
  course: string;
  photo: string;
  joinDate: string;
}

export interface FinanceEntry {
  id: string;
  type: 'income' | 'expense';
  category: string; // Fee, Admission, Rent, Electricity Bill, Chai, Internet, Salary, Stationery, Other
  title: string;
  amount: number;
  date: string;
  note?: string;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  category: 'Exam' | 'Holiday' | 'Admission' | 'Event' | 'General';
  date: string;
  pinned?: boolean;
}

export interface BroadcastLog {
  id: string;
  date: string;
  audience: string;
  message: string;
  recipientCount: number;
}

export interface AcademySettings {
  academyName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapEmbedUrl: string;
  principalName: string;
  adminPassword: string;
  gasWebAppUrl: string;
  currency: string;
  timings: string;
}

export interface AcademyState {
  students: Student[];
  attendance: AttendanceRecord;
  payments: FeePayment[];
  certificates: CertificateOrder[];
  results: ResultEntry[];
  admissions: AdmissionApplication[];
  timetable: TimetableSlot[];
  teachers: Teacher[];
  teacherAttendance: AttendanceRecord;
  finance: FinanceEntry[];
  notices: Notice[];
  broadcasts: BroadcastLog[];
  settings: AcademySettings;
}

export type PublicView = 'home' | 'portal' | 'admission' | 'certificate';

export type AdminTab =
  | 'dashboard'
  | 'students'
  | 'attendance'
  | 'fees'
  | 'idcards'
  | 'certificates'
  | 'results'
  | 'admissions'
  | 'timetable'
  | 'teachers'
  | 'finance'
  | 'reports'
  | 'whatsapp'
  | 'notices'
  | 'backup'
  | 'export';

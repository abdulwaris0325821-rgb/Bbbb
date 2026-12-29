/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  AcademySettings,
  AcademyState,
  AdminTab,
  AdmissionApplication,
  AttendanceStatus,
  BroadcastLog,
  CertificateOrder,
  FeePayment,
  FinanceEntry,
  Language,
  Notice,
  PublicView,
  ResultEntry,
  Student,
  Teacher,
  TimetableSlot,
} from './types';
import { createSeedState, getCourseFee } from './data/seed';
import { nextStudentId, todayISO } from './utils/format';
import { PublicSite } from './components/PublicSite';
import { LoginModal } from './components/LoginModal';
import { AdminLayout } from './components/admin/AdminLayout';
import { DashboardTab } from './components/admin/DashboardTab';
import { StudentsTab } from './components/admin/StudentsTab';
import { AttendanceTab } from './components/admin/AttendanceTab';
import { FeesTab } from './components/admin/FeesTab';
import { IdCardsTab } from './components/admin/IdCardsTab';
import { CertificatesTab } from './components/admin/CertificatesTab';
import { ResultsTab } from './components/admin/ResultsTab';
import { AdmissionsTab } from './components/admin/AdmissionsTab';
import { TimetableTab } from './components/admin/TimetableTab';
import { TeachersTab } from './components/admin/TeachersTab';
import { FinanceTab } from './components/admin/FinanceTab';
import { ReportsTab } from './components/admin/ReportsTab';
import { WhatsappTab } from './components/admin/WhatsappTab';
import { NoticesTab } from './components/admin/NoticesTab';
import { BackupTab } from './components/admin/BackupTab';
import { ExportGasTab } from './components/admin/ExportGasTab';

const STATE_KEY = 'burhan_academy_state_v1';
const THEME_KEY = 'burhan_academy_theme_v1';
const LANG_KEY = 'burhan_academy_lang_v1';
const AUTH_KEY = 'burhan_academy_auth_v1';

function loadInitialState(): AcademyState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AcademyState;
      if (parsed && Array.isArray(parsed.students) && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed state if storage is corrupted
  }
  return createSeedState();
}

export default function App() {
  const [state, setState] = useState<AcademyState>(loadInitialState);
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'ur' || saved === 'ps' ? saved : 'en';
  });
  const [dark, setDark] = useState<boolean>(() => localStorage.getItem(THEME_KEY) === 'dark');
  const [isAdminAuth, setIsAdminAuth] = useState<boolean>(
    () => sessionStorage.getItem(AUTH_KEY) === '1'
  );
  const [showAdmin, setShowAdmin] = useState<boolean>(false);
  const [loginOpen, setLoginOpen] = useState<boolean>(false);
  const [publicView, setPublicView] = useState<PublicView>('home');
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');

  // Persist academy state
  useEffect(() => {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [state]);

  // Sync Tailwind v4 dark class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  }, [dark]);

  // Sync language & RTL direction
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' || lang === 'ps' ? 'rtl' : 'ltr';
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  const handleOpenAdminLogin = () => {
    if (isAdminAuth) {
      setShowAdmin(true);
    } else {
      setLoginOpen(true);
    }
  };

  const handleLoginSuccess = () => {
    setIsAdminAuth(true);
    sessionStorage.setItem(AUTH_KEY, '1');
    setLoginOpen(false);
    setShowAdmin(true);
    setAdminTab('dashboard');
  };

  const handleLogout = () => {
    setIsAdminAuth(false);
    sessionStorage.removeItem(AUTH_KEY);
    setShowAdmin(false);
    setPublicView('home');
  };

  // Student CRUD
  const addStudent = (student: Student) => {
    setState((prev) => ({ ...prev, students: [...prev.students, student] }));
  };
  const updateStudent = (student: Student) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === student.id ? student : s)),
    }));
  };
  const deleteStudent = (id: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
    }));
  };

  // Attendance
  const markAttendance = (date: string, studentId: string, status: AttendanceStatus) => {
    setState((prev) => ({
      ...prev,
      attendance: {
        ...prev.attendance,
        [date]: {
          ...(prev.attendance[date] || {}),
          [studentId]: status,
        },
      },
    }));
  };
  const markAllPresent = (date: string, studentIds: string[]) => {
    setState((prev) => {
      const nextDay = { ...(prev.attendance[date] || {}) };
      studentIds.forEach((id) => {
        nextDay[id] = 'P';
      });
      return { ...prev, attendance: { ...prev.attendance, [date]: nextDay } };
    });
  };

  // Fees
  const toggleFeeStatus = (studentId: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId
          ? { ...s, feeStatus: s.feeStatus === 'Bring' ? 'Not Bring' : 'Bring' }
          : s
      ),
    }));
  };
  const recordPayment = (payment: FeePayment) => {
    setState((prev) => ({
      ...prev,
      payments: [payment, ...prev.payments],
      students: prev.students.map((s) =>
        s.id === payment.studentId
          ? {
              ...s,
              paid: s.paid + payment.amount,
              feeStatus: 'Bring',
            }
          : s
      ),
    }));
  };

  // Certificates
  const addCertificate = (order: CertificateOrder) => {
    setState((prev) => ({ ...prev, certificates: [order, ...prev.certificates] }));
  };
  const updateCertificateStatus = (id: string, status: CertificateOrder['status']) => {
    setState((prev) => ({
      ...prev,
      certificates: prev.certificates.map((c) =>
        c.id === id
          ? { ...c, status, issueDate: status === 'Ready' || status === 'Delivered' ? todayISO() : c.issueDate }
          : c
      ),
    }));
  };
  const deleteCertificate = (id: string) => {
    setState((prev) => ({
      ...prev,
      certificates: prev.certificates.filter((c) => c.id !== id),
    }));
  };

  // Results
  const addResult = (entry: ResultEntry) => {
    setState((prev) => ({ ...prev, results: [...prev.results, entry] }));
  };
  const deleteResult = (id: string) => {
    setState((prev) => ({ ...prev, results: prev.results.filter((r) => r.id !== id) }));
  };

  // Admissions
  const addAdmission = (app: AdmissionApplication) => {
    setState((prev) => ({ ...prev, admissions: [app, ...prev.admissions] }));
  };
  const acceptAdmission = (app: AdmissionApplication) => {
    setState((prev) => {
      const assignedId = nextStudentId(prev.students.map((s) => s.id));
      const newStudent: Student = {
        id: assignedId,
        name: app.name,
        fatherName: app.fatherName,
        fatherWhatsapp: app.fatherWhatsapp,
        photo: app.photo,
        className: app.className,
        course: app.course,
        fee: getCourseFee(app.course),
        paid: 0,
        feeStatus: 'Not Bring',
        joinDate: todayISO(),
        address: app.address,
      };
      return {
        ...prev,
        students: [...prev.students, newStudent],
        admissions: prev.admissions.map((a) =>
          a.id === app.id ? { ...a, status: 'Accepted', assignedStudentId: assignedId } : a
        ),
      };
    });
  };
  const rejectAdmission = (id: string) => {
    setState((prev) => ({
      ...prev,
      admissions: prev.admissions.map((a) => (a.id === id ? { ...a, status: 'Rejected' } : a)),
    }));
  };
  const deleteAdmission = (id: string) => {
    setState((prev) => ({ ...prev, admissions: prev.admissions.filter((a) => a.id !== id) }));
  };

  // Timetable
  const addTimetable = (slot: TimetableSlot) => {
    setState((prev) => ({ ...prev, timetable: [...prev.timetable, slot] }));
  };
  const updateTimetable = (slot: TimetableSlot) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.map((t) => (t.id === slot.id ? slot : t)),
    }));
  };
  const deleteTimetable = (id: string) => {
    setState((prev) => ({ ...prev, timetable: prev.timetable.filter((t) => t.id !== id) }));
  };

  // Teachers
  const addTeacher = (teacher: Teacher) => {
    setState((prev) => ({ ...prev, teachers: [...prev.teachers, teacher] }));
  };
  const updateTeacher = (teacher: Teacher) => {
    setState((prev) => ({
      ...prev,
      teachers: prev.teachers.map((t) => (t.id === teacher.id ? teacher : t)),
    }));
  };
  const deleteTeacher = (id: string) => {
    setState((prev) => ({ ...prev, teachers: prev.teachers.filter((t) => t.id !== id) }));
  };
  const markTeacherAttendance = (date: string, teacherId: string, status: AttendanceStatus) => {
    setState((prev) => ({
      ...prev,
      teacherAttendance: {
        ...prev.teacherAttendance,
        [date]: {
          ...(prev.teacherAttendance[date] || {}),
          [teacherId]: status,
        },
      },
    }));
  };

  // Finance
  const addFinance = (entry: FinanceEntry) => {
    setState((prev) => ({ ...prev, finance: [entry, ...prev.finance] }));
  };
  const deleteFinance = (id: string) => {
    setState((prev) => ({ ...prev, finance: prev.finance.filter((f) => f.id !== id) }));
  };

  // Notices
  const addNotice = (notice: Notice) => {
    setState((prev) => ({ ...prev, notices: [notice, ...prev.notices] }));
  };
  const updateNotice = (notice: Notice) => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => (n.id === notice.id ? notice : n)),
    }));
  };
  const deleteNotice = (id: string) => {
    setState((prev) => ({ ...prev, notices: prev.notices.filter((n) => n.id !== id) }));
  };

  // Broadcasts & Settings
  const logBroadcast = (log: BroadcastLog) => {
    setState((prev) => ({ ...prev, broadcasts: [...prev.broadcasts, log] }));
  };
  const updateSettings = (settings: AcademySettings) => {
    setState((prev) => ({ ...prev, settings }));
  };

  const pendingAdmissions = state.admissions.filter((a) => a.status === 'Pending').length;
  const pendingCertificates = state.certificates.filter((c) => c.status === 'Pending').length;

  if (showAdmin && isAdminAuth) {
    return (
      <AdminLayout
        activeTab={adminTab}
        onSelectTab={setAdminTab}
        academyName={state.settings.academyName}
        lang={lang}
        onLangChange={setLang}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        onBackToSite={() => {
          setShowAdmin(false);
          setPublicView('home');
        }}
        onLogout={handleLogout}
        pendingAdmissions={pendingAdmissions}
        pendingCertificates={pendingCertificates}
      >
        {adminTab === 'dashboard' && (
          <DashboardTab state={state} lang={lang} onNavigate={setAdminTab} />
        )}
        {adminTab === 'students' && (
          <StudentsTab
            state={state}
            onAdd={addStudent}
            onUpdate={updateStudent}
            onDelete={deleteStudent}
          />
        )}
        {adminTab === 'attendance' && (
          <AttendanceTab
            state={state}
            onMark={markAttendance}
            onMarkAllPresent={markAllPresent}
          />
        )}
        {adminTab === 'fees' && (
          <FeesTab
            state={state}
            onToggleFeeStatus={toggleFeeStatus}
            onRecordPayment={recordPayment}
          />
        )}
        {adminTab === 'idcards' && <IdCardsTab state={state} />}
        {adminTab === 'certificates' && (
          <CertificatesTab
            state={state}
            onAdd={addCertificate}
            onUpdateStatus={updateCertificateStatus}
            onDelete={deleteCertificate}
          />
        )}
        {adminTab === 'results' && (
          <ResultsTab state={state} onAdd={addResult} onDelete={deleteResult} />
        )}
        {adminTab === 'admissions' && (
          <AdmissionsTab
            state={state}
            onAccept={acceptAdmission}
            onReject={rejectAdmission}
            onDelete={deleteAdmission}
          />
        )}
        {adminTab === 'timetable' && (
          <TimetableTab
            state={state}
            onAdd={addTimetable}
            onUpdate={updateTimetable}
            onDelete={deleteTimetable}
          />
        )}
        {adminTab === 'teachers' && (
          <TeachersTab
            state={state}
            onAdd={addTeacher}
            onUpdate={updateTeacher}
            onDelete={deleteTeacher}
            onMarkAttendance={markTeacherAttendance}
          />
        )}
        {adminTab === 'finance' && (
          <FinanceTab state={state} onAdd={addFinance} onDelete={deleteFinance} />
        )}
        {adminTab === 'reports' && <ReportsTab state={state} />}
        {adminTab === 'whatsapp' && (
          <WhatsappTab state={state} onLogBroadcast={logBroadcast} />
        )}
        {adminTab === 'notices' && (
          <NoticesTab
            state={state}
            onAdd={addNotice}
            onUpdate={updateNotice}
            onDelete={deleteNotice}
          />
        )}
        {adminTab === 'backup' && (
          <BackupTab
            state={state}
            onUpdateSettings={updateSettings}
            onRestore={(newState) => setState(newState)}
            onResetDemo={() => setState(createSeedState())}
          />
        )}
        {adminTab === 'export' && <ExportGasTab />}
      </AdminLayout>
    );
  }

  return (
    <>
      <PublicSite
        state={state}
        lang={lang}
        onLangChange={setLang}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        view={publicView}
        onChangeView={setPublicView}
        onOpenAdminLogin={handleOpenAdminLogin}
        onSubmitAdmission={addAdmission}
        onSubmitCertificate={addCertificate}
      />
      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
        settings={state.settings}
        lang={lang}
      />
    </>
  );
}

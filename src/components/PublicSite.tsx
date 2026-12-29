import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  Pin,
  Printer,
  Search,
  Sun,
  Upload,
} from 'lucide-react';
import {
  AcademyState,
  AdmissionApplication,
  CertificateOrder,
  Language,
  PublicView,
} from '../types';
import { CLASS_OPTIONS, COURSES, GALLERY_ITEMS, HERO_IMAGE } from '../data/seed';
import { LANGUAGES, t } from '../i18n';
import {
  buildWhatsAppUrl,
  formatPKR,
  getGrade,
  ordinal,
  todayISO,
} from '../utils/format';
import { Avatar } from './Avatar';

interface PublicSiteProps {
  state: AcademyState;
  lang: Language;
  onLangChange: (lang: Language) => void;
  dark: boolean;
  onToggleDark: () => void;
  view: PublicView;
  onChangeView: (view: PublicView) => void;
  onOpenAdminLogin: () => void;
  onSubmitAdmission: (app: AdmissionApplication) => void;
  onSubmitCertificate: (order: CertificateOrder) => void;
}

export function PublicSite({
  state,
  lang,
  onLangChange,
  dark,
  onToggleDark,
  view,
  onChangeView,
  onOpenAdminLogin,
  onSubmitAdmission,
  onSubmitCertificate,
}: PublicSiteProps) {
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('All');
  const [portalQuery, setPortalQuery] = useState('');
  const [portalSearchedId, setPortalSearchedId] = useState('');

  // Admission form
  const [admName, setAdmName] = useState('');
  const [admFather, setAdmFather] = useState('');
  const [admWa, setAdmWa] = useState('');
  const [admCourse, setAdmCourse] = useState(COURSES[0].name);
  const [admClass, setAdmClass] = useState(CLASS_OPTIONS[0]);
  const [admCity, setAdmCity] = useState('');
  const [admAddr, setAdmAddr] = useState('');
  const [admPhoto, setAdmPhoto] = useState('');
  const [admSuccess, setAdmSuccess] = useState<string>('');

  // Certificate form
  const [certName, setCertName] = useState('');
  const [certFather, setCertFather] = useState('');
  const [certWa, setCertWa] = useState('');
  const [certCity, setCertCity] = useState('');
  const [certCourse, setCertCourse] = useState(COURSES[0].name);
  const [certType, setCertType] = useState<CertificateOrder['type']>('Regular');
  const [certSuccess, setCertSuccess] = useState<string>('');

  // Sorted notices (pinned first, newest first)
  const sortedNotices = useMemo(() => {
    return [...state.notices].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return b.date.localeCompare(a.date);
    });
  }, [state.notices]);

  const filteredTimetable = useMemo(() => {
    if (selectedCourseFilter === 'All') return state.timetable;
    return state.timetable.filter((slot) => slot.course === selectedCourseFilter);
  }, [state.timetable, selectedCourseFilter]);

  // Student Portal lookup
  const portalStudent = useMemo(() => {
    const q = portalSearchedId.trim().toUpperCase();
    if (!q) return null;
    return state.students.find((s) => s.id.toUpperCase() === q) ?? null;
  }, [portalSearchedId, state.students]);

  const portalAttendance = useMemo(() => {
    if (!portalStudent) return { present: 0, absent: 0, log: [] as { date: string; status: 'P' | 'A' }[] };
    const log: { date: string; status: 'P' | 'A' }[] = [];
    let present = 0;
    let absent = 0;
    Object.keys(state.attendance)
      .sort((a, b) => b.localeCompare(a))
      .forEach((date) => {
        const st = state.attendance[date]?.[portalStudent.id];
        if (st === 'P' || st === 'A') {
          log.push({ date, status: st });
          if (st === 'P') present++;
          else absent++;
        }
      });
    return { present, absent, log };
  }, [portalStudent, state.attendance]);

  // Auto-calculated results & course/exam position
  const portalResults = useMemo(() => {
    if (!portalStudent) return [];
    const studentEntries = state.results.filter((r) => r.studentId === portalStudent.id);
    return studentEntries.map((entry) => {
      const total = entry.subjects.reduce((a, s) => a + Number(s.total || 0), 0);
      const obtained = entry.subjects.reduce((a, s) => a + Number(s.obtained || 0), 0);
      const pct = total > 0 ? (obtained / total) * 100 : 0;

      // Rank within same examTitle & course
      const peers = state.results
        .filter((r) => {
          const st = state.students.find((x) => x.id === r.studentId);
          return r.examTitle === entry.examTitle && st?.course === portalStudent.course;
        })
        .map((r) => {
          const tot = r.subjects.reduce((a, s) => a + Number(s.total || 0), 0);
          const ob = r.subjects.reduce((a, s) => a + Number(s.obtained || 0), 0);
          return { studentId: r.studentId, pct: tot > 0 ? (ob / tot) * 100 : 0 };
        })
        .sort((a, b) => b.pct - a.pct);

      const rankIndex = peers.findIndex((p) => p.studentId === portalStudent.id);
      return {
        entry,
        total,
        obtained,
        pct,
        grade: getGrade(pct),
        rank: rankIndex >= 0 ? rankIndex + 1 : 0,
      };
    });
  }, [portalStudent, state.results, state.students]);

  const portalPayments = useMemo(() => {
    if (!portalStudent) return [];
    return state.payments
      .filter((p) => p.studentId === portalStudent.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [portalStudent, state.payments]);

  const portalTimetable = useMemo(() => {
    if (!portalStudent) return [];
    return state.timetable.filter((slot) => slot.course === portalStudent.course);
  }, [portalStudent, state.timetable]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAdmPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitAdmissionForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admName.trim() || !admFather.trim() || !admWa.trim()) return;
    const id = `ADM-${201 + state.admissions.length}`;
    onSubmitAdmission({
      id,
      name: admName.trim(),
      fatherName: admFather.trim(),
      fatherWhatsapp: admWa.trim(),
      course: admCourse,
      className: admClass,
      city: admCity.trim() || 'Local',
      address: admAddr.trim(),
      photo: admPhoto,
      status: 'Pending',
      appliedDate: todayISO(),
    });
    setAdmSuccess(id);
    setAdmName('');
    setAdmFather('');
    setAdmWa('');
    setAdmCity('');
    setAdmAddr('');
    setAdmPhoto('');
  };

  const submitCertificateForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certName.trim() || !certFather.trim() || !certWa.trim()) return;
    const id = `CERT-${101 + state.certificates.length}`;
    onSubmitCertificate({
      id,
      name: certName.trim(),
      fatherName: certFather.trim(),
      whatsapp: certWa.trim(),
      city: certCity.trim() || 'Peshawar',
      course: certCourse,
      type: certType,
      status: 'Pending',
      requestDate: todayISO(),
    });
    setCertSuccess(id);
    setCertName('');
    setCertFather('');
    setCertWa('');
    setCertCity('');
  };

  const jumpToSection = (sectionId: string) => {
    if (view !== 'home') {
      onChangeView('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleEnrollCourse = (courseName: string) => {
    setAdmCourse(courseName);
    setAdmSuccess('');
    onChangeView('admission');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] dark:bg-[#0B1117] text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#131B24]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark only */}
          <button
            type="button"
            onClick={() => {
              onChangeView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'brand')}
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => jumpToSection('courses')}
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(lang, 'courses')}
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('gallery')}
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(lang, 'gallery')}
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('timetable')}
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(lang, 'timetable')}
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('notices')}
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(lang, 'notices')}
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeView('portal');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'portal' ? 'text-teal-700 dark:text-teal-400 font-semibold' : ''
              }`}
            >
              {t(lang, 'portal')}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(lang, 'adminLogin')}
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Workspace Utility Row (below header — keeps header strictly 3-zone) */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0F161E] no-print">
        <div className="max-w-7xl mx-auto px-5 py-2.5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4 text-xs sm:text-sm overflow-x-auto">
            <button
              type="button"
              onClick={() => onChangeView('home')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === 'home'
                  ? 'text-teal-700 dark:text-teal-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                setAdmSuccess('');
                onChangeView('admission');
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === 'admission'
                  ? 'text-teal-700 dark:text-teal-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t(lang, 'apply')}
            </button>
            <button
              type="button"
              onClick={() => {
                setCertSuccess('');
                onChangeView('certificate');
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === 'certificate'
                  ? 'text-teal-700 dark:text-teal-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t(lang, 'orderCert')}
            </button>
            <button
              type="button"
              onClick={() => onChangeView('portal')}
              className={`md:hidden whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === 'portal'
                  ? 'text-teal-700 dark:text-teal-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t(lang, 'portal')}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onLangChange(item.code)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === item.code
                      ? 'bg-white dark:bg-[#131B24] text-teal-800 dark:text-teal-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={dark ? t(lang, 'lightMode') : t(lang, 'darkMode')}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'home' && (
          <>
            {/* Hero Section — Balanced 2-col split + full-width 4-col stats row below */}
            <section className="max-w-7xl mx-auto px-5 pt-10 pb-8 md:pt-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-3">
                    {state.settings.tagline} · {state.settings.timings}
                  </p>
                  <h1 className="font-display font-bold text-slate-900 dark:text-white text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.12] tracking-tight text-balance mb-5">
                    {t(lang, 'heroTitle')}
                  </h1>
                  <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-7">
                    {t(lang, 'heroSubtitle')}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setAdmSuccess('');
                        onChangeView('admission');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{t(lang, 'applyOnline')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeView('portal');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131B24] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t(lang, 'checkPortal')}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="relative h-full min-h-[290px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800">
                    <img
                      src={HERO_IMAGE}
                      alt="Burhan Computer Academy main training lab"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent" />
                    <div className="absolute bottom-4 start-4 end-4 text-white">
                      <p className="font-display font-semibold text-base">
                        Hands-on Desktop Training Labs
                      </p>
                      <p className="text-xs text-slate-200 mt-0.5">
                        Morning, Afternoon, and Evening batches · Verified QR Certificates
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Full-width 4-column summary strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 mt-8 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800">
                <div className="px-6 py-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t(lang, 'enrolledStudents')}
                  </div>
                  <div className="text-2xl font-display font-bold font-mono-nums text-slate-900 dark:text-white mt-1">
                    {state.students.length}
                  </div>
                </div>
                <div className="px-6 py-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t(lang, 'activeCourses')}
                  </div>
                  <div className="text-2xl font-display font-bold font-mono-nums text-slate-900 dark:text-white mt-1">
                    {COURSES.length}
                  </div>
                </div>
                <div className="px-6 py-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t(lang, 'weeklyClasses')}
                  </div>
                  <div className="text-2xl font-display font-bold font-mono-nums text-slate-900 dark:text-white mt-1">
                    {state.timetable.length}
                  </div>
                </div>
                <div className="px-6 py-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t(lang, 'orderCert')}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCertSuccess('');
                      onChangeView('certificate');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    <span>Register Certificate</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Courses Section — 6 exact courses & prices */}
            <section id="courses" className="max-w-7xl mx-auto px-5 py-14 border-t border-slate-200/70 dark:border-slate-800/70">
              <div className="max-w-2xl mb-8">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight text-balance">
                  {t(lang, 'ourCourses')}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
                  {t(lang, 'ourCoursesSub')}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {COURSES.map((course, idx) => (
                  <article
                    key={course.id}
                    className="flex flex-col p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 hover:border-teal-500/60 dark:hover:border-teal-500/50 transition-colors"
                  >
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-2">
                      <span className="font-mono-nums">0{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.level}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.duration}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                      {course.name}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed flex-1">
                      {course.summary}
                    </p>
                    <ul className="mt-4 space-y-1 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-3">
                      {course.modules.map((mod) => (
                        <li key={mod}>— {mod}</li>
                      ))}
                    </ul>
                    <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          {t(lang, 'monthlyFee')}
                        </span>
                        <span className="font-mono-nums text-lg font-bold text-slate-900 dark:text-white">
                          {formatPKR(course.fee, state.settings.currency)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleEnrollCourse(course.name)}
                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-teal-700 dark:bg-slate-800 dark:hover:bg-teal-600 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {t(lang, 'enrollNow')}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Gallery Section */}
            <section id="gallery" className="max-w-7xl mx-auto px-5 py-14 border-t border-slate-200/70 dark:border-slate-800/70">
              <div className="max-w-2xl mb-8">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                  {t(lang, 'campusGallery')}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
                  {t(lang, 'campusGallerySub')}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {GALLERY_ITEMS.map((item) => (
                  <figure
                    key={item.title}
                    className="rounded-xl overflow-hidden bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800"
                  >
                    <div className="aspect-[4/3] bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <img
                        src={item.src}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <figcaption className="p-4">
                      <div className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                        {item.title}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {item.caption}
                      </p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>

            {/* Live Timetable Section */}
            <section id="timetable" className="max-w-7xl mx-auto px-5 py-14 border-t border-slate-200/70 dark:border-slate-800/70">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                    {t(lang, 'classTimetable')}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {t(lang, 'classTimetableSub')}
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/60 dark:bg-slate-800/80 overflow-x-auto max-w-full">
                  <button
                    type="button"
                    onClick={() => setSelectedCourseFilter('All')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selectedCourseFilter === 'All'
                        ? 'bg-white dark:bg-[#131B24] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t(lang, 'allCourses')}
                  </button>
                  {COURSES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCourseFilter(c.name)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        selectedCourseFilter === c.name
                          ? 'bg-white dark:bg-[#131B24] text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-5 text-start font-medium">Days</th>
                        <th className="py-3 px-5 text-start font-medium">Time</th>
                        <th className="py-3 px-5 text-start font-medium">Course</th>
                        <th className="py-3 px-5 text-start font-medium">Batch</th>
                        <th className="py-3 px-5 text-start font-medium">Instructor</th>
                        <th className="py-3 px-5 text-start font-medium">Room</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredTimetable.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500 dark:text-slate-400">
                            No classes scheduled for this filter yet.
                          </td>
                        </tr>
                      ) : (
                        filteredTimetable.map((slot) => (
                          <tr
                            key={slot.id}
                            className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="py-3.5 px-5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                              {slot.day}
                            </td>
                            <td className="py-3.5 px-5 font-mono-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                              {slot.time}
                            </td>
                            <td className="py-3.5 px-5 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                              {slot.course}
                            </td>
                            <td className="py-3.5 px-5 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              {slot.className}
                            </td>
                            <td className="py-3.5 px-5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                              {slot.teacher}
                            </td>
                            <td className="py-3.5 px-5 font-mono-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              {slot.room}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Notice Board & Location Split */}
            <section id="notices" className="max-w-7xl mx-auto px-5 py-14 border-t border-slate-200/70 dark:border-slate-800/70">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Notice Board */}
                <div className="lg:col-span-7">
                  <div className="mb-6">
                    <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                      {t(lang, 'noticeBoard')}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {t(lang, 'noticeBoardSub')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
                    {sortedNotices.length === 0 ? (
                      <div className="p-8 text-center text-sm text-slate-500">
                        No notices posted yet.
                      </div>
                    ) : (
                      sortedNotices.map((notice) => (
                        <article key={notice.id} className="p-5 sm:p-6">
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                            {notice.pinned && (
                              <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400 font-medium">
                                <Pin className="w-3 h-3" />
                                {t(lang, 'pin')}
                              </span>
                            )}
                            {notice.pinned && <span aria-hidden="true">·</span>}
                            <span>{notice.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-nums">{notice.date}</span>
                          </div>
                          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                            {notice.title}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                            {notice.body}
                          </p>
                        </article>
                      ))
                    )}
                  </div>
                </div>

                {/* Location & Contact Map */}
                <div className="lg:col-span-5">
                  <div className="mb-6">
                    <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                      {t(lang, 'locationContact')}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {t(lang, 'locationContactSub')}
                    </p>
                  </div>
                  <div className="rounded-xl overflow-hidden bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
                    <div className="h-56 bg-slate-100 dark:bg-slate-800">
                      <iframe
                        title="Burhan Computer Academy Campus Map"
                        src={state.settings.mapEmbedUrl}
                        className="w-full h-full border-0"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-5 space-y-3 text-sm">
                      <div className="flex items-start gap-2.5 text-slate-700 dark:text-slate-300">
                        <MapPin className="w-4 h-4 text-teal-700 dark:text-teal-400 mt-0.5 shrink-0" />
                        <span>{state.settings.address}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                        <Phone className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                        <span className="font-mono-nums">{state.settings.phone}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                        <Clock className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                        <span>{state.settings.timings}</span>
                      </div>
                      <div className="pt-2 flex flex-wrap gap-2">
                        <a
                          href={buildWhatsAppUrl(
                            state.settings.whatsapp,
                            'Assalam-o-Alaikum! I would like information about admissions at Burhan Computer Academy.'
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp Office</span>
                        </a>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            state.settings.address
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{t(lang, 'openMap')}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* STUDENT PORTAL VIEW */}
        {view === 'portal' && (
          <section className="max-w-5xl mx-auto px-5 py-10">
            <button
              type="button"
              onClick={() => onChangeView('home')}
              className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-6 no-print cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t(lang, 'backToSite')}</span>
            </button>

            <div className="mb-6 no-print">
              <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
                {t(lang, 'studentPortalTitle')}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
                {t(lang, 'studentPortalSub')}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPortalSearchedId(portalQuery);
              }}
              className="flex flex-col sm:flex-row gap-3 mb-8 no-print"
            >
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={portalQuery}
                  onChange={(e) => setPortalQuery(e.target.value)}
                  placeholder={t(lang, 'enterStudentId')}
                  className="w-full ps-10 pe-4 py-2.5 rounded-lg bg-white dark:bg-[#131B24] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums uppercase"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors cursor-pointer"
              >
                {t(lang, 'checkRecord')}
              </button>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Try:</span>
                {['BCA-1001', 'BCA-1002', 'BCA-1007'].map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setPortalQuery(id);
                      setPortalSearchedId(id);
                    }}
                    className="font-mono-nums underline hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer"
                  >
                    {id}
                  </button>
                ))}
              </div>
            </form>

            {portalSearchedId && !portalStudent && (
              <div className="p-6 rounded-xl bg-white dark:bg-[#131B24] border border-rose-200 dark:border-rose-900/60 text-sm text-rose-700 dark:text-rose-400">
                No student record found for ID <strong className="font-mono-nums">{portalSearchedId.toUpperCase()}</strong>. Please check your ID card or contact the academy desk.
              </div>
            )}

            {portalStudent && (() => {
              const remaining = Math.max(0, portalStudent.fee - portalStudent.paid);
              const totalDays = portalAttendance.present + portalAttendance.absent;
              const attPct = totalDays > 0 ? Math.round((portalAttendance.present / totalDays) * 100) : 0;
              return (
                <div className="space-y-6">
                  {/* Profile header */}
                  <div className="p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print-card">
                    <div className="flex items-center gap-4">
                      <Avatar name={portalStudent.name} src={portalStudent.photo} size="lg" />
                      <div>
                        <div className="text-xs font-mono-nums text-teal-700 dark:text-teal-400 font-medium">
                          {portalStudent.id}
                        </div>
                        <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                          {portalStudent.name}
                        </h2>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                          <span>Father: {portalStudent.fatherName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{portalStudent.course}</span>
                          <span aria-hidden="true">·</span>
                          <span>{portalStudent.className}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 no-print cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      <span>{t(lang, 'print')}</span>
                    </button>
                  </div>

                  {/* Summary metrics */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
                      <div className="text-xs text-slate-500 dark:text-slate-400">Attendance Rate</div>
                      <div className="text-2xl font-mono-nums font-bold text-slate-900 dark:text-white mt-1">
                        {attPct}%
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono-nums">
                        {portalAttendance.present} P · {portalAttendance.absent} A
                      </div>
                    </div>
                    <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
                      <div className="text-xs text-slate-500 dark:text-slate-400">Total Fee</div>
                      <div className="text-2xl font-mono-nums font-bold text-slate-900 dark:text-white mt-1">
                        {formatPKR(portalStudent.fee)}
                      </div>
                    </div>
                    <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
                      <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'paid')}</div>
                      <div className="text-2xl font-mono-nums font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                        {formatPKR(portalStudent.paid)}
                      </div>
                    </div>
                    <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
                      <div className="text-xs text-slate-500 dark:text-slate-400">{t(lang, 'remaining')}</div>
                      <div
                        className={`text-2xl font-mono-nums font-bold mt-1 ${
                          remaining > 0
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {formatPKR(remaining)}
                      </div>
                    </div>
                  </div>

                  {/* Results */}
                  <div className="p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 print-card">
                    <h3 className="font-display font-semibold text-lg mb-4">Exam Results & Position</h3>
                    {portalResults.length === 0 ? (
                      <p className="text-sm text-slate-500">No exam marks uploaded yet.</p>
                    ) : (
                      <div className="space-y-5">
                        {portalResults.map(({ entry, total, obtained, pct, grade, rank }) => (
                          <div key={entry.id} className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {entry.examTitle} · <span className="font-mono-nums font-normal text-slate-500">{entry.date}</span>
                              </span>
                              <span className="font-mono-nums text-xs text-teal-700 dark:text-teal-400 font-semibold">
                                {obtained}/{total} ({pct.toFixed(1)}%) · Grade {grade}
                                {rank > 0 ? ` · Position ${ordinal(rank)}` : ''}
                              </span>
                            </div>
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-y border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                                  <th className="py-2 text-start font-medium">Subject</th>
                                  <th className="py-2 text-end font-medium">Total</th>
                                  <th className="py-2 text-end font-medium">Obtained</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {entry.subjects.map((sub) => (
                                  <tr key={sub.subject}>
                                    <td className="py-2">{sub.subject}</td>
                                    <td className="py-2 text-end font-mono-nums">{sub.total}</td>
                                    <td className="py-2 text-end font-mono-nums font-medium">{sub.obtained}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            {entry.remarks && (
                              <p className="text-xs text-slate-500">Remarks: {entry.remarks}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Attendance log & timetable */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
                      <h3 className="font-display font-semibold text-base mb-3">Recent Attendance Log</h3>
                      {portalAttendance.log.length === 0 ? (
                        <p className="text-sm text-slate-500">No attendance marked yet.</p>
                      ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm max-h-60 overflow-y-auto">
                          {portalAttendance.log.map((row) => (
                            <div key={row.date} className="py-2 flex items-center justify-between">
                              <span className="font-mono-nums text-slate-600 dark:text-slate-300">
                                {row.date}
                              </span>
                              <span
                                className={`font-semibold text-xs ${
                                  row.status === 'P'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-rose-700 dark:text-rose-400'
                                }`}
                              >
                                {row.status === 'P' ? 'Present (P)' : 'Absent (A)'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
                      <h3 className="font-display font-semibold text-base mb-3">Payments & Class Schedule</h3>
                      {portalPayments.length > 0 && (
                        <div className="mb-4 pb-4 border-b border-slate-100 dark:border-slate-800 space-y-1.5 text-sm">
                          {portalPayments.map((p) => (
                            <div key={p.id} className="flex items-center justify-between">
                              <span className="text-xs text-slate-500 font-mono-nums">
                                {p.id} · {p.date}
                              </span>
                              <span className="font-mono-nums font-medium text-emerald-700 dark:text-emerald-400">
                                {formatPKR(p.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      {portalTimetable.length === 0 ? (
                        <p className="text-sm text-slate-500">No timetable slot assigned yet.</p>
                      ) : (
                        <div className="space-y-2 text-sm">
                          {portalTimetable.map((slot) => (
                            <div key={slot.id} className="flex flex-col">
                              <span className="font-medium text-slate-900 dark:text-white">
                                {slot.time} · {slot.room}
                              </span>
                              <span className="text-xs text-slate-500">
                                {slot.day} · {slot.teacher}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
          </section>
        )}

        {/* ONLINE ADMISSION VIEW */}
        {view === 'admission' && (
          <section className="max-w-3xl mx-auto px-5 py-10">
            <button
              type="button"
              onClick={() => onChangeView('home')}
              className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t(lang, 'backToSite')}</span>
            </button>

            <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
              {t(lang, 'onlineAdmissionTitle')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 mb-6">
              {t(lang, 'onlineAdmissionSub')}
            </p>

            {admSuccess ? (
              <div className="p-8 rounded-xl bg-white dark:bg-[#131B24] border border-emerald-300 dark:border-emerald-800 space-y-4">
                <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                  <h2 className="font-display font-bold text-xl">Application Received</h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Your reference number is <strong className="font-mono-nums text-slate-900 dark:text-white">{admSuccess}</strong>. The administration office will review your application and send confirmation to your WhatsApp number.
                </p>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setAdmSuccess('')}
                    className="px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Submit Another
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeView('home')}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium cursor-pointer"
                  >
                    {t(lang, 'backToSite')}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={submitAdmissionForm}
                className="p-6 sm:p-8 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Student Full Name *
                    </label>
                    <input
                      required
                      value={admName}
                      onChange={(e) => setAdmName(e.target.value)}
                      placeholder="e.g., Bilal Ahmad"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Father Name *
                    </label>
                    <input
                      required
                      value={admFather}
                      onChange={(e) => setAdmFather(e.target.value)}
                      placeholder="e.g., Sher Ali"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Father WhatsApp Number *
                    </label>
                    <input
                      required
                      value={admWa}
                      onChange={(e) => setAdmWa(e.target.value)}
                      placeholder="03001234567"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Select Course *
                    </label>
                    <select
                      value={admCourse}
                      onChange={(e) => setAdmCourse(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                    >
                      {COURSES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name} — {formatPKR(c.fee)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Preferred Batch / Shift
                    </label>
                    <select
                      value={admClass}
                      onChange={(e) => setAdmClass(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                    >
                      {CLASS_OPTIONS.map((cl) => (
                        <option key={cl} value={cl}>
                          {cl}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      City
                    </label>
                    <input
                      value={admCity}
                      onChange={(e) => setAdmCity(e.target.value)}
                      placeholder="e.g., Peshawar"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Home Address
                  </label>
                  <input
                    value={admAddr}
                    onChange={(e) => setAdmAddr(e.target.value)}
                    placeholder="Street, sector, or village"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Student Photo (Optional)</span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                  {admPhoto && (
                    <img
                      src={admPhoto}
                      alt="Uploaded preview"
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                    />
                  )}
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {t(lang, 'submitApplication')}
                </button>
              </form>
            )}
          </section>
        )}

        {/* CERTIFICATE REGISTRATION VIEW */}
        {view === 'certificate' && (
          <section className="max-w-3xl mx-auto px-5 py-10">
            <button
              type="button"
              onClick={() => onChangeView('home')}
              className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t(lang, 'backToSite')}</span>
            </button>

            <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
              {t(lang, 'certRegTitle')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 mb-6">
              {t(lang, 'certRegSub')}
            </p>

            {certSuccess ? (
              <div className="p-8 rounded-xl bg-white dark:bg-[#131B24] border border-emerald-300 dark:border-emerald-800 space-y-4">
                <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                  <h2 className="font-display font-bold text-xl">Certificate Order Submitted</h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Order ID: <strong className="font-mono-nums text-slate-900 dark:text-white">{certSuccess}</strong>. Our office will prepare your verified certificate and message you on WhatsApp once it is ready.
                </p>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setCertSuccess('')}
                    className="px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    New Order
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeView('home')}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium cursor-pointer"
                  >
                    {t(lang, 'backToSite')}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={submitCertificateForm}
                className="p-6 sm:p-8 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Applicant Name *
                    </label>
                    <input
                      required
                      value={certName}
                      onChange={(e) => setCertName(e.target.value)}
                      placeholder="Full name as printed on certificate"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Father Name *
                    </label>
                    <input
                      required
                      value={certFather}
                      onChange={(e) => setCertFather(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      WhatsApp Number *
                    </label>
                    <input
                      required
                      value={certWa}
                      onChange={(e) => setCertWa(e.target.value)}
                      placeholder="03001234567"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      City *
                    </label>
                    <input
                      required
                      value={certCity}
                      onChange={(e) => setCertCity(e.target.value)}
                      placeholder="e.g., Peshawar, Mardan, Charsadda"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Course Completed *
                    </label>
                    <select
                      value={certCourse}
                      onChange={(e) => setCertCourse(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                    >
                      {COURSES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Certificate Type *
                    </label>
                    <select
                      value={certType}
                      onChange={(e) => setCertType(e.target.value as CertificateOrder['type'])}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                    >
                      <option value="Regular">Regular</option>
                      <option value="Urgent">Urgent</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Short Course">Short Course</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {t(lang, 'submitOrder')}
                </button>
              </form>
            )}
          </section>
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131B24] no-print">
        <div className="max-w-7xl mx-auto px-5 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            © {new Date().getFullYear()} {state.settings.academyName}. {t(lang, 'footerRights')}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>{state.settings.address}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">{state.settings.phone}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

import {
  ArrowRight,
  Award,
  BookOpen,
  FileSpreadsheet,
  Receipt,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { AcademyState, AdminTab, Language } from '../../types';
import { COURSES } from '../../data/seed';
import { t } from '../../i18n';
import { formatPKR, todayISO } from '../../utils/format';

interface DashboardTabProps {
  state: AcademyState;
  lang: Language;
  onNavigate: (tab: AdminTab) => void;
}

export function DashboardTab({ state, lang, onNavigate }: DashboardTabProps) {
  const today = todayISO();
  const todayAtt = state.attendance[today] || {};
  const todayP = Object.values(todayAtt).filter((v) => v === 'P').length;
  const todayA = Object.values(todayAtt).filter((v) => v === 'A').length;

  const feeReceived = state.students.reduce((acc, s) => acc + Number(s.paid || 0), 0);
  const feeRemaining = state.students.reduce(
    (acc, s) => acc + Math.max(0, Number(s.fee || 0) - Number(s.paid || 0)),
    0
  );
  const otherIncome = state.finance
    .filter((f) => f.type === 'income')
    .reduce((acc, f) => acc + Number(f.amount || 0), 0);
  const totalIncome = otherIncome + feeReceived;
  const totalExpense = state.finance
    .filter((f) => f.type === 'expense')
    .reduce((acc, f) => acc + Number(f.amount || 0), 0);
  const netProfit = totalIncome - totalExpense;
  const pendingAdmissions = state.admissions.filter((a) => a.status === 'Pending').length;
  const pendingCerts = state.certificates.filter((c) => c.status === 'Pending').length;

  const currency = state.settings.currency;

  const metrics = [
    {
      label: t(lang, 'totalStudents'),
      value: String(state.students.length),
      sub: `${pendingAdmissions} pending admission${pendingAdmissions === 1 ? '' : 's'}`,
      target: 'students' as AdminTab,
      color: 'text-slate-900 dark:text-white',
    },
    {
      label: t(lang, 'todayPresent'),
      value: String(todayP),
      sub: today,
      target: 'attendance' as AdminTab,
      color: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: t(lang, 'todayAbsent'),
      value: String(todayA),
      sub: 'WhatsApp follow-up ready',
      target: 'attendance' as AdminTab,
      color: 'text-rose-700 dark:text-rose-400',
    },
    {
      label: t(lang, 'feeReceived'),
      value: formatPKR(feeReceived, currency),
      sub: `${state.payments.length} receipts logged`,
      target: 'fees' as AdminTab,
      color: 'text-teal-700 dark:text-teal-400',
    },
    {
      label: t(lang, 'feeRemaining'),
      value: formatPKR(feeRemaining, currency),
      sub: `${state.students.filter((s) => s.fee - s.paid > 0).length} students with balance`,
      target: 'fees' as AdminTab,
      color: 'text-amber-700 dark:text-amber-400',
    },
    {
      label: t(lang, 'certOrders'),
      value: String(state.certificates.length),
      sub: `${pendingCerts} pending processing`,
      target: 'certificates' as AdminTab,
      color: 'text-slate-900 dark:text-white',
    },
    {
      label: t(lang, 'totalIncome'),
      value: formatPKR(totalIncome, currency),
      sub: 'Tuition fees + other income',
      target: 'finance' as AdminTab,
      color: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: t(lang, 'totalExpense'),
      value: formatPKR(totalExpense, currency),
      sub: `Net profit: ${formatPKR(netProfit, currency)}`,
      target: 'finance' as AdminTab,
      color: 'text-rose-700 dark:text-rose-400',
    },
  ];

  // Enrollment distribution across the 6 courses
  const courseStats = COURSES.map((course) => {
    const enrolled = state.students.filter((s) => s.course === course.name);
    const collected = enrolled.reduce((acc, s) => acc + Number(s.paid || 0), 0);
    const expected = enrolled.reduce((acc, s) => acc + Number(s.fee || 0), 0);
    return {
      ...course,
      count: enrolled.length,
      collected,
      expected,
      pct: expected > 0 ? Math.round((collected / expected) * 100) : 0,
    };
  });

  const maxCourseCount = Math.max(1, ...courseStats.map((c) => c.count));

  return (
    <div className="space-y-6">
      {/* 8-KPI Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <button
            key={m.label}
            type="button"
            onClick={() => onNavigate(m.target)}
            className="text-start p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 hover:border-teal-500/60 dark:hover:border-teal-500/50 transition-colors cursor-pointer"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400">{m.label}</div>
            <div className={`text-2xl font-display font-bold font-mono-nums mt-1.5 ${m.color}`}>
              {m.value}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex items-center justify-between gap-2">
              <span className="truncate">{m.sub}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
            </div>
          </button>
        ))}
      </div>

      {/* Course breakdown + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Course Enrollment & Fee Collection
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live breakdown across all 6 academy programs
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
            >
              Monthly Reports
            </button>
          </div>
          <div className="space-y-4">
            {courseStats.map((c) => (
              <div key={c.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium text-slate-900 dark:text-white truncate">
                      {c.name}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-nums whitespace-nowrap">
                      {formatPKR(c.fee, currency)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-mono-nums whitespace-nowrap shrink-0">
                    {c.count} students · {c.pct}% paid
                  </div>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-600 dark:bg-teal-500 transition-all duration-300"
                    style={{ width: `${(c.count / maxCourseCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-6">
          <div>
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-1">
              Quick Actions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Jump directly into daily academy operations.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { label: 'Mark Attendance', tab: 'attendance' as AdminTab, icon: UserCheck },
                { label: 'Add Student', tab: 'students' as AdminTab, icon: Users },
                { label: 'Collect Fee Slip', tab: 'fees' as AdminTab, icon: Receipt },
                { label: 'Certificate Orders', tab: 'certificates' as AdminTab, icon: Award },
                { label: 'Income / Expense', tab: 'finance' as AdminTab, icon: Wallet },
                { label: 'Apps Script & ZIP', tab: 'export' as AdminTab, icon: FileSpreadsheet },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onNavigate(item.tab)}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-teal-500/60 text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors cursor-pointer text-start"
                  >
                    <Icon className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <BookOpen className="w-4 h-4 text-slate-500 shrink-0" />
              <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                Net Profit: <strong className={`font-mono-nums ${netProfit >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{formatPKR(netProfit, currency)}</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {pendingAdmissions} Applications
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

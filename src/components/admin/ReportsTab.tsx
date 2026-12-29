import { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { AcademyState } from '../../types';
import { currentMonthISO, formatPKR } from '../../utils/format';

interface ReportsTabProps {
  state: AcademyState;
}

export function ReportsTab({ state }: ReportsTabProps) {
  const [month, setMonth] = useState(currentMonthISO());

  const attendanceRows = useMemo(() => {
    const dates = Object.keys(state.attendance).filter((d) => d.startsWith(month));
    return state.students.map((s) => {
      let p = 0;
      let a = 0;
      dates.forEach((d) => {
        const st = state.attendance[d]?.[s.id];
        if (st === 'P') p++;
        if (st === 'A') a++;
      });
      const total = p + a;
      return {
        student: s,
        present: p,
        absent: a,
        pct: total > 0 ? Math.round((p / total) * 100) : 0,
      };
    });
  }, [state.attendance, state.students, month]);

  const monthPayments = useMemo(
    () => state.payments.filter((p) => p.date.startsWith(month)),
    [state.payments, month]
  );

  const monthFinance = useMemo(
    () => state.finance.filter((f) => f.date.startsWith(month)),
    [state.finance, month]
  );

  const collectedInMonth = monthPayments.reduce((a, p) => a + Number(p.amount || 0), 0);
  const otherInc = monthFinance
    .filter((f) => f.type === 'income')
    .reduce((a, f) => a + Number(f.amount || 0), 0);
  const expInMonth = monthFinance
    .filter((f) => f.type === 'expense')
    .reduce((a, f) => a + Number(f.amount || 0), 0);
  const totalFeeRemaining = state.students.reduce(
    (a, s) => a + Math.max(0, s.fee - s.paid),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3">
          <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Select Month
          </label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#131B24] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
          />
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print Monthly Report</span>
        </button>
      </div>

      {/* Print Title */}
      <div className="print-only mb-3">
        <h2 className="text-xl font-bold">
          {state.settings.academyName} — Monthly Report ({month})
        </h2>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print-card">
        <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Fees Collected ({month})</div>
          <div className="text-xl font-mono-nums font-bold text-emerald-700 dark:text-emerald-400 mt-1">
            {formatPKR(collectedInMonth, state.settings.currency)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Pending Fee Balance</div>
          <div className="text-xl font-mono-nums font-bold text-amber-700 dark:text-amber-400 mt-1">
            {formatPKR(totalFeeRemaining, state.settings.currency)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Expenses ({month})</div>
          <div className="text-xl font-mono-nums font-bold text-rose-700 dark:text-rose-400 mt-1">
            {formatPKR(expInMonth, state.settings.currency)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Monthly Profit</div>
          <div
            className={`text-xl font-mono-nums font-bold mt-1 ${
              collectedInMonth + otherInc - expInMonth >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {formatPKR(collectedInMonth + otherInc - expInMonth, state.settings.currency)}
          </div>
        </div>
      </div>

      {/* Monthly Attendance Table */}
      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden print-card">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Monthly Attendance Report ({month})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-2.5 px-4 text-start font-medium">ID</th>
                <th className="py-2.5 px-4 text-start font-medium">Student</th>
                <th className="py-2.5 px-4 text-start font-medium">Course</th>
                <th className="py-2.5 px-4 text-end font-medium">Present</th>
                <th className="py-2.5 px-4 text-end font-medium">Absent</th>
                <th className="py-2.5 px-4 text-end font-medium">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {attendanceRows.map(({ student, present, absent, pct }) => (
                <tr key={student.id}>
                  <td className="py-2.5 px-4 font-mono-nums">{student.id}</td>
                  <td className="py-2.5 px-4 font-medium">{student.name}</td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                    {student.course}
                  </td>
                  <td className="py-2.5 px-4 text-end font-mono-nums text-emerald-700 dark:text-emerald-400">
                    {present}
                  </td>
                  <td className="py-2.5 px-4 text-end font-mono-nums text-rose-700 dark:text-rose-400">
                    {absent}
                  </td>
                  <td className="py-2.5 px-4 text-end font-mono-nums font-semibold">{pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly Fee Payments */}
      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden print-card">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Monthly Fee Receipts ({month})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-2.5 px-4 text-start font-medium">Receipt</th>
                <th className="py-2.5 px-4 text-start font-medium">Date</th>
                <th className="py-2.5 px-4 text-start font-medium">Student</th>
                <th className="py-2.5 px-4 text-start font-medium">Method</th>
                <th className="py-2.5 px-4 text-end font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {monthPayments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No fee receipts recorded for {month}.
                  </td>
                </tr>
              ) : (
                monthPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 px-4 font-mono-nums">{p.id}</td>
                    <td className="py-2.5 px-4 font-mono-nums">{p.date}</td>
                    <td className="py-2.5 px-4">{p.studentName}</td>
                    <td className="py-2.5 px-4">{p.method}</td>
                    <td className="py-2.5 px-4 text-end font-mono-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                      {formatPKR(p.amount, '')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

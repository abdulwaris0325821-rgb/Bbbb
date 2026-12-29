import { useMemo, useState } from 'react';
import { CheckCheck, MessageCircle, Printer } from 'lucide-react';
import { AcademyState, AttendanceStatus } from '../../types';
import { CLASS_OPTIONS, COURSES } from '../../data/seed';
import { buildWhatsAppUrl, todayISO } from '../../utils/format';
import { Avatar } from '../Avatar';

interface AttendanceTabProps {
  state: AcademyState;
  onMark: (date: string, studentId: string, status: AttendanceStatus) => void;
  onMarkAllPresent: (date: string, studentIds: string[]) => void;
}

export function AttendanceTab({ state, onMark, onMarkAllPresent }: AttendanceTabProps) {
  const [date, setDate] = useState(todayISO());
  const [courseFilter, setCourseFilter] = useState('All');
  const [classFilter, setClassFilter] = useState('All');

  const filtered = useMemo(() => {
    return state.students.filter((s) => {
      if (courseFilter !== 'All' && s.course !== courseFilter) return false;
      if (classFilter !== 'All' && s.className !== classFilter) return false;
      return true;
    });
  }, [state.students, courseFilter, classFilter]);

  const dayMap = state.attendance[date] || {};
  const presentCount = filtered.filter((s) => dayMap[s.id] === 'P').length;
  const absentCount = filtered.filter((s) => dayMap[s.id] === 'A').length;
  const unmarkedCount = filtered.length - presentCount - absentCount;

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#131B24] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
          />
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#131B24] border border-slate-300 dark:border-slate-700 text-sm"
          >
            <option value="All">All Courses</option>
            {COURSES.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#131B24] border border-slate-300 dark:border-slate-700 text-sm"
          >
            <option value="All">All Classes</option>
            {CLASS_OPTIONS.map((cl) => (
              <option key={cl} value={cl}>
                {cl}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onMarkAllPresent(
                date,
                filtered.map((s) => s.id)
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All Present</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131B24] text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-3 gap-4 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 p-4 print-card">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Present (P)</div>
          <div className="text-2xl font-mono-nums font-bold text-emerald-700 dark:text-emerald-400">
            {presentCount}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Absent (A)</div>
          <div className="text-2xl font-mono-nums font-bold text-rose-700 dark:text-rose-400">
            {absentCount}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Unmarked</div>
          <div className="text-2xl font-mono-nums font-bold text-slate-600 dark:text-slate-300">
            {unmarkedCount}
          </div>
        </div>
      </div>

      <div className="print-only mb-2">
        <h2 className="text-lg font-bold">
          {state.settings.academyName} — Attendance Sheet ({date})
        </h2>
      </div>

      {/* Sheet Table */}
      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden print-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-medium">Student</th>
                <th className="py-3 px-4 text-start font-medium">Father / WhatsApp</th>
                <th className="py-3 px-4 text-start font-medium">Course / Batch</th>
                <th className="py-3 px-4 text-start font-medium">Status</th>
                <th className="py-3 px-4 text-end font-medium no-print">Mark / Alert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((s) => {
                const status = dayMap[s.id];
                const waAbsentMsg = `Assalam-o-Alaikum, your child ${s.name} (${s.id}) is ABSENT today (${date}) from ${state.settings.academyName}. Please contact the academy office if needed.`;
                return (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.name} src={s.photo} size="sm" />
                        <div>
                          <div className="font-medium text-slate-900 dark:text-white">{s.name}</div>
                          <div className="text-xs font-mono-nums text-slate-500">{s.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-700 dark:text-slate-300">{s.fatherName}</div>
                      <div className="text-xs font-mono-nums text-slate-500">
                        {s.fatherWhatsapp}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-900 dark:text-white">{s.course}</div>
                      <div className="text-xs text-slate-500">{s.className}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-xs">
                      {status === 'P' ? (
                        <span className="text-emerald-700 dark:text-emerald-400">Present (P)</span>
                      ) : status === 'A' ? (
                        <span className="text-rose-700 dark:text-rose-400">Absent (A)</span>
                      ) : (
                        <span className="text-slate-400">Unmarked</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-end whitespace-nowrap no-print">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onMark(date, s.id, 'P')}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                            status === 'P'
                              ? 'bg-emerald-700 border-emerald-700 text-white'
                              : 'border-slate-300 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          P
                        </button>
                        <button
                          type="button"
                          onClick={() => onMark(date, s.id, 'A')}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                            status === 'A'
                              ? 'bg-rose-700 border-rose-700 text-white'
                              : 'border-slate-300 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          A
                        </button>
                        {status === 'A' && (
                          <a
                            href={buildWhatsAppUrl(s.fatherWhatsapp, waAbsentMsg)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp Father</span>
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

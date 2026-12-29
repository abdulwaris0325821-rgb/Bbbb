import { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { AcademyState } from '../../types';
import { COURSES } from '../../data/seed';
import { Avatar } from '../Avatar';
import { QrCode } from '../QrCode';

interface IdCardsTabProps {
  state: AcademyState;
}

export function IdCardsTab({ state }: IdCardsTabProps) {
  const [courseFilter, setCourseFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string>('ALL');

  const list = useMemo(() => {
    return state.students.filter((s) => {
      if (selectedId !== 'ALL') return s.id === selectedId;
      if (courseFilter !== 'All' && s.course !== courseFilter) return false;
      return true;
    });
  }, [state.students, courseFilter, selectedId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#131B24] border border-slate-300 dark:border-slate-700 text-sm"
          >
            <option value="ALL">All Students ({state.students.length})</option>
            {state.students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} — {s.name}
              </option>
            ))}
          </select>
          {selectedId === 'ALL' && (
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
          )}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print ID Cards ({list.length})</span>
        </button>
      </div>

      {/* Printable Grid of Student ID Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {list.map((s) => {
          const qrValue = `BCA|${s.id}|${s.name}|${s.course}|${s.className}`;
          return (
            <div
              key={s.id}
              className="w-full max-w-[340px] mx-auto rounded-xl overflow-hidden bg-white text-slate-900 border-2 border-teal-800 shadow-sm print-card"
            >
              {/* Card Header */}
              <div className="bg-teal-800 text-white px-5 py-3.5 text-center">
                <div className="font-display font-bold text-sm tracking-wide">
                  {state.settings.academyName.toUpperCase()}
                </div>
                <div className="text-[10px] text-teal-100 tracking-wider mt-0.5">
                  OFFICIAL STUDENT ID CARD
                </div>
              </div>

              {/* Photo + Core Identity */}
              <div className="px-5 py-4 flex flex-col items-center text-center">
                <Avatar
                  name={s.name}
                  src={s.photo}
                  size="xl"
                  className="border-2 border-teal-700/30 rounded-xl"
                />
                <h3 className="font-display font-bold text-lg text-slate-900 mt-3 leading-tight">
                  {s.name}
                </h3>
                <div className="font-mono-nums text-xs font-bold text-teal-800 mt-0.5">
                  {s.id}
                </div>
              </div>

              {/* Structured Info + Real QR */}
              <div className="px-5 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                <dl className="text-xs space-y-1.5 min-w-0 flex-1">
                  <div>
                    <dt className="text-slate-400 text-[10px]">Father Name</dt>
                    <dd className="font-medium text-slate-800 truncate">{s.fatherName}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 text-[10px]">Course</dt>
                    <dd className="font-semibold text-slate-900 truncate">{s.course}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 text-[10px]">Class / Batch</dt>
                    <dd className="font-medium text-slate-800 truncate">{s.className}</dd>
                  </div>
                </dl>
                <div className="shrink-0 text-center">
                  <QrCode value={qrValue} size={74} className="border border-slate-200" />
                  <div className="text-[9px] text-slate-400 mt-0.5 font-mono-nums">VERIFY</div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="bg-slate-50 border-t border-slate-200 px-4 py-2 flex items-center justify-between text-[10px] text-slate-500">
                <span className="font-mono-nums">{state.settings.phone}</span>
                <span>Principal Sign</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

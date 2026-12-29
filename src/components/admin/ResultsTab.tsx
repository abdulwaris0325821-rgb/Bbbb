import React, { useMemo, useState } from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import { AcademyState, ResultEntry, SubjectMark } from '../../types';
import { getGrade, ordinal, todayISO } from '../../utils/format';
import { Modal } from '../Modal';

interface ResultsTabProps {
  state: AcademyState;
  onAdd: (entry: ResultEntry) => void;
  onDelete: (id: string) => void;
}

export function ResultsTab({ state, onAdd, onDelete }: ResultsTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [printItem, setPrintItem] = useState<{
    entry: ResultEntry;
    studentName: string;
    fatherName: string;
    course: string;
    total: number;
    obtained: number;
    pct: number;
    grade: string;
    rank: number;
  } | null>(null);

  const [studentId, setStudentId] = useState(state.students[0]?.id || '');
  const [examTitle, setExamTitle] = useState('Final Term 2026');
  const [remarks, setRemarks] = useState('');
  const [subjects, setSubjects] = useState<SubjectMark[]>([
    { subject: 'Theory', total: 100, obtained: 85 },
    { subject: 'Practical', total: 100, obtained: 90 },
  ]);

  // Compute percentage and auto-position (1st, 2nd, 3rd...) per course + examTitle
  const rankedResults = useMemo(() => {
    const enriched = state.results.map((entry) => {
      const student = state.students.find((s) => s.id === entry.studentId);
      const total = entry.subjects.reduce((a, s) => a + Number(s.total || 0), 0);
      const obtained = entry.subjects.reduce((a, s) => a + Number(s.obtained || 0), 0);
      const pct = total > 0 ? (obtained / total) * 100 : 0;
      return {
        entry,
        studentName: student?.name || entry.studentId,
        fatherName: student?.fatherName || '-',
        course: student?.course || 'General',
        total,
        obtained,
        pct,
        grade: getGrade(pct),
        rank: 0,
      };
    });

    // Group by course + examTitle
    const groups: Record<string, typeof enriched> = {};
    enriched.forEach((item) => {
      const key = `${item.course}__${item.entry.examTitle}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });

    Object.values(groups).forEach((group) => {
      group.sort((a, b) => b.pct - a.pct);
      group.forEach((item, idx) => {
        item.rank = idx + 1;
      });
    });

    return enriched.sort((a, b) => {
      const courseCmp = a.course.localeCompare(b.course);
      if (courseCmp !== 0) return courseCmp;
      return a.rank - b.rank;
    });
  }, [state.results, state.students]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;
    onAdd({
      id: `RES-${101 + state.results.length}`,
      studentId,
      examTitle: examTitle.trim() || 'Final Term 2026',
      date: todayISO(),
      subjects: subjects.filter((s) => s.subject.trim()),
      remarks: remarks.trim(),
    });
    setModalOpen(false);
    setRemarks('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Exam Results & Automatic Positions
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            1st, 2nd, and 3rd positions are calculated automatically per course and exam title.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131B24] text-sm font-medium cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print All</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStudentId(state.students[0]?.id || '');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Marks</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden no-print">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-medium">Position</th>
                <th className="py-3 px-4 text-start font-medium">Student</th>
                <th className="py-3 px-4 text-start font-medium">Course / Exam</th>
                <th className="py-3 px-4 text-end font-medium">Marks</th>
                <th className="py-3 px-4 text-end font-medium">Percentage</th>
                <th className="py-3 px-4 text-start font-medium">Grade</th>
                <th className="py-3 px-4 text-end font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rankedResults.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No exam marks added yet.
                  </td>
                </tr>
              ) : (
                rankedResults.map((item) => (
                  <tr key={item.entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono-nums font-bold text-teal-700 dark:text-teal-400">
                      {ordinal(item.rank)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {item.studentName}
                      </div>
                      <div className="text-xs font-mono-nums text-slate-500">
                        {item.entry.studentId}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-900 dark:text-white">{item.course}</div>
                      <div className="text-xs text-slate-500">{item.entry.examTitle}</div>
                    </td>
                    <td className="py-3 px-4 text-end font-mono-nums">
                      {item.obtained} / {item.total}
                    </td>
                    <td className="py-3 px-4 text-end font-mono-nums font-semibold">
                      {item.pct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 font-semibold">{item.grade}</td>
                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPrintItem(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-900 dark:bg-slate-700 text-white text-xs font-medium cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Result Card</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.entry.id)}
                          className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Marks Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Exam Marks">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Student
              </label>
              <select
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              >
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name} ({s.course})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Exam Title
              </label>
              <input
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Subjects & Marks
              </span>
              <button
                type="button"
                onClick={() =>
                  setSubjects((prev) => [...prev, { subject: '', total: 100, obtained: 0 }])
                }
                className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
              >
                + Add Subject
              </button>
            </div>
            {subjects.map((sub, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  placeholder="Subject name"
                  value={sub.subject}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, subject: e.target.value } : x))
                    )
                  }
                  className="col-span-6 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                />
                <input
                  type="number"
                  placeholder="Obt"
                  min={0}
                  value={sub.obtained}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, obtained: Number(e.target.value) } : x
                      )
                    )
                  }
                  className="col-span-2 px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
                />
                <input
                  type="number"
                  placeholder="Total"
                  min={1}
                  value={sub.total}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, total: Number(e.target.value) } : x))
                    )
                  }
                  className="col-span-3 px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
                />
                <button
                  type="button"
                  onClick={() => setSubjects((prev) => prev.filter((_, i) => i !== idx))}
                  className="col-span-1 text-rose-600 flex justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Remarks
            </label>
            <input
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Optional teacher comment"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-teal-700 text-white text-sm font-semibold cursor-pointer"
            >
              Save Marks
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Result Card */}
      {printItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:static print:inset-auto print:bg-white print:p-0">
          <div className="w-full max-w-2xl rounded-xl bg-white text-slate-900 border border-slate-300 shadow-2xl overflow-hidden print-card print:shadow-none">
            <div className="bg-teal-800 text-white px-7 py-5 text-center">
              <div className="font-display font-bold text-2xl">{state.settings.academyName}</div>
              <div className="text-xs text-teal-100 mt-0.5">
                Official Result Card · {printItem.entry.examTitle}
              </div>
            </div>
            <div className="p-7 space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-3 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs text-slate-500 block">Student Name</span>
                  <strong>{printItem.studentName}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Student ID</span>
                  <strong className="font-mono-nums">{printItem.entry.studentId}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Father Name</span>
                  <span>{printItem.fatherName}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Course</span>
                  <span>{printItem.course}</span>
                </div>
              </div>

              <table className="w-full border border-slate-200 text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th className="py-2.5 px-4 text-start border-b border-slate-200">Subject</th>
                    <th className="py-2.5 px-4 text-end border-b border-slate-200">Total Marks</th>
                    <th className="py-2.5 px-4 text-end border-b border-slate-200">Obtained Marks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {printItem.entry.subjects.map((sub, i) => (
                    <tr key={i}>
                      <td className="py-2.5 px-4">{sub.subject}</td>
                      <td className="py-2.5 px-4 text-end font-mono-nums">{sub.total}</td>
                      <td className="py-2.5 px-4 text-end font-mono-nums font-semibold">
                        {sub.obtained}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-bold">
                    <td className="py-2.5 px-4">Total</td>
                    <td className="py-2.5 px-4 text-end font-mono-nums">{printItem.total}</td>
                    <td className="py-2.5 px-4 text-end font-mono-nums">{printItem.obtained}</td>
                  </tr>
                </tbody>
              </table>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Percentage</div>
                  <div className="text-lg font-mono-nums font-bold">
                    {printItem.pct.toFixed(1)}%
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Grade</div>
                  <div className="text-lg font-bold text-teal-800">{printItem.grade}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Position in Class</div>
                  <div className="text-lg font-mono-nums font-bold text-emerald-700">
                    {ordinal(printItem.rank)}
                  </div>
                </div>
              </div>

              {printItem.entry.remarks && (
                <p className="text-xs text-slate-600">
                  <strong>Remarks:</strong> {printItem.entry.remarks}
                </p>
              )}

              <div className="pt-8 flex justify-between text-xs text-slate-500">
                <div className="border-t border-slate-400 pt-1 w-36 text-center">
                  Controller Exams
                </div>
                <div className="border-t border-slate-400 pt-1 w-36 text-center">
                  Principal Sign
                </div>
              </div>
            </div>
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 no-print">
              <button
                type="button"
                onClick={() => setPrintItem(null)}
                className="px-4 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Result Card</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

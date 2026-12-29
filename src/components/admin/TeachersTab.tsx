import React, { useState } from 'react';
import { MessageCircle, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { AcademyState, AttendanceStatus, Teacher } from '../../types';
import { COURSES } from '../../data/seed';
import { buildWhatsAppUrl, formatPKR, todayISO } from '../../utils/format';
import { Avatar } from '../Avatar';
import { Modal } from '../Modal';

interface TeachersTabProps {
  state: AcademyState;
  onAdd: (teacher: Teacher) => void;
  onUpdate: (teacher: Teacher) => void;
  onDelete: (id: string) => void;
  onMarkAttendance: (date: string, teacherId: string, status: AttendanceStatus) => void;
}

export function TeachersTab({
  state,
  onAdd,
  onUpdate,
  onDelete,
  onMarkAttendance,
}: TeachersTabProps) {
  const [date, setDate] = useState(todayISO());
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    salary: 30000,
    course: COURSES[0].name,
    photo: '',
    joinDate: todayISO(),
  });

  const dayMap = state.teacherAttendance[date] || {};
  const totalSalary = state.teachers.reduce((a, t) => a + Number(t.salary || 0), 0);

  const openAdd = () => {
    setEditId(null);
    setForm({
      name: '',
      phone: '',
      salary: 30000,
      course: COURSES[0].name,
      photo: '',
      joinDate: todayISO(),
    });
    setOpen(true);
  };

  const openEdit = (t: Teacher) => {
    setEditId(t.id);
    setForm({
      name: t.name,
      phone: t.phone,
      salary: t.salary,
      course: t.course,
      photo: t.photo,
      joinDate: t.joinDate,
    });
    setOpen(true);
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((p) => ({ ...p, photo: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const teacher: Teacher = {
      id: editId || `TCH-${String(state.teachers.length + 1).padStart(2, '0')}`,
      name: form.name.trim(),
      phone: form.phone.trim(),
      salary: Number(form.salary) || 0,
      course: form.course,
      photo: form.photo,
      joinDate: form.joinDate || todayISO(),
    };
    if (editId) onUpdate(teacher);
    else onAdd(teacher);
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#131B24] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
          />
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Monthly Payroll:{' '}
            <strong className="font-mono-nums text-slate-900 dark:text-white">
              {formatPKR(totalSalary, state.settings.currency)}
            </strong>
          </span>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Teacher</span>
        </button>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-medium">Teacher</th>
                <th className="py-3 px-4 text-start font-medium">Course</th>
                <th className="py-3 px-4 text-start font-medium">Phone</th>
                <th className="py-3 px-4 text-end font-medium">Salary</th>
                <th className="py-3 px-4 text-start font-medium">Attendance ({date})</th>
                <th className="py-3 px-4 text-end font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.teachers.map((t) => {
                const st = dayMap[t.id];
                return (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={t.name} src={t.photo} size="sm" />
                        <div>
                          <div className="font-medium text-slate-900 dark:text-white">{t.name}</div>
                          <div className="text-xs font-mono-nums text-slate-500">{t.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{t.course}</td>
                    <td className="py-3 px-4 font-mono-nums">{t.phone}</td>
                    <td className="py-3 px-4 text-end font-mono-nums">
                      {formatPKR(t.salary, '')}
                    </td>
                    <td className="py-3 px-4">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onMarkAttendance(date, t.id, 'P')}
                          className={`px-2.5 py-1 rounded text-xs font-semibold border cursor-pointer ${
                            st === 'P'
                              ? 'bg-emerald-700 border-emerald-700 text-white'
                              : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          P
                        </button>
                        <button
                          type="button"
                          onClick={() => onMarkAttendance(date, t.id, 'A')}
                          className={`px-2.5 py-1 rounded text-xs font-semibold border cursor-pointer ${
                            st === 'A'
                              ? 'bg-rose-700 border-rose-700 text-white'
                              : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          A
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <a
                          href={buildWhatsAppUrl(
                            t.phone,
                            `Assalam-o-Alaikum ${t.name}, message from ${state.settings.academyName} admin office.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-md text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEdit(t)}
                          className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(t.id)}
                          className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editId ? 'Edit Teacher' : 'Add Teacher'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar name={form.name || 'TR'} src={form.photo} size="lg" />
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Phone / WhatsApp *
              </label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Course
              </label>
              <select
                value={form.course}
                onChange={(e) => setForm((p) => ({ ...p, course: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              >
                {COURSES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Monthly Salary (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={form.salary}
                onChange={(e) => setForm((p) => ({ ...p, salary: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-teal-700 text-white text-sm font-semibold cursor-pointer"
            >
              Save Teacher
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

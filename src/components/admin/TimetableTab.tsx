import React, { useState } from 'react';
import { Pencil, Plus, Printer, Trash2 } from 'lucide-react';
import { AcademyState, TimetableSlot } from '../../types';
import { CLASS_OPTIONS, COURSES } from '../../data/seed';
import { Modal } from '../Modal';

interface TimetableTabProps {
  state: AcademyState;
  onAdd: (slot: TimetableSlot) => void;
  onUpdate: (slot: TimetableSlot) => void;
  onDelete: (id: string) => void;
}

const EMPTY_SLOT: Omit<TimetableSlot, 'id'> = {
  day: 'Mon - Fri',
  time: '09:00 AM - 10:30 AM',
  course: COURSES[0].name,
  className: CLASS_OPTIONS[0],
  teacher: 'Sir Burhan Ullah',
  room: 'Lab 01',
};

export function TimetableTab({ state, onAdd, onUpdate, onDelete }: TimetableTabProps) {
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_SLOT);

  const openAdd = () => {
    setEditId(null);
    setForm({
      ...EMPTY_SLOT,
      teacher: state.teachers[0]?.name || 'Instructor',
    });
    setOpen(true);
  };

  const openEdit = (slot: TimetableSlot) => {
    setEditId(slot.id);
    setForm({
      day: slot.day,
      time: slot.time,
      course: slot.course,
      className: slot.className,
      teacher: slot.teacher,
      room: slot.room,
    });
    setOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      onUpdate({ id: editId, ...form });
    } else {
      onAdd({ id: `TT-${Date.now()}`, ...form });
    }
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Class Timetable
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Changes made here update automatically on the Public Website schedule.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131B24] text-sm font-medium cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Class Slot</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden print-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-medium">Days</th>
                <th className="py-3 px-4 text-start font-medium">Time</th>
                <th className="py-3 px-4 text-start font-medium">Course</th>
                <th className="py-3 px-4 text-start font-medium">Batch</th>
                <th className="py-3 px-4 text-start font-medium">Teacher</th>
                <th className="py-3 px-4 text-start font-medium">Room</th>
                <th className="py-3 px-4 text-end font-medium no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.timetable.map((slot) => (
                <tr key={slot.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">{slot.day}</td>
                  <td className="py-3 px-4 font-mono-nums">{slot.time}</td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                    {slot.course}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{slot.className}</td>
                  <td className="py-3 px-4">{slot.teacher}</td>
                  <td className="py-3 px-4 font-mono-nums">{slot.room}</td>
                  <td className="py-3 px-4 text-end no-print whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(slot)}
                      className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(slot.id)}
                      className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editId ? 'Edit Timetable Slot' : 'Add Timetable Slot'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Days
              </label>
              <input
                required
                value={form.day}
                onChange={(e) => setForm((p) => ({ ...p, day: e.target.value }))}
                placeholder="Mon - Fri"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Time Slot
              </label>
              <input
                required
                value={form.time}
                onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
                placeholder="09:00 AM - 10:30 AM"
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
                Batch
              </label>
              <select
                value={form.className}
                onChange={(e) => setForm((p) => ({ ...p, className: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              >
                {CLASS_OPTIONS.map((cl) => (
                  <option key={cl} value={cl}>
                    {cl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Teacher
              </label>
              <input
                required
                value={form.teacher}
                onChange={(e) => setForm((p) => ({ ...p, teacher: e.target.value }))}
                list="bca-teachers"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              />
              <datalist id="bca-teachers">
                {state.teachers.map((t) => (
                  <option key={t.id} value={t.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Room / Lab
              </label>
              <input
                required
                value={form.room}
                onChange={(e) => setForm((p) => ({ ...p, room: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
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
              Save Slot
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

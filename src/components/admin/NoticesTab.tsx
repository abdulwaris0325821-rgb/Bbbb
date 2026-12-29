import React, { useState } from 'react';
import { Pencil, Pin, Plus, Trash2 } from 'lucide-react';
import { AcademyState, Notice } from '../../types';
import { todayISO } from '../../utils/format';
import { Modal } from '../Modal';

interface NoticesTabProps {
  state: AcademyState;
  onAdd: (notice: Notice) => void;
  onUpdate: (notice: Notice) => void;
  onDelete: (id: string) => void;
}

export function NoticesTab({ state, onAdd, onUpdate, onDelete }: NoticesTabProps) {
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    body: '',
    category: 'General' as Notice['category'],
    date: todayISO(),
    pinned: false,
  });

  const openAdd = () => {
    setEditId(null);
    setForm({ title: '', body: '', category: 'General', date: todayISO(), pinned: false });
    setOpen(true);
  };

  const openEdit = (n: Notice) => {
    setEditId(n.id);
    setForm({
      title: n.title,
      body: n.body,
      category: n.category,
      date: n.date,
      pinned: Boolean(n.pinned),
    });
    setOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editId) onUpdate({ id: editId, ...form });
    else onAdd({ id: `NOT-${Date.now()}`, ...form });
    setOpen(false);
  };

  const sorted = [...state.notices].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return b.date.localeCompare(a.date);
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Notice & Announcement Board
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Published notices appear immediately on the public Home page.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Write Notice</span>
        </button>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
        {sorted.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No notices published yet.</div>
        ) : (
          sorted.map((n) => (
            <div key={n.id} className="p-5 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                  {n.pinned && (
                    <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400 font-semibold">
                      <Pin className="w-3 h-3" />
                      Pinned
                    </span>
                  )}
                  {n.pinned && <span aria-hidden="true">·</span>}
                  <span>{n.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-nums">{n.date}</span>
                </div>
                <h4 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                  {n.title}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {n.body}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(n)}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(n.id)}
                  className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Edit Notice' : 'Write Notice'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Title *
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value as Notice['category'] }))
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              >
                <option>General</option>
                <option>Admission</option>
                <option>Exam</option>
                <option>Holiday</option>
                <option>Event</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Message Body *
            </label>
            <textarea
              rows={4}
              required
              value={form.body}
              onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm((p) => ({ ...p, pinned: e.target.checked }))}
              className="accent-teal-700"
            />
            <span>Pin notice to top of Notice Board</span>
          </label>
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
              Publish Notice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

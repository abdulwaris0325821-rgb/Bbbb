import React, { useMemo, useState } from 'react';
import {
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { AcademyState, Student } from '../../types';
import { CLASS_OPTIONS, COURSES, getCourseFee } from '../../data/seed';
import {
  buildWhatsAppUrl,
  formatPKR,
  nextStudentId,
  todayISO,
} from '../../utils/format';
import { Avatar } from '../Avatar';
import { Modal } from '../Modal';

interface StudentsTabProps {
  state: AcademyState;
  onAdd: (student: Student) => void;
  onUpdate: (student: Student) => void;
  onDelete: (id: string) => void;
}

const EMPTY_FORM = {
  id: '',
  name: '',
  fatherName: '',
  fatherWhatsapp: '',
  photo: '',
  className: CLASS_OPTIONS[0],
  course: COURSES[0].name,
  fee: COURSES[0].fee,
  paid: 0,
  feeStatus: 'Not Bring' as Student['feeStatus'],
  joinDate: todayISO(),
  address: '',
};

export function StudentsTab({ state, onAdd, onUpdate, onDelete }: StudentsTabProps) {
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [classFilter, setClassFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students.filter((s) => {
      if (courseFilter !== 'All' && s.course !== courseFilter) return false;
      if (classFilter !== 'All' && s.className !== classFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.fatherName.toLowerCase().includes(q) ||
        s.fatherWhatsapp.includes(q)
      );
    });
  }, [state.students, search, courseFilter, classFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      id: nextStudentId(state.students.map((s) => s.id)),
      joinDate: todayISO(),
    });
    setModalOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditingId(s.id);
    setForm({
      id: s.id,
      name: s.name,
      fatherName: s.fatherName,
      fatherWhatsapp: s.fatherWhatsapp,
      photo: s.photo,
      className: s.className,
      course: s.course,
      fee: s.fee,
      paid: s.paid,
      feeStatus: s.feeStatus,
      joinDate: s.joinDate,
      address: s.address || '',
    });
    setModalOpen(true);
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, photo: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const fee = Math.max(0, Number(form.fee) || 0);
    const paid = Math.max(0, Number(form.paid) || 0);
    const student: Student = {
      id: form.id.trim() || nextStudentId(state.students.map((s) => s.id)),
      name: form.name.trim(),
      fatherName: form.fatherName.trim(),
      fatherWhatsapp: form.fatherWhatsapp.trim(),
      photo: form.photo,
      className: form.className,
      course: form.course,
      fee,
      paid,
      feeStatus: paid >= fee ? 'Bring' : form.feeStatus,
      joinDate: form.joinDate || todayISO(),
      address: form.address.trim(),
    };
    if (editingId) onUpdate(student);
    else onAdd(student);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[210px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, or father..."
              className="w-full ps-9 pe-3 py-2 rounded-lg bg-white dark:bg-[#131B24] border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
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

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131B24] text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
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
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Print Header */}
      <div className="print-only mb-4">
        <h2 className="text-xl font-bold">{state.settings.academyName} — Student Roster</h2>
        <p className="text-xs text-slate-600">Printed on {todayISO()} · Total records: {filtered.length}</p>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden print-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-medium">Student</th>
                <th className="py-3 px-4 text-start font-medium">Father Name</th>
                <th className="py-3 px-4 text-start font-medium">WhatsApp</th>
                <th className="py-3 px-4 text-start font-medium">Course / Batch</th>
                <th className="py-3 px-4 text-end font-medium">Fee</th>
                <th className="py-3 px-4 text-end font-medium">Paid</th>
                <th className="py-3 px-4 text-end font-medium">Remaining</th>
                <th className="py-3 px-4 text-end font-medium no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    No students match your search criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const rem = Math.max(0, s.fee - s.paid);
                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={s.name} src={s.photo} size="sm" />
                          <div>
                            <div className="font-medium text-slate-900 dark:text-white whitespace-nowrap">
                              {s.name}
                            </div>
                            <div className="text-xs font-mono-nums text-slate-500 dark:text-slate-400">
                              {s.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {s.fatherName}
                      </td>
                      <td className="py-3 px-4 font-mono-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {s.fatherWhatsapp}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="text-slate-900 dark:text-white">{s.course}</div>
                        <div className="text-xs text-slate-500">{s.className}</div>
                      </td>
                      <td className="py-3 px-4 text-end font-mono-nums whitespace-nowrap">
                        {formatPKR(s.fee, '')}
                      </td>
                      <td className="py-3 px-4 text-end font-mono-nums text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        {formatPKR(s.paid, '')}
                      </td>
                      <td
                        className={`py-3 px-4 text-end font-mono-nums font-medium whitespace-nowrap ${
                          rem > 0
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {formatPKR(rem, '')}
                      </td>
                      <td className="py-3 px-4 text-end whitespace-nowrap no-print">
                        <div className="inline-flex items-center gap-1">
                          <a
                            href={buildWhatsAppUrl(
                              s.fatherWhatsapp,
                              `Assalam-o-Alaikum, regarding ${s.name} (${s.id}) enrolled in ${s.course} at ${state.settings.academyName}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="WhatsApp Father"
                            className="p-1.5 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => openEdit(s)}
                            title="Edit Student"
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(s.id)}
                            title="Delete Student"
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? `Edit Student (${editingId})` : 'Add New Student'}
        subtitle="Select a course to auto-fill its standard tuition fee."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar name={form.name || 'BC'} src={form.photo} size="lg" />
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
              </label>
              {form.photo && (
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, photo: '' }))}
                  className="block text-xs text-rose-600 hover:underline cursor-pointer"
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Student ID
              </label>
              <input
                required
                readOnly={Boolean(editingId)}
                value={form.id}
                onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Joining Date
              </label>
              <input
                type="date"
                value={form.joinDate}
                onChange={(e) => setForm((p) => ({ ...p, joinDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Full Name *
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
                Father Name *
              </label>
              <input
                required
                value={form.fatherName}
                onChange={(e) => setForm((p) => ({ ...p, fatherName: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Father WhatsApp *
              </label>
              <input
                required
                value={form.fatherWhatsapp}
                onChange={(e) => setForm((p) => ({ ...p, fatherWhatsapp: e.target.value }))}
                placeholder="03001234567"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Class / Batch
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
                Course
              </label>
              <select
                value={form.course}
                onChange={(e) => {
                  const nextCourse = e.target.value;
                  setForm((p) => ({
                    ...p,
                    course: nextCourse,
                    fee: getCourseFee(nextCourse),
                  }));
                }}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              >
                {COURSES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({formatPKR(c.fee, '')})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Tuition Fee (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={form.fee}
                onChange={(e) => setForm((p) => ({ ...p, fee: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Paid Amount (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={form.paid}
                onChange={(e) => setForm((p) => ({ ...p, paid: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Address
              </label>
              <input
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
            >
              {editingId ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

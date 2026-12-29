import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Plus, Printer, Trash2 } from 'lucide-react';
import { AcademyState, CertificateOrder } from '../../types';
import { COURSES } from '../../data/seed';
import { buildWhatsAppUrl, todayISO } from '../../utils/format';
import { Modal } from '../Modal';
import { QrCode } from '../QrCode';

interface CertificatesTabProps {
  state: AcademyState;
  onAdd: (order: CertificateOrder) => void;
  onUpdateStatus: (id: string, status: CertificateOrder['status']) => void;
  onDelete: (id: string) => void;
}

export function CertificatesTab({
  state,
  onAdd,
  onUpdateStatus,
  onDelete,
}: CertificatesTabProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | CertificateOrder['status']>('All');
  const [printCert, setPrintCert] = useState<CertificateOrder | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    fatherName: '',
    whatsapp: '',
    city: 'Peshawar',
    course: COURSES[0].name,
    type: 'Regular' as CertificateOrder['type'],
    grade: 'A',
  });

  const filtered = state.certificates.filter(
    (c) => statusFilter === 'All' || c.status === statusFilter
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onAdd({
      id: `CERT-${101 + state.certificates.length}`,
      name: form.name.trim(),
      fatherName: form.fatherName.trim(),
      whatsapp: form.whatsapp.trim(),
      city: form.city.trim(),
      course: form.course,
      type: form.type,
      status: 'Pending',
      requestDate: todayISO(),
      grade: form.grade,
    });
    setAddOpen(false);
    setForm({
      name: '',
      fatherName: '',
      whatsapp: '',
      city: 'Peshawar',
      course: COURSES[0].name,
      type: 'Regular',
      grade: 'A',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/60 dark:bg-slate-800/80">
          {(['All', 'Pending', 'Ready', 'Delivered'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                statusFilter === st
                  ? 'bg-white dark:bg-[#131B24] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Order</span>
        </button>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden no-print">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-medium">Order / Student</th>
                <th className="py-3 px-4 text-start font-medium">Father / City</th>
                <th className="py-3 px-4 text-start font-medium">Course / Type</th>
                <th className="py-3 px-4 text-start font-medium">Status</th>
                <th className="py-3 px-4 text-end font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No certificate orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const readyMsg = `Assalam-o-Alaikum ${c.name}! Your ${c.type} certificate (${c.id}) for ${c.course} is READY at ${state.settings.academyName}. Please visit the office to collect it.`;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 dark:text-white">{c.name}</div>
                        <div className="text-xs font-mono-nums text-slate-500">
                          {c.id} · {c.requestDate}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-700 dark:text-slate-300">{c.fatherName}</div>
                        <div className="text-xs text-slate-500">
                          {c.city} · <span className="font-mono-nums">{c.whatsapp}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-900 dark:text-white">{c.course}</div>
                        <div className="text-xs text-slate-500">{c.type}</div>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={c.status}
                          onChange={(e) =>
                            onUpdateStatus(c.id, e.target.value as CertificateOrder['status'])
                          }
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                            c.status === 'Ready'
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                              : c.status === 'Delivered'
                              ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                              : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Ready">Ready</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(c.id, 'Ready')}
                            title="Mark Ready"
                            className="p-1.5 rounded-md text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrintCert(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-900 dark:bg-slate-700 text-white text-xs font-medium cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Certificate</span>
                          </button>
                          <a
                            href={buildWhatsAppUrl(c.whatsapp, readyMsg)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-700 text-white text-xs font-medium"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Ready WA</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => onDelete(c.id)}
                            className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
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

      {/* Add Order Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Certificate Order">
        <form onSubmit={handleAdd} className="space-y-4">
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
                WhatsApp *
              </label>
              <input
                required
                value={form.whatsapp}
                onChange={(e) => setForm((p) => ({ ...p, whatsapp: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                City
              </label>
              <input
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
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
                Type / Grade
              </label>
              <div className="flex gap-2">
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, type: e.target.value as CertificateOrder['type'] }))
                  }
                  className="flex-1 px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                >
                  <option>Regular</option>
                  <option>Urgent</option>
                  <option>Diploma</option>
                  <option>Short Course</option>
                </select>
                <select
                  value={form.grade}
                  onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))}
                  className="w-20 px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
                >
                  <option>A+</option>
                  <option>A</option>
                  <option>B</option>
                  <option>C</option>
                </select>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-teal-700 text-white text-sm font-semibold cursor-pointer"
            >
              Create Order
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Formal Landscape Certificate */}
      {printCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 print:static print:inset-auto print:bg-white print:p-0">
          <div className="w-full max-w-4xl bg-white text-slate-900 rounded-xl shadow-2xl overflow-hidden print-landscape print-card print:shadow-none">
            <div className="p-8 sm:p-10 m-3 border-[6px] border-double border-teal-800 text-center relative">
              <div className="text-xs font-mono-nums tracking-widest text-teal-800">
                CERTIFICATE NO. {printCert.id} · {printCert.type.toUpperCase()}
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 mt-3 tracking-tight">
                {state.settings.academyName}
              </h2>
              <p className="text-xs text-slate-500 mt-1">{state.settings.address}</p>

              <div className="my-6 text-xs tracking-[0.25em] text-teal-800 font-semibold">
                CERTIFICATE OF ACHIEVEMENT
              </div>

              <p className="text-sm text-slate-600">This is to certify that</p>
              <div className="font-display font-bold text-3xl sm:text-4xl text-slate-900 mt-2 pb-1 border-b-2 border-slate-300 inline-block px-8">
                {printCert.name}
              </div>
              <p className="text-sm text-slate-600 mt-3">
                Son / Daughter of <strong className="text-slate-900">{printCert.fatherName}</strong> · City: {printCert.city}
              </p>

              <p className="text-base text-slate-700 max-w-xl mx-auto mt-5 leading-relaxed">
                has successfully completed the prescribed course in{' '}
                <strong className="text-teal-900">{printCert.course}</strong> with Grade{' '}
                <strong className="text-slate-900">{printCert.grade || 'A'}</strong> and demonstrated commendable practical proficiency.
              </p>

              <div className="mt-10 pt-4 flex items-end justify-between gap-6">
                <div className="text-center w-44">
                  <div className="font-mono-nums text-sm font-medium pb-1 border-b border-slate-400">
                    {printCert.issueDate || todayISO()}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Date of Issue</div>
                </div>

                <div className="text-center shrink-0">
                  <QrCode
                    value={`BCA-CERT|${printCert.id}|${printCert.name}|${printCert.course}`}
                    size={76}
                    className="border border-slate-300 mx-auto"
                  />
                  <div className="text-[10px] text-slate-400 font-mono-nums mt-1">
                    Scan to Verify
                  </div>
                </div>

                <div className="text-center w-44">
                  <div className="font-display italic text-lg pb-0.5 border-b border-slate-400">
                    {state.settings.principalName}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Principal / Director</div>
                </div>
              </div>
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 no-print">
              <button
                type="button"
                onClick={() => setPrintCert(null)}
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
                <span>Print Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

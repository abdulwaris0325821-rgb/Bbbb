import React, { useMemo, useState } from 'react';
import { MessageCircle, Plus, Printer, Receipt } from 'lucide-react';
import { AcademyState, FeePayment, Student } from '../../types';
import { buildWhatsAppUrl, formatPKR, todayISO } from '../../utils/format';
import { Modal } from '../Modal';

interface FeesTabProps {
  state: AcademyState;
  onToggleFeeStatus: (studentId: string) => void;
  onRecordPayment: (payment: FeePayment) => void;
}

export function FeesTab({ state, onToggleFeeStatus, onRecordPayment }: FeesTabProps) {
  const [filter, setFilter] = useState<'all' | 'due' | 'paid'>('all');
  const [payStudent, setPayStudent] = useState<Student | null>(null);
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<FeePayment['method']>('Cash');
  const [note, setNote] = useState('');
  const [receiptView, setReceiptView] = useState<FeePayment | null>(null);

  const filtered = useMemo(() => {
    return state.students.filter((s) => {
      const rem = Math.max(0, s.fee - s.paid);
      if (filter === 'due') return rem > 0;
      if (filter === 'paid') return rem === 0;
      return true;
    });
  }, [state.students, filter]);

  const totalReceived = state.students.reduce((a, s) => a + s.paid, 0);
  const totalRemaining = state.students.reduce((a, s) => a + Math.max(0, s.fee - s.paid), 0);

  const openPay = (s: Student) => {
    const rem = Math.max(0, s.fee - s.paid);
    setPayStudent(s);
    setAmount(rem > 0 ? rem : 0);
    setMethod('Cash');
    setNote('');
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payStudent || amount <= 0) return;
    const newPaid = payStudent.paid + Number(amount);
    const remainingAfter = Math.max(0, payStudent.fee - newPaid);
    const payment: FeePayment = {
      id: `RCP-${new Date().getFullYear()}-${String(state.payments.length + 1).padStart(3, '0')}`,
      studentId: payStudent.id,
      studentName: payStudent.name,
      fatherName: payStudent.fatherName,
      course: payStudent.course,
      amount: Number(amount),
      date: todayISO(),
      remainingAfter,
      method,
      note: note.trim(),
    };
    onRecordPayment(payment);
    setPayStudent(null);
    setReceiptView(payment);
  };

  const openLatestSlip = (s: Student) => {
    const existing = [...state.payments]
      .filter((p) => p.studentId === s.id)
      .sort((a, b) => b.date.localeCompare(a.date))[0];
    if (existing) {
      setReceiptView(existing);
    } else {
      setReceiptView({
        id: `SLIP-${s.id}`,
        studentId: s.id,
        studentName: s.name,
        fatherName: s.fatherName,
        course: s.course,
        amount: s.paid,
        date: todayISO(),
        remainingAfter: Math.max(0, s.fee - s.paid),
        method: 'Cash',
        note: 'Fee summary slip',
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Top summary & filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/60 dark:bg-slate-800/80 w-fit">
          {[
            { k: 'all', label: `All (${state.students.length})` },
            {
              k: 'due',
              label: `Remaining (${state.students.filter((s) => s.fee - s.paid > 0).length})`,
            },
            {
              k: 'paid',
              label: `Cleared (${state.students.filter((s) => s.fee - s.paid <= 0).length})`,
            },
          ].map((item) => (
            <button
              key={item.k}
              type="button"
              onClick={() => setFilter(item.k as 'all' | 'due' | 'paid')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                filter === item.k
                  ? 'bg-white dark:bg-[#131B24] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-5 text-sm">
          <div>
            <span className="text-xs text-slate-500">Received: </span>
            <strong className="font-mono-nums text-emerald-700 dark:text-emerald-400">
              {formatPKR(totalReceived, state.settings.currency)}
            </strong>
          </div>
          <div>
            <span className="text-xs text-slate-500">Remaining: </span>
            <strong className="font-mono-nums text-amber-700 dark:text-amber-400">
              {formatPKR(totalRemaining, state.settings.currency)}
            </strong>
          </div>
        </div>
      </div>

      {/* Fee Bring / Not Bring Table */}
      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden no-print">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-medium">Student</th>
                <th className="py-3 px-4 text-start font-medium">Course</th>
                <th className="py-3 px-4 text-end font-medium">Total Fee</th>
                <th className="py-3 px-4 text-end font-medium">Paid</th>
                <th className="py-3 px-4 text-end font-medium">Remaining</th>
                <th className="py-3 px-4 text-start font-medium">Bring Status</th>
                <th className="py-3 px-4 text-end font-medium">WhatsApp & Slip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((s) => {
                const rem = Math.max(0, s.fee - s.paid);
                const bringMsg = `Assalam-o-Alaikum! Thank you for sending the fee for ${s.name} (${s.id}, ${s.course}) at ${state.settings.academyName}. Paid: PKR ${s.paid}. Remaining: PKR ${rem}.`;
                const notBringMsg = `Assalam-o-Alaikum! Gentle reminder from ${state.settings.academyName}: Fee for ${s.name} (${s.id}, ${s.course}) has not been received yet. Remaining balance: PKR ${rem}.`;
                return (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 dark:text-white">{s.name}</div>
                      <div className="text-xs font-mono-nums text-slate-500">
                        {s.id} · {s.fatherName}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{s.course}</td>
                    <td className="py-3 px-4 text-end font-mono-nums">{formatPKR(s.fee, '')}</td>
                    <td className="py-3 px-4 text-end font-mono-nums text-emerald-700 dark:text-emerald-400">
                      {formatPKR(s.paid, '')}
                    </td>
                    <td
                      className={`py-3 px-4 text-end font-mono-nums font-medium ${
                        rem > 0
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {formatPKR(rem, '')}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onToggleFeeStatus(s.id)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                          s.feeStatus === 'Bring'
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                            : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {s.feeStatus === 'Bring' ? 'Fee Bring' : 'Not Bring'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openPay(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Pay</span>
                        </button>
                        <a
                          href={buildWhatsAppUrl(
                            s.fatherWhatsapp,
                            s.feeStatus === 'Bring' ? bringMsg : notBringMsg
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={
                            s.feeStatus === 'Bring'
                              ? 'Send Fee Bring WhatsApp'
                              : 'Send Fee Not Bring WhatsApp'
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>{s.feeStatus === 'Bring' ? 'Bring WA' : 'Remind WA'}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => openLatestSlip(s)}
                          className="p-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Print Fee Receipt Slip"
                        >
                          <Receipt className="w-3.5 h-3.5" />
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

      {/* Record Payment Modal */}
      <Modal
        open={Boolean(payStudent)}
        onClose={() => setPayStudent(null)}
        title="Collect Fee Payment"
        subtitle={
          payStudent
            ? `${payStudent.name} (${payStudent.id}) — Remaining: ${formatPKR(
                Math.max(0, payStudent.fee - payStudent.paid)
              )}`
            : ''
        }
        maxWidth="max-w-md"
      >
        <form onSubmit={handlePaySubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Amount Received (PKR)
            </label>
            <input
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Payment Method
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as FeePayment['method'])}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
            >
              <option value="Cash">Cash</option>
              <option value="EasyPaisa">EasyPaisa</option>
              <option value="JazzCash">JazzCash</option>
              <option value="Bank">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Note (Optional)
            </label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Monthly tuition installment"
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPayStudent(null)}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
            >
              Save & View Slip
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Fee Receipt Modal + Print View */}
      {receiptView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:static print:inset-auto print:bg-white print:p-0">
          <div className="w-full max-w-md rounded-xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden print-card print:shadow-none print:border-slate-400">
            <div className="bg-teal-800 text-white px-6 py-4 text-center">
              <div className="font-display font-bold text-lg tracking-tight">
                {state.settings.academyName}
              </div>
              <div className="text-xs text-teal-100 mt-0.5">Official Fee Receipt Slip</div>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex justify-between text-xs border-b border-dashed border-slate-300 pb-3">
                <span className="font-mono-nums">Receipt: <strong>{receiptView.id}</strong></span>
                <span className="font-mono-nums">Date: <strong>{receiptView.date}</strong></span>
              </div>
              <dl className="space-y-2">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Student Name</dt>
                  <dd className="font-semibold text-end">{receiptView.studentName}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Father Name</dt>
                  <dd className="text-end">{receiptView.fatherName}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Student ID</dt>
                  <dd className="font-mono-nums text-end">{receiptView.studentId}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Course</dt>
                  <dd className="text-end">{receiptView.course}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Payment Method</dt>
                  <dd className="text-end">{receiptView.method}</dd>
                </div>
              </dl>
              <div className="border-t border-b border-slate-200 py-3 space-y-1.5">
                <div className="flex justify-between text-base font-bold">
                  <span>Amount Paid</span>
                  <span className="font-mono-nums text-emerald-700">
                    {formatPKR(receiptView.amount, state.settings.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Remaining Balance</span>
                  <span className="font-mono-nums font-semibold text-amber-700">
                    {formatPKR(receiptView.remainingAfter, state.settings.currency)}
                  </span>
                </div>
              </div>
              <div className="pt-6 flex justify-between text-xs text-slate-500">
                <div className="border-t border-slate-400 pt-1 w-32 text-center">Depositor Sign</div>
                <div className="border-t border-slate-400 pt-1 w-32 text-center">Accountant Sign</div>
              </div>
              <div className="text-[11px] text-center text-slate-500 pt-2">
                {state.settings.address} · {state.settings.phone}
              </div>
            </div>
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 no-print">
              <button
                type="button"
                onClick={() => setReceiptView(null)}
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
                <span>Print Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

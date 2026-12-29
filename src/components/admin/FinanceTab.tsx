import React, { useState } from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import { AcademyState, FinanceEntry } from '../../types';
import { formatPKR, todayISO } from '../../utils/format';
import { Modal } from '../Modal';

interface FinanceTabProps {
  state: AcademyState;
  onAdd: (entry: FinanceEntry) => void;
  onDelete: (id: string) => void;
}

const EXPENSE_CATEGORIES = ['Rent', 'Electricity Bill', 'Chai', 'Internet', 'Salary', 'Stationery', 'Maintenance', 'Other'];
const INCOME_CATEGORIES = ['Admission Fee', 'Certificate Fee', 'Exam Fee', 'Workshop', 'Other'];

export function FinanceTab({ state, onAdd, onDelete }: FinanceTabProps) {
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('Rent');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState(0);
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');

  const feeCollected = state.students.reduce((a, s) => a + Number(s.paid || 0), 0);
  const manualIncome = state.finance
    .filter((f) => f.type === 'income')
    .reduce((a, f) => a + Number(f.amount || 0), 0);
  const totalIncome = feeCollected + manualIncome;
  const totalExpense = state.finance
    .filter((f) => f.type === 'expense')
    .reduce((a, f) => a + Number(f.amount || 0), 0);
  const profit = totalIncome - totalExpense;

  const list = [...state.finance]
    .filter((f) => filterType === 'all' || f.type === filterType)
    .sort((a, b) => b.date.localeCompare(a.date));

  const openModal = (entryType: 'income' | 'expense') => {
    setType(entryType);
    setCategory(entryType === 'expense' ? 'Chai' : 'Admission Fee');
    setTitle('');
    setAmount(0);
    setDate(todayISO());
    setNote('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || amount <= 0) return;
    onAdd({
      id: `FIN-${Date.now()}`,
      type,
      category,
      title: title.trim(),
      amount: Number(amount),
      date: date || todayISO(),
      note: note.trim(),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* KPI Totals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print-card">
        <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Student Tuition Fees</div>
          <div className="text-xl font-mono-nums font-bold text-teal-700 dark:text-teal-400 mt-1">
            {formatPKR(feeCollected, state.settings.currency)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Income (incl. Fees)</div>
          <div className="text-xl font-mono-nums font-bold text-emerald-700 dark:text-emerald-400 mt-1">
            {formatPKR(totalIncome, state.settings.currency)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Expenses</div>
          <div className="text-xl font-mono-nums font-bold text-rose-700 dark:text-rose-400 mt-1">
            {formatPKR(totalExpense, state.settings.currency)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Net Profit (Auto)</div>
          <div
            className={`text-xl font-mono-nums font-bold mt-1 ${
              profit >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {formatPKR(profit, state.settings.currency)}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/60 dark:bg-slate-800/80">
          {(['all', 'income', 'expense'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilterType(k)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize cursor-pointer ${
                filterType === k
                  ? 'bg-white dark:bg-[#131B24] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openModal('income')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Income</span>
          </button>
          <button
            type="button"
            onClick={() => openModal('expense')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Expense</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131B24] text-xs font-medium cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden print-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-medium">Date</th>
                <th className="py-3 px-4 text-start font-medium">Type</th>
                <th className="py-3 px-4 text-start font-medium">Category</th>
                <th className="py-3 px-4 text-start font-medium">Description</th>
                <th className="py-3 px-4 text-end font-medium">Amount</th>
                <th className="py-3 px-4 text-end font-medium no-print">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {list.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No income or expense entries found.
                  </td>
                </tr>
              ) : (
                list.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono-nums whitespace-nowrap">{f.date}</td>
                    <td className="py-3 px-4 text-xs font-semibold capitalize">
                      <span
                        className={
                          f.type === 'income'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }
                      >
                        {f.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{f.category}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 dark:text-white">{f.title}</div>
                      {f.note && <div className="text-xs text-slate-500">{f.note}</div>}
                    </td>
                    <td
                      className={`py-3 px-4 text-end font-mono-nums font-semibold whitespace-nowrap ${
                        f.type === 'income'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {f.type === 'income' ? '+' : '-'} {formatPKR(f.amount, '')}
                    </td>
                    <td className="py-3 px-4 text-end no-print">
                      <button
                        type="button"
                        onClick={() => onDelete(f.id)}
                        className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={type === 'income' ? 'Add Income Entry' : 'Add Expense Entry'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              >
                {(type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Title *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'expense' ? 'e.g., Office Chai, Rent, Electric Bill' : 'e.g., Certificate fee'}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Amount (PKR) *
            </label>
            <input
              type="number"
              min={1}
              required
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Note (Optional)
            </label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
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
              Save Entry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

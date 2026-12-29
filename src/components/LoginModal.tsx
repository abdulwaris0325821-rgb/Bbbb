import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { AcademyState, Language } from '../types';
import { t } from '../i18n';
import { Modal } from './Modal';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  settings: AcademyState['settings'];
  lang: Language;
}

export function LoginModal({ open, onClose, onSuccess, settings, lang }: LoginModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = settings.adminPassword || '1234';
    if (password === expected) {
      setError('');
      setPassword('');
      onSuccess();
    } else {
      setError(t(lang, 'invalidPassword'));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t(lang, 'loginTitle')}
      subtitle={t(lang, 'loginSub')}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70">
          <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Restricted access. Only administrators can view student records, attendance sheets, fee ledgers, and financial reports.
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            {t(lang, 'password')}
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError('');
            }}
            placeholder="Enter password (default: 1234)"
            autoFocus
            className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm focus:border-teal-600 outline-none"
          />
          {error && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1.5">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {t(lang, 'cancel')}
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors cursor-pointer"
          >
            {t(lang, 'signIn')}
          </button>
        </div>
      </form>
    </Modal>
  );
}

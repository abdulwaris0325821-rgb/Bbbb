import React, { useState } from 'react';
import { CloudUpload, Download, RotateCcw, Save, Upload } from 'lucide-react';
import { AcademySettings, AcademyState } from '../../types';
import { downloadTextFile } from '../../utils/gasExport';
import { todayISO } from '../../utils/format';

interface BackupTabProps {
  state: AcademyState;
  onUpdateSettings: (settings: AcademySettings) => void;
  onRestore: (newState: AcademyState) => void;
  onResetDemo: () => void;
}

export function BackupTab({ state, onUpdateSettings, onRestore, onResetDemo }: BackupTabProps) {
  const [settings, setSettings] = useState<AcademySettings>(state.settings);
  const [statusMsg, setStatusMsg] = useState('');
  const [syncing, setSyncing] = useState(false);

  const handleDownloadBackup = () => {
    downloadTextFile(
      `burhan-academy-backup-${todayISO()}.json`,
      JSON.stringify(state, null, 2),
      'application/json'
    );
    setStatusMsg('JSON backup downloaded.');
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AcademyState;
        if (Array.isArray(parsed.students) && parsed.settings) {
          onRestore(parsed);
          setSettings(parsed.settings);
          setStatusMsg('Backup restored successfully.');
        } else {
          setStatusMsg('Invalid backup structure.');
        }
      } catch {
        setStatusMsg('Could not parse JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(settings);
    setStatusMsg('Academy settings saved.');
  };

  const handleGasSync = async () => {
    if (!settings.gasWebAppUrl.trim()) {
      setStatusMsg('Paste your deployed Google Apps Script Web App URL first.');
      return;
    }
    setSyncing(true);
    setStatusMsg('Syncing to Google Sheets...');
    try {
      const res = await fetch(settings.gasWebAppUrl.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          action: 'syncAll',
          password: settings.adminPassword || '1234',
          state: { ...state, settings },
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      setStatusMsg(json.ok ? 'Synced all records to Google Sheets.' : `Sync failed: ${json.error || 'Unknown error'}`);
    } catch {
      setStatusMsg('Network or CORS issue contacting Web App URL. Verify deployment is set to Anyone.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className="px-4 py-3 rounded-lg bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-sm text-teal-800 dark:text-teal-300">
          {statusMsg}
        </div>
      )}

      {/* Backup & Restore */}
      <div className="p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Local Backup & Restore
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Download all students, attendance, fees, results, certificates, finance, and settings as a single JSON file.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download JSON Backup</span>
          </button>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-sm font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
            <Upload className="w-4 h-4" />
            <span>Restore JSON Backup</span>
            <input type="file" accept=".json" onChange={handleRestoreFile} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => {
              onResetDemo();
              setStatusMsg('Demo records restored.');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 text-sm font-medium hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Sample Data</span>
          </button>
        </div>
      </div>

      {/* Academy Settings & GAS URL */}
      <form
        onSubmit={handleSaveSettings}
        className="p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 space-y-5"
      >
        <div>
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Academy Settings & Google Sheets Sync
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Default admin password is <strong className="font-mono-nums">1234</strong>. Update your contact info, map embed, or connect your deployed Apps Script Web App URL.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Academy Name
            </label>
            <input
              value={settings.academyName}
              onChange={(e) => setSettings((p) => ({ ...p, academyName: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Principal Name
            </label>
            <input
              value={settings.principalName}
              onChange={(e) => setSettings((p) => ({ ...p, principalName: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Phone Number
            </label>
            <input
              value={settings.phone}
              onChange={(e) => setSettings((p) => ({ ...p, phone: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Office WhatsApp
            </label>
            <input
              value={settings.whatsapp}
              onChange={(e) => setSettings((p) => ({ ...p, whatsapp: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Campus Address
            </label>
            <input
              value={settings.address}
              onChange={(e) => setSettings((p) => ({ ...p, address: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Admin Password
            </label>
            <input
              type="text"
              value={settings.adminPassword}
              onChange={(e) => setSettings((p) => ({ ...p, adminPassword: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Google Apps Script Web App URL (Optional)
            </label>
            <input
              value={settings.gasWebAppUrl}
              onChange={(e) => setSettings((p) => ({ ...p, gasWebAppUrl: e.target.value }))}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm font-mono-nums"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>
          <button
            type="button"
            disabled={syncing}
            onClick={handleGasSync}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
          >
            <CloudUpload className="w-4 h-4" />
            <span>{syncing ? 'Syncing...' : 'Push All Data to Google Sheets'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

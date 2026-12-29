import { useState } from 'react';
import { Archive, Check, Copy, Download, FileCode, FileText } from 'lucide-react';
import {
  downloadGasZip,
  downloadTextFile,
  GAS_CODE_GS,
  SETUP_INSTRUCTIONS_MD,
  STANDALONE_INDEX_HTML,
} from '../../utils/gasExport';

type FileKey = 'codegs' | 'indexhtml' | 'setup';

export function ExportGasTab() {
  const [active, setActive] = useState<FileKey>('setup');
  const [copied, setCopied] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);

  const fileMap: Record<FileKey, { name: string; content: string; mime: string }> = {
    codegs: { name: 'Code.gs', content: GAS_CODE_GS, mime: 'text/plain;charset=utf-8' },
    indexhtml: { name: 'index.html', content: STANDALONE_INDEX_HTML, mime: 'text/html;charset=utf-8' },
    setup: { name: 'SETUP_INSTRUCTIONS.md', content: SETUP_INSTRUCTIONS_MD, mime: 'text/markdown;charset=utf-8' },
  };

  const current = fileMap[active];

  const handleCopy = () => {
    navigator.clipboard?.writeText(current.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleZip = async () => {
    setZipBusy(true);
    try {
      await downloadGasZip();
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Download Banner */}
      <div className="p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="max-w-2xl">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Google Apps Script + Google Sheets Deliverables
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            Download the complete deployment bundle containing <span className="font-mono-nums">Code.gs</span> (auto-creates all 13 Google Sheets tabs), the standalone single-file <span className="font-mono-nums">index.html</span> (with localStorage, password <span className="font-mono-nums">1234</span>, and optional Sheets sync), and step-by-step setup instructions in English and Urdu.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={zipBusy}
            onClick={handleZip}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Archive className="w-4 h-4" />
            <span>{zipBusy ? 'Building ZIP...' : 'Download Full ZIP'}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile('Code.gs', GAS_CODE_GS)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Code.gs</span>
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile('index.html', STANDALONE_INDEX_HTML, 'text/html;charset=utf-8')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>index.html</span>
          </button>
        </div>
      </div>

      {/* File Viewer */}
      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {[
              { k: 'setup' as FileKey, label: 'SETUP_INSTRUCTIONS.md', icon: FileText },
              { k: 'codegs' as FileKey, label: 'Code.gs', icon: FileCode },
              { k: 'indexhtml' as FileKey, label: 'index.html', icon: FileCode },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.k}
                  type="button"
                  onClick={() => {
                    setActive(item.k);
                    setCopied(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                    active === item.k
                      ? 'bg-white dark:bg-[#131B24] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile(current.name, current.content, current.mime)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>
        <pre
          dir="ltr"
          className="p-5 text-xs font-mono-nums leading-relaxed overflow-auto max-h-[520px] bg-slate-50 dark:bg-[#0B1117] text-slate-800 dark:text-slate-200 whitespace-pre"
        >
          {current.content}
        </pre>
      </div>
    </div>
  );
}

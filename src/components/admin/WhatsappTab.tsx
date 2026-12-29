import { useMemo, useState } from 'react';
import { CheckCircle2, Copy, MessageCircle, Send } from 'lucide-react';
import { AcademyState, BroadcastLog } from '../../types';
import { COURSES } from '../../data/seed';
import { buildWhatsAppUrl, todayISO } from '../../utils/format';

interface WhatsappTabProps {
  state: AcademyState;
  onLogBroadcast: (log: BroadcastLog) => void;
}

const TEMPLATES = [
  {
    label: 'Holiday Message',
    text: 'Assalam-o-Alaikum from Burhan Computer Academy. Please note that the academy will remain CLOSED tomorrow due to a holiday. Regular classes will resume the following day.',
  },
  {
    label: 'Exam Message',
    text: 'Assalam-o-Alaikum from Burhan Computer Academy. Final term examinations begin next Monday. Please ensure your child brings their Student ID Card and arrives 15 minutes early.',
  },
  {
    label: 'Fee Reminder',
    text: 'Assalam-o-Alaikum from Burhan Computer Academy. This is a kind reminder to clear any remaining monthly tuition fee balance before the end of this week. Thank you.',
  },
];

export function WhatsappTab({ state, onLogBroadcast }: WhatsappTabProps) {
  const [audience, setAudience] = useState('All Fathers');
  const [message, setMessage] = useState(TEMPLATES[0].text);
  const [sentIds, setSentIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const recipients = useMemo(() => {
    if (audience === 'All Fathers') return state.students;
    if (audience === 'Fee Defaulters') {
      return state.students.filter((s) => s.fee - s.paid > 0);
    }
    return state.students.filter((s) => s.course === audience);
  }, [state.students, audience]);

  const markSent = (id: string) => {
    setSentIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleSaveLog = () => {
    if (!message.trim()) return;
    onLogBroadcast({
      id: `BRD-${Date.now()}`,
      date: todayISO(),
      audience,
      message: message.trim(),
      recipientCount: recipients.length,
    });
  };

  const handleCopyNumbers = () => {
    const nums = recipients.map((r) => r.fatherWhatsapp).filter(Boolean).join(', ');
    navigator.clipboard?.writeText(nums);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Compose Broadcast Message
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    setMessage(tpl.text);
                    setSentIds([]);
                  }}
                  className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Target Audience
              </label>
              <select
                value={audience}
                onChange={(e) => {
                  setAudience(e.target.value);
                  setSentIds([]);
                }}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm"
              >
                <option value="All Fathers">All Fathers ({state.students.length})</option>
                <option value="Fee Defaulters">
                  Fee Remaining Only ({state.students.filter((s) => s.fee - s.paid > 0).length})
                </option>
                {COURSES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} Fathers
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={handleCopyNumbers}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied!' : 'Copy Numbers'}</span>
              </button>
              <button
                type="button"
                onClick={handleSaveLog}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Save Broadcast Log</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Message Text
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1117] border border-slate-300 dark:border-slate-700 text-sm leading-relaxed"
            />
          </div>
        </div>

        {/* History */}
        <div className="lg:col-span-5 p-6 rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-3">
            Broadcast History
          </h3>
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {state.broadcasts.length === 0 ? (
              <p className="text-sm text-slate-500">No broadcasts logged yet.</p>
            ) : (
              [...state.broadcasts]
                .reverse()
                .map((b) => (
                  <div
                    key={b.id}
                    className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0"
                  >
                    <div className="text-xs text-slate-500 font-mono-nums">
                      {b.date} · {b.audience} · {b.recipientCount} recipients
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 line-clamp-2">
                      {b.message}
                    </p>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>

      {/* Recipient Launch List */}
      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
            Recipients ({recipients.length}) — Sent {sentIds.length}/{recipients.length}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-2.5 px-4 text-start font-medium">Student</th>
                <th className="py-2.5 px-4 text-start font-medium">Father</th>
                <th className="py-2.5 px-4 text-start font-medium">WhatsApp</th>
                <th className="py-2.5 px-4 text-start font-medium">Course</th>
                <th className="py-2.5 px-4 text-end font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recipients.map((s) => {
                const isSent = sentIds.includes(s.id);
                const personalized = `${message}\n\n(Student: ${s.name} · ${s.id})`;
                return (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-4 font-medium">{s.name}</td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                      {s.fatherName}
                    </td>
                    <td className="py-2.5 px-4 font-mono-nums">{s.fatherWhatsapp}</td>
                    <td className="py-2.5 px-4">{s.course}</td>
                    <td className="py-2.5 px-4 text-end">
                      <a
                        href={buildWhatsAppUrl(s.fatherWhatsapp, personalized)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => markSent(s.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white transition-colors ${
                          isSent
                            ? 'bg-slate-500 hover:bg-slate-600'
                            : 'bg-emerald-700 hover:bg-emerald-800'
                        }`}
                      >
                        {isSent ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <MessageCircle className="w-3.5 h-3.5" />
                        )}
                        <span>{isSent ? 'Opened' : 'Send WhatsApp'}</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { Check, MessageCircle, Trash2, X } from 'lucide-react';
import { AcademyState, AdmissionApplication } from '../../types';
import { buildWhatsAppUrl } from '../../utils/format';
import { Avatar } from '../Avatar';

interface AdmissionsTabProps {
  state: AcademyState;
  onAccept: (app: AdmissionApplication) => void;
  onReject: (id: string) => void;
  onDelete: (id: string) => void;
}

export function AdmissionsTab({ state, onAccept, onReject, onDelete }: AdmissionsTabProps) {
  const sorted = [...state.admissions].sort((a, b) => b.appliedDate.localeCompare(a.appliedDate));

  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
          Online Admission Applications
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Accepting an application automatically registers the applicant in Students with the next BCA ID.
        </p>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#131B24] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-medium">Applicant</th>
                <th className="py-3 px-4 text-start font-medium">Father / WhatsApp</th>
                <th className="py-3 px-4 text-start font-medium">Course / Batch</th>
                <th className="py-3 px-4 text-start font-medium">Status</th>
                <th className="py-3 px-4 text-end font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No online admissions submitted yet.
                  </td>
                </tr>
              ) : (
                sorted.map((app) => {
                  const welcomeMsg = `Assalam-o-Alaikum! Your admission application (${app.id}) for ${app.course} at ${state.settings.academyName} has been ACCEPTED.${
                    app.assignedStudentId ? ` Your Student ID is ${app.assignedStudentId}.` : ''
                  }`;
                  return (
                    <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={app.name} src={app.photo} size="sm" />
                          <div>
                            <div className="font-medium text-slate-900 dark:text-white">
                              {app.name}
                            </div>
                            <div className="text-xs font-mono-nums text-slate-500">
                              {app.id} · {app.appliedDate}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-700 dark:text-slate-300">{app.fatherName}</div>
                        <div className="text-xs font-mono-nums text-slate-500">
                          {app.fatherWhatsapp}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-900 dark:text-white">{app.course}</div>
                        <div className="text-xs text-slate-500">
                          {app.className} · {app.city}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        {app.status === 'Accepted' ? (
                          <span className="text-emerald-700 dark:text-emerald-400">
                            Accepted {app.assignedStudentId ? `(${app.assignedStudentId})` : ''}
                          </span>
                        ) : app.status === 'Rejected' ? (
                          <span className="text-rose-700 dark:text-rose-400">Rejected</span>
                        ) : (
                          <span className="text-amber-700 dark:text-amber-400">Pending</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {app.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onAccept(app)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Accept</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onReject(app.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 text-xs font-semibold cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            </>
                          )}
                          <a
                            href={buildWhatsAppUrl(app.fatherWhatsapp, welcomeMsg)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-md text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                            title="WhatsApp Applicant"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => onDelete(app.id)}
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
    </div>
  );
}

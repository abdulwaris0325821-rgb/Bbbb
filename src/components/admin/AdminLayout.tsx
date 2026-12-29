import React, { useState } from 'react';
import {
  Archive,
  Award,
  BarChart3,
  Bell,
  CalendarClock,
  CreditCard,
  Database,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Receipt,
  Sun,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AdminTab, Language } from '../../types';
import { LANGUAGES, t } from '../../i18n';

interface AdminLayoutProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  academyName: string;
  lang: Language;
  onLangChange: (lang: Language) => void;
  dark: boolean;
  onToggleDark: () => void;
  onBackToSite: () => void;
  onLogout: () => void;
  pendingAdmissions: number;
  pendingCertificates: number;
  children: React.ReactNode;
}

export function AdminLayout({
  activeTab,
  onSelectTab,
  academyName,
  lang,
  onLangChange,
  dark,
  onToggleDark,
  onBackToSite,
  onLogout,
  pendingAdmissions,
  pendingCertificates,
  children,
}: AdminLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'dashboard', label: t(lang, 'dashboard'), icon: LayoutDashboard },
    { id: 'students', label: t(lang, 'students'), icon: Users },
    { id: 'attendance', label: t(lang, 'attendance'), icon: UserCheck },
    { id: 'fees', label: t(lang, 'fees'), icon: Receipt },
    { id: 'idcards', label: t(lang, 'idCards'), icon: CreditCard },
    { id: 'certificates', label: t(lang, 'certificates'), icon: Award, count: pendingCertificates },
    { id: 'results', label: t(lang, 'results'), icon: GraduationCap },
    { id: 'admissions', label: t(lang, 'admissions'), icon: UserPlus, count: pendingAdmissions },
    { id: 'timetable', label: t(lang, 'timetable'), icon: CalendarClock },
    { id: 'teachers', label: t(lang, 'teachers'), icon: Users },
    { id: 'finance', label: t(lang, 'finance'), icon: Wallet },
    { id: 'reports', label: t(lang, 'reports'), icon: BarChart3 },
    { id: 'whatsapp', label: t(lang, 'whatsapp'), icon: MessageSquare },
    { id: 'notices', label: t(lang, 'notices'), icon: Bell },
    { id: 'backup', label: t(lang, 'backup'), icon: Database },
    { id: 'export', label: t(lang, 'gasExport'), icon: Archive },
  ];

  const activeLabel = navItems.find((n) => n.id === activeTab)?.label ?? t(lang, 'dashboard');

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <span className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
          {academyName}
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-teal-700 text-white dark:bg-teal-600'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0 opacity-85" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.count !== undefined && item.count > 0 && (
                <span
                  className={`text-xs font-mono-nums shrink-0 ${
                    isActive ? 'text-teal-100' : 'text-amber-600 dark:text-amber-400 font-semibold'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1 shrink-0">
        <button
          type="button"
          onClick={onBackToSite}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Globe className="w-4 h-4 shrink-0" />
          <span className="truncate">{t(lang, 'backToSite')}</span>
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span className="truncate">{t(lang, 'logout')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F7F9] dark:bg-[#0B1117] text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:start-0 bg-white dark:bg-[#131B24] border-e border-slate-200 dark:border-slate-800 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-slate-950/50 no-print"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-64 max-w-[82vw] h-full bg-white dark:bg-[#131B24] border-e border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:ps-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white/95 dark:bg-[#131B24]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">
                {t(lang, 'adminPanel')}
              </span>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">/</span>
              <h1 className="font-display font-semibold text-base text-slate-900 dark:text-white truncate">
                {activeLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => onLangChange(l.code)}
                  className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    lang === l.code
                      ? 'bg-white dark:bg-[#131B24] text-teal-800 dark:text-teal-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onToggleDark}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

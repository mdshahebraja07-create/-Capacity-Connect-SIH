import React, { useState } from 'react';
import {
  Sparkles,
  ShieldAlert,
  Briefcase,
  GraduationCap,
  Clock,
  ChevronUp,
  X,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';

interface DemoModeFloatingDockProps {
  onNavigate: (view: string) => void;
}

export const DemoModeFloatingDock: React.FC<DemoModeFloatingDockProps> = ({ onNavigate }) => {
  const { user, isAuthenticated, switchPersona } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [isOpen, setIsOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // If user explicitly closed it, show a subtle floating button to bring it back
  if (isDismissed) {
    return (
      <button
        id="reopen-demo-mode-dock-btn"
        onClick={() => setIsDismissed(false)}
        className="fixed bottom-4 left-4 z-40 p-2.5 rounded-full bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30 hover:scale-105 transition-all flex items-center gap-1.5 text-xs font-bold"
        title="Open Demo Mode Switcher"
      >
        <Sparkles className="w-4 h-4 animate-spin-once" />
        <span className="hidden sm:inline">Demo Mode</span>
      </button>
    );
  }

  const getRoleLabel = () => {
    if (!isAuthenticated || !user) return 'Explore as Demo';
    if (user.role === 'ADMIN') return 'Admin (Institutional)';
    if (user.role === 'TRAINER') {
      return user.status === 'APPROVED' ? 'Trainer (Dr. Elena)' : 'Pending Trainer (Marcus)';
    }
    return 'Trainee (Jordan)';
  };

  const getRoleBadgeColor = () => {
    if (!isAuthenticated || !user) return 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40';
    if (user.role === 'ADMIN') return 'bg-rose-500/20 text-rose-600 dark:text-rose-300 border-rose-500/40';
    if (user.role === 'TRAINER') {
      return user.status === 'APPROVED'
        ? 'bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border-indigo-500/40'
        : 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40';
    }
    return 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/40';
  };

  return (
    <div
      id="floating-demo-mode-dock"
      className="fixed bottom-4 left-4 sm:left-6 z-40 max-w-xs sm:max-w-sm"
    >
      {/* Expanded Switcher Card */}
      {isOpen && (
        <div
          className={`mb-2 p-3.5 rounded-2xl shadow-2xl border backdrop-blur-2xl transition-all animate-in slide-in-from-bottom-3 duration-200 ${
            isLight
              ? 'bg-white/95 border-slate-200/90 text-slate-900 shadow-slate-900/15'
              : 'bg-[#0e1017]/95 border-white/15 text-white shadow-black/60'
          }`}
        >
          <div className="flex items-center justify-between pb-2.5 border-b mb-2.5 border-slate-200/70 dark:border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-500 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
                  <span>Demo Mode Roles</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-semibold">
                    1-Click
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-white/50">
                  Switch personas to test permissions & workflows
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
              title="Close panel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            {/* System Administrator */}
            <button
              id="demo-dock-switch-admin"
              onClick={async () => {
                await switchPersona('ADMIN');
                setIsOpen(false);
                onNavigate('dashboard');
              }}
              className={`w-full p-2 rounded-xl text-left border flex items-center justify-between gap-2.5 transition-all text-xs font-medium ${
                user?.role === 'ADMIN'
                  ? isLight
                    ? 'bg-rose-50 border-rose-300 text-rose-950 ring-1 ring-rose-400/40'
                    : 'bg-rose-500/20 border-rose-500/40 text-white ring-1 ring-rose-400/40'
                  : isLight
                  ? 'hover:bg-rose-50/70 border-slate-200 text-slate-800'
                  : 'hover:bg-white/5 border-white/10 text-white/90'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className="font-semibold leading-tight flex items-center gap-1">
                    <span>Admin Workspace</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-white/50 truncate">
                    Course approvals, users & system stats
                  </div>
                </div>
              </div>
              {user?.role === 'ADMIN' ? (
                <span className="shrink-0 flex items-center gap-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                  <Check className="w-3 h-3" /> Active
                </span>
              ) : (
                <span className="text-[10px] text-slate-400 dark:text-white/40 shrink-0 font-mono">
                  Switch
                </span>
              )}
            </button>

            {/* Approved Trainer */}
            <button
              id="demo-dock-switch-trainer"
              onClick={async () => {
                await switchPersona('TRAINER');
                setIsOpen(false);
                onNavigate('dashboard');
              }}
              className={`w-full p-2 rounded-xl text-left border flex items-center justify-between gap-2.5 transition-all text-xs font-medium ${
                user?.role === 'TRAINER' && user.status === 'APPROVED'
                  ? isLight
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-950 ring-1 ring-indigo-400/40'
                    : 'bg-indigo-500/20 border-indigo-500/40 text-white ring-1 ring-indigo-400/40'
                  : isLight
                  ? 'hover:bg-indigo-50/70 border-slate-200 text-slate-800'
                  : 'hover:bg-white/5 border-white/10 text-white/90'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className="font-semibold leading-tight flex items-center gap-1">
                    <span>Approved Trainer</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-white/50 truncate">
                    Dr. Elena Rostova (Course creation & grading)
                  </div>
                </div>
              </div>
              {user?.role === 'TRAINER' && user.status === 'APPROVED' ? (
                <span className="shrink-0 flex items-center gap-0.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">
                  <Check className="w-3 h-3" /> Active
                </span>
              ) : (
                <span className="text-[10px] text-slate-400 dark:text-white/40 shrink-0 font-mono">
                  Switch
                </span>
              )}
            </button>

            {/* Active Trainee */}
            <button
              id="demo-dock-switch-trainee"
              onClick={async () => {
                await switchPersona('TRAINEE');
                setIsOpen(false);
                onNavigate('dashboard');
              }}
              className={`w-full p-2 rounded-xl text-left border flex items-center justify-between gap-2.5 transition-all text-xs font-medium ${
                user?.role === 'TRAINEE'
                  ? isLight
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950 ring-1 ring-emerald-400/40'
                    : 'bg-emerald-500/20 border-emerald-500/40 text-white ring-1 ring-emerald-400/40'
                  : isLight
                  ? 'hover:bg-emerald-50/70 border-slate-200 text-slate-800'
                  : 'hover:bg-white/5 border-white/10 text-white/90'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className="font-semibold leading-tight flex items-center gap-1">
                    <span>Active Trainee</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-white/50 truncate">
                    Jordan Rivera (Learning hub & assessments)
                  </div>
                </div>
              </div>
              {user?.role === 'TRAINEE' ? (
                <span className="shrink-0 flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                  <Check className="w-3 h-3" /> Active
                </span>
              ) : (
                <span className="text-[10px] text-slate-400 dark:text-white/40 shrink-0 font-mono">
                  Switch
                </span>
              )}
            </button>

            {/* Pending Trainer */}
            <button
              id="demo-dock-switch-pending"
              onClick={async () => {
                await switchPersona('PENDING_TRAINER');
                setIsOpen(false);
                onNavigate('dashboard');
              }}
              className={`w-full p-2 rounded-xl text-left border flex items-center justify-between gap-2.5 transition-all text-xs font-medium ${
                user?.role === 'TRAINER' && user.status === 'PENDING'
                  ? isLight
                    ? 'bg-amber-50 border-amber-300 text-amber-950 ring-1 ring-amber-400/40'
                    : 'bg-amber-500/20 border-amber-500/40 text-white ring-1 ring-amber-400/40'
                  : isLight
                  ? 'hover:bg-amber-50/70 border-slate-200 text-slate-800'
                  : 'hover:bg-white/5 border-white/10 text-white/90'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className="font-semibold leading-tight flex items-center gap-1">
                    <span>Pending Trainer</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-white/50 truncate">
                    Marcus Vance (Awaiting institutional approval)
                  </div>
                </div>
              </div>
              {user?.role === 'TRAINER' && user.status === 'PENDING' ? (
                <span className="shrink-0 flex items-center gap-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                  <Check className="w-3 h-3" /> Active
                </span>
              ) : (
                <span className="text-[10px] text-slate-400 dark:text-white/40 shrink-0 font-mono">
                  Switch
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Floating Trigger Pill */}
      <div
        className={`flex items-center gap-1 p-1 rounded-2xl shadow-xl border backdrop-blur-xl transition-all ${
          isLight
            ? 'bg-white/95 border-amber-200/90 text-slate-900 shadow-slate-900/10'
            : 'bg-[#0f1117]/95 border-amber-500/30 text-white shadow-black/50'
        }`}
      >
        <button
          id="demo-mode-floating-dock-trigger"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:opacity-90 transition-all text-left"
          title="Click to switch Demo Role"
        >
          <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-bold shrink-0 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="leading-tight">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <span>Demo Mode</span>
              <ChevronUp
                className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
            </div>
            <div className="text-xs font-semibold truncate max-w-[130px] sm:max-w-[160px]">
              {getRoleLabel()}
            </div>
          </div>
        </button>

        <span
          className={`text-[10px] px-2 py-0.5 rounded-lg border font-semibold hidden sm:inline-block ${getRoleBadgeColor()}`}
        >
          {user?.role || 'Guest'}
        </span>

        <button
          onClick={() => setIsDismissed(true)}
          className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
          title="Minimize Demo Dock"
          aria-label="Minimize Demo Dock"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

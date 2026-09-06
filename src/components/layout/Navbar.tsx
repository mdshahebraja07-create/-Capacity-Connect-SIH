import React, { useState } from 'react';
import {
  Layers,
  User,
  LogOut,
  ShieldAlert,
  Briefcase,
  GraduationCap,
  Clock,
  Menu,
  X,
  Search,
  CheckCircle2,
  ChevronDown,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';
import { NotificationBell } from '../common/NotificationBell.tsx';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenAuth: (mode?: 'login' | 'register', defaultRole?: 'TRAINEE' | 'TRAINER') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onOpenAuth }) => {
  const { user, isAuthenticated, logout, switchPersona } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [personaMenuOpen, setPersonaMenuOpen] = useState(false);

  const getRoleBadge = () => {
    if (!user) return null;
    if (user.role === 'ADMIN') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
          <ShieldAlert className="w-3 h-3" /> Admin
        </span>
      );
    }
    if (user.role === 'TRAINER') {
      const isApproved = user.status === 'APPROVED';
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
            isApproved
              ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
              : 'bg-amber-100 text-amber-800 border-amber-200'
          }`}
        >
          {isApproved ? <Briefcase className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
          {isApproved ? 'Trainer' : 'Pending Trainer'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
        <GraduationCap className="w-3 h-3" /> Trainee
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0c0d12]/75 backdrop-blur-xl border-b border-white/10 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <button
              id="brand-logo-btn"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left group focus:outline-none"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="font-semibold text-white text-base tracking-tight flex items-center gap-2 leading-none">
                  <span>Capacity Connect</span>
                </div>
                <div className="text-[10px] text-white/40 font-mono tracking-wider uppercase mt-1">
                  Competency Platform
                </div>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                id="nav-catalog-btn"
                onClick={() => onNavigate('courses')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  currentView === 'courses'
                    ? 'bg-white/10 text-white border-b-2 border-blue-500 font-semibold'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                Courses
              </button>
              <button
                id="nav-competencies-btn"
                onClick={() => onNavigate('competencies')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  currentView === 'competencies'
                    ? 'bg-white/10 text-white border-b-2 border-blue-500 font-semibold'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                Competencies
              </button>
              <button
                id="nav-trainers-btn"
                onClick={() => onNavigate('trainers')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  currentView === 'trainers'
                    ? 'bg-white/10 text-white border-b-2 border-blue-500 font-semibold'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                Trainers
              </button>
              <button
                id="nav-verify-btn"
                onClick={() => onNavigate('verify')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                  currentView === 'verify'
                    ? 'bg-white/10 text-white border-b-2 border-blue-500 font-semibold'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Verify Certificate
              </button>

              {/* Logged in role dashboard shortcut */}
              {isAuthenticated && (
                <button
                  id="nav-dashboard-btn"
                  onClick={() => onNavigate('dashboard')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ml-1 ${
                    currentView === 'dashboard'
                      ? 'bg-blue-500/20 text-blue-300 font-bold border border-blue-500/40 shadow-sm shadow-blue-500/20'
                      : 'text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20'
                  }`}
                >
                  {user?.role === 'ADMIN'
                    ? 'Admin Workspace'
                    : user?.role === 'TRAINER'
                    ? 'Trainer Studio'
                    : 'My Learning Hub'}
                </button>
              )}
            </nav>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2.5">
            {/* 1-Click Persona Switcher for easy test driving */}
            <div className="relative">
              <button
                id="persona-quick-switcher-btn"
                onClick={() => setPersonaMenuOpen(!personaMenuOpen)}
                className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-colors border border-white/10"
                title="Switch test persona instantly"
              >
                <span>Demo Roles</span>
                <ChevronDown className="w-3 h-3 text-white/50" />
              </button>

              {personaMenuOpen && (
                <div
                  id="persona-dropdown-menu"
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#0c0d12]/95 backdrop-blur-2xl shadow-2xl border border-white/15 p-2 z-50 text-xs animate-in fade-in"
                >
                  <div className="text-[10px] uppercase font-mono text-white/40 px-2 py-1">
                    Select Active Persona:
                  </div>
                  <button
                    onClick={async () => {
                      await switchPersona('ADMIN');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 text-white/90 font-medium transition-colors"
                  >
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    <div>
                      <div className="font-semibold text-white">System Administrator</div>
                      <div className="text-[10px] text-white/50">All management controls</div>
                    </div>
                  </button>

                  <button
                    onClick={async () => {
                      await switchPersona('TRAINER');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 text-white/90 font-medium transition-colors"
                  >
                    <Briefcase className="w-4 h-4 text-indigo-400" />
                    <div>
                      <div className="font-semibold text-white">Approved Trainer</div>
                      <div className="text-[10px] text-white/50">Dr. Elena Rostova</div>
                    </div>
                  </button>

                  <button
                    onClick={async () => {
                      await switchPersona('TRAINEE');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 text-white/90 font-medium transition-colors"
                  >
                    <GraduationCap className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-semibold text-white">Active Trainee</div>
                      <div className="text-[10px] text-white/50">Jordan Rivera</div>
                    </div>
                  </button>

                  <button
                    onClick={async () => {
                      await switchPersona('PENDING_TRAINER');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 text-white/90 font-medium transition-colors"
                  >
                    <Clock className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="font-semibold text-white">Pending Trainer</div>
                      <div className="text-[10px] text-white/50">Marcus Vance (awaiting admin)</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Theme Switcher (Dark / Light Mode) */}
            <button
              id="theme-mode-toggle-btn"
              onClick={toggleTheme}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-colors border border-white/10 focus:outline-none"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle dark and light mode"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden sm:inline text-[11px] font-mono">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-400" />
                  <span className="hidden sm:inline text-[11px] font-mono">Dark</span>
                </>
              )}
            </button>

            {/* Notifications (if authenticated) */}
            {isAuthenticated && <NotificationBell />}

            {/* User Profile or Login CTA */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-col items-end">
                  <div className="text-xs font-semibold text-white/90 leading-tight">
                    {user.fullName}
                  </div>
                  <div className="mt-0.5">{getRoleBadge()}</div>
                </div>
                <button
                  id="user-logout-btn"
                  onClick={logout}
                  className="p-2 text-white/50 hover:text-rose-400 rounded-lg hover:bg-white/5 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  id="nav-signin-btn"
                  onClick={() => onOpenAuth('login')}
                  className="px-3 py-1.5 text-xs font-medium text-white/70 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                >
                  Sign In
                </button>
                <button
                  id="nav-register-btn"
                  onClick={() => onOpenAuth('register')}
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-white hover:bg-slate-200 rounded-xl shadow-lg shadow-white/10 transition-colors"
                >
                  Get Started
                </button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-white/70 hover:text-white rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-white/10 space-y-1">
            <button
              onClick={() => {
                onNavigate('courses');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-white/80 hover:bg-white/10"
            >
              Courses Catalog
            </button>
            <button
              onClick={() => {
                onNavigate('competencies');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-white/80 hover:bg-white/10"
            >
              Competency Matrix
            </button>
            <button
              onClick={() => {
                onNavigate('trainers');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-white/80 hover:bg-white/10"
            >
              Trainer Directory
            </button>
            <button
              onClick={() => {
                onNavigate('verify');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-white/80 hover:bg-white/10"
            >
              Verify Certificate
            </button>
            {isAuthenticated && (
              <button
                onClick={() => {
                  onNavigate('dashboard');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-blue-300 bg-blue-500/10 border border-blue-500/20"
              >
                {user?.role === 'ADMIN'
                  ? 'Admin Workspace'
                  : user?.role === 'TRAINER'
                  ? 'Trainer Studio'
                  : 'My Learning Hub'}
              </button>
            )}
            {/* Mobile Theme Toggle */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between px-3 py-1">
              <span className="text-xs text-white/60">Appearance:</span>
              <button
                onClick={toggleTheme}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-white"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-300" />
                    <span>Switch to Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-blue-400" />
                    <span>Switch to Dark</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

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
  Award,
  Home,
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
  const isLight = theme === 'light';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [personaMenuOpen, setPersonaMenuOpen] = useState(false);

  const getRoleBadge = () => {
    if (!user) return null;
    if (user.role === 'ADMIN') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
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
              ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30'
              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
          }`}
        >
          {isApproved ? <Briefcase className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
          {isApproved ? 'Trainer' : 'Pending Trainer'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
        <GraduationCap className="w-3 h-3" /> Trainee
      </span>
    );
  };

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur-2xl transition-all duration-200 border-b ${
        isLight
          ? 'bg-white/85 border-slate-200/80 shadow-sm shadow-slate-900/5 text-slate-900'
          : 'bg-[#0c0d12]/80 border-white/10 shadow-xl shadow-black/20 text-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <button
              id="brand-logo-btn"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left group focus:outline-none"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 group-hover:shadow-blue-500/40 transition-all duration-200">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div
                  className={`font-bold text-base tracking-tight flex items-center gap-2 leading-none transition-colors ${
                    isLight ? 'text-slate-900 group-hover:text-blue-600' : 'text-white group-hover:text-blue-400'
                  }`}
                >
                  <span>Capacity Connect</span>
                </div>
                <div
                  className={`text-[10px] font-mono tracking-wider uppercase mt-1 ${
                    isLight ? 'text-slate-500' : 'text-white/40'
                  }`}
                >
                  Competency Platform
                </div>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                id="nav-home-btn"
                onClick={() => onNavigate('home')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  currentView === 'home'
                    ? isLight
                      ? 'bg-blue-50 text-blue-700 font-bold border-b-2 border-blue-600'
                      : 'bg-white/10 text-white border-b-2 border-blue-500 font-semibold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <button
                id="nav-catalog-btn"
                onClick={() => onNavigate('courses')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  currentView === 'courses'
                    ? isLight
                      ? 'bg-blue-50 text-blue-700 font-bold border-b-2 border-blue-600'
                      : 'bg-white/10 text-white border-b-2 border-blue-500 font-semibold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                Courses
              </button>
              <button
                id="nav-competencies-btn"
                onClick={() => onNavigate('competencies')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  currentView === 'competencies'
                    ? isLight
                      ? 'bg-blue-50 text-blue-700 font-bold border-b-2 border-blue-600'
                      : 'bg-white/10 text-white border-b-2 border-blue-500 font-semibold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                Competencies
              </button>
              <button
                id="nav-trainers-btn"
                onClick={() => onNavigate('trainers')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  currentView === 'trainers'
                    ? isLight
                      ? 'bg-blue-50 text-blue-700 font-bold border-b-2 border-blue-600'
                      : 'bg-white/10 text-white border-b-2 border-blue-500 font-semibold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                Trainers
              </button>
              <button
                id="nav-verify-btn"
                onClick={() => onNavigate('verify')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  currentView === 'verify'
                    ? isLight
                      ? 'bg-emerald-50 text-emerald-700 font-bold border-b-2 border-emerald-600'
                      : 'bg-white/10 text-white border-b-2 border-emerald-500 font-semibold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                <span>Verify Certificate</span>
              </button>

              {/* Logged in role dashboard shortcut */}
              {isAuthenticated && (
                <button
                  id="nav-dashboard-btn"
                  onClick={() => onNavigate('dashboard')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ml-1.5 ${
                    currentView === 'dashboard'
                      ? isLight
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25 font-bold'
                        : 'bg-blue-500/20 text-blue-300 font-bold border border-blue-500/40 shadow-sm shadow-blue-500/20'
                      : isLight
                      ? 'text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200'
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
                className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                  isLight
                    ? 'bg-slate-100/90 hover:bg-slate-200 text-slate-700 hover:text-slate-950 border-slate-200/80 shadow-xs'
                    : 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10'
                }`}
                title="Switch test persona instantly"
              >
                <span className="font-semibold">Demo Roles</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              {personaMenuOpen && (
                <div
                  id="persona-dropdown-menu"
                  className={`absolute right-0 mt-2 w-64 rounded-2xl p-2 z-50 text-xs shadow-2xl backdrop-blur-2xl border transition-all animate-in fade-in zoom-in-95 ${
                    isLight
                      ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-900/15'
                      : 'bg-[#0c0d12]/95 border-white/15 text-white shadow-black/50'
                  }`}
                >
                  <div
                    className={`text-[10px] uppercase font-mono px-2 py-1 font-bold tracking-wider ${
                      isLight ? 'text-slate-500' : 'text-white/40'
                    }`}
                  >
                    Select Active Persona:
                  </div>
                  <button
                    onClick={async () => {
                      await switchPersona('ADMIN');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 font-medium transition-colors ${
                      isLight ? 'hover:bg-rose-50 text-slate-800' : 'hover:bg-white/10 text-white/90'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-rose-500/15 flex items-center justify-center text-rose-500 shrink-0">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                    <div>
                      <div className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        System Administrator
                      </div>
                      <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                        Full institutional management
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={async () => {
                      await switchPersona('TRAINER');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 font-medium transition-colors ${
                      isLight ? 'hover:bg-indigo-50 text-slate-800' : 'hover:bg-white/10 text-white/90'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/15 flex items-center justify-center text-indigo-500 shrink-0">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <div className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        Approved Trainer
                      </div>
                      <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                        Dr. Elena Rostova
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={async () => {
                      await switchPersona('TRAINEE');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 font-medium transition-colors ${
                      isLight ? 'hover:bg-emerald-50 text-slate-800' : 'hover:bg-white/10 text-white/90'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-500 shrink-0">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        Active Trainee
                      </div>
                      <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                        Jordan Rivera
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={async () => {
                      await switchPersona('PENDING_TRAINER');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 font-medium transition-colors ${
                      isLight ? 'hover:bg-amber-50 text-slate-800' : 'hover:bg-white/10 text-white/90'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-500 shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        Pending Trainer
                      </div>
                      <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                        Marcus Vance (awaiting admin)
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Theme Switcher (Dark / Light Mode) */}
            <button
              id="theme-mode-toggle-btn"
              onClick={toggleTheme}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border focus:outline-none ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                  : 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10'
              }`}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle dark and light mode"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300 animate-spin-once" />
                  <span className="hidden sm:inline text-[11px] font-mono font-bold text-amber-300">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-600" />
                  <span className="hidden sm:inline text-[11px] font-mono font-bold text-blue-700">Dark</span>
                </>
              )}
            </button>

            {/* Notifications (if authenticated) */}
            {isAuthenticated && <NotificationBell />}

            {/* User Profile or Login CTA */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <button
                  id="nav-user-profile-btn"
                  onClick={() => onNavigate('profile')}
                  className={`hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left transition-all ${
                    currentView === 'profile'
                      ? 'border-amber-400 bg-amber-500/15 text-amber-500 font-bold'
                      : isLight
                      ? 'border-slate-200 hover:bg-slate-100 text-slate-800'
                      : 'border-white/10 hover:bg-white/5 text-white/90'
                  }`}
                  title="View Profile & Digital Badges"
                >
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col items-start">
                    <div className="text-xs font-semibold leading-tight truncate max-w-[110px]">
                      {user.fullName}
                    </div>
                    <div className="text-[9px] text-amber-600 dark:text-amber-400 font-bold leading-none mt-0.5">
                      Badges & Profile
                    </div>
                  </div>
                </button>

                <button
                  id="user-logout-btn"
                  onClick={logout}
                  className={`p-2 rounded-xl transition-colors ${
                    isLight
                      ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                      : 'text-white/50 hover:text-rose-400 hover:bg-white/5'
                  }`}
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
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
                    isLight
                      ? 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  Sign In
                </button>
                <button
                  id="nav-register-btn"
                  onClick={() => onOpenAuth('register')}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all shadow-md ${
                    isLight
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20 hover:shadow-blue-500/35'
                      : 'bg-white hover:bg-slate-200 text-slate-950 shadow-white/10'
                  }`}
                >
                  Get Started
                </button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 rounded-xl transition-colors ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/70 hover:bg-white/10'
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div
            className={`md:hidden py-3 border-t space-y-1 ${
              isLight ? 'border-slate-200' : 'border-white/10'
            }`}
          >
            <button
              id="mobile-nav-home-btn"
              onClick={() => {
                onNavigate('home');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 ${
                currentView === 'home'
                  ? isLight
                    ? 'text-blue-700 bg-blue-50 font-bold'
                    : 'text-white bg-white/15 font-bold'
                  : isLight
                  ? 'text-slate-700 hover:bg-slate-100'
                  : 'text-white/80 hover:bg-white/10'
              }`}
            >
              <Home className="w-4 h-4 text-blue-500" />
              <span>Home</span>
            </button>
            <button
              id="mobile-nav-courses-btn"
              onClick={() => {
                onNavigate('courses');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              Courses Catalog
            </button>
            <button
              onClick={() => {
                onNavigate('competencies');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              Competency Matrix
            </button>
            <button
              onClick={() => {
                onNavigate('trainers');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              Trainer Directory
            </button>
            <button
              onClick={() => {
                onNavigate('verify');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              Verify Certificate
            </button>
            {isAuthenticated && (
              <>
                <button
                  onClick={() => {
                    onNavigate('dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                    isLight
                      ? 'text-blue-700 bg-blue-50 border border-blue-200'
                      : 'text-blue-300 bg-blue-500/10 border border-blue-500/20'
                  }`}
                >
                  {user?.role === 'ADMIN'
                    ? 'Admin Workspace'
                    : user?.role === 'TRAINER'
                    ? 'Trainer Studio'
                    : 'My Learning Hub'}
                </button>

                <button
                  onClick={() => {
                    onNavigate('profile');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                    isLight
                      ? 'text-amber-700 bg-amber-50 border border-amber-200'
                      : 'text-amber-300 bg-amber-500/10 border border-amber-500/20'
                  }`}
                >
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Profile & Digital Badges (Veo AI)</span>
                </button>
              </>
            )}
            {/* Mobile Theme Toggle */}
            <div
              className={`pt-2 border-t flex items-center justify-between px-3 py-1 ${
                isLight ? 'border-slate-200' : 'border-white/10'
              }`}
            >
              <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-white/60'}`}>
                Appearance:
              </span>
              <button
                onClick={toggleTheme}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border ${
                  isLight
                    ? 'bg-slate-100 border-slate-200 text-slate-800'
                    : 'bg-white/5 border-white/10 text-white'
                }`}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-300" />
                    <span>Switch to Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-blue-600" />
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

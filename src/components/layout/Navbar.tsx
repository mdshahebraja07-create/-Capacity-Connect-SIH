import React, { useState, useEffect, useRef } from 'react';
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
  Trophy,
  Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';
import { NotificationBell } from '../common/NotificationBell.tsx';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenAuth: (mode?: 'login' | 'register', defaultRole?: 'TRAINEE' | 'TRAINER') => void;
  onOpenSearch?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onOpenAuth, onOpenSearch }) => {
  const { user, isAuthenticated, logout, switchPersona, unreadCount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [personaMenuOpen, setPersonaMenuOpen] = useState(false);
  const [moreNavOpen, setMoreNavOpen] = useState(false);
  const [showSignOutConfirmModal, setShowSignOutConfirmModal] = useState(false);
  const personaDropdownRef = useRef<HTMLDivElement>(null);

  // Close persona dropdown on outside click or escape
  useEffect(() => {
    if (!personaMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (personaDropdownRef.current && !personaDropdownRef.current.contains(e.target as Node)) {
        setPersonaMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPersonaMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [personaMenuOpen]);

  useEffect(() => {
    if (!showSignOutConfirmModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSignOutConfirmModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSignOutConfirmModal]);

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
          <div className="flex items-center gap-3 lg:gap-5 xl:gap-8 min-w-0">
            <button
              id="brand-logo-btn"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left group focus:outline-none shrink-0"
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
            <nav className="hidden md:flex items-center gap-1 min-w-0">
              <button
                id="nav-home-btn"
                onClick={() => onNavigate('home')}
                className={`px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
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
                className={`px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 ${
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
                className={`px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 ${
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
              {/* Opportunities visible on lg+ (laptops & desktops) */}
              <button
                id="nav-opportunities-btn"
                onClick={() => onNavigate('opportunities')}
                className={`hidden lg:flex px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-medium transition-all items-center gap-1.5 shrink-0 ${
                  currentView === 'opportunities'
                    ? isLight
                      ? 'bg-amber-50 text-amber-700 font-bold border-b-2 border-amber-600'
                      : 'bg-white/10 text-white border-b-2 border-amber-500 font-semibold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5 text-amber-500" />
                <span>Opportunities</span>
              </button>
              {/* Trainers visible on xl+ */}
              <button
                id="nav-trainers-btn"
                onClick={() => onNavigate('trainers')}
                className={`hidden xl:flex px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 ${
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
              {/* Leaderboard visible on 2xl+ */}
              <button
                id="nav-gamification-btn"
                onClick={() => onNavigate('gamification')}
                className={`hidden 2xl:flex px-3 py-1.5 rounded-lg text-xs font-medium transition-all items-center gap-1.5 shrink-0 ${
                  currentView === 'gamification'
                    ? isLight
                      ? 'bg-purple-50 text-purple-700 font-bold border-b-2 border-purple-600'
                      : 'bg-white/10 text-white border-b-2 border-purple-500 font-semibold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-purple-500" />
                <span>Leaderboard</span>
              </button>
              {/* Verify Certificate visible on 2xl+ */}
              <button
                id="nav-verify-btn"
                onClick={() => onNavigate('verify')}
                className={`hidden 2xl:flex px-3 py-1.5 rounded-lg text-xs font-medium transition-all items-center gap-1.5 shrink-0 ${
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

              {/* More dropdown for laptop and tablet views */}
              <div className="relative 2xl:hidden">
                <button
                  id="nav-more-dropdown-btn"
                  onClick={() => setMoreNavOpen(!moreNavOpen)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 shrink-0 ${
                    ['trainers', 'opportunities', 'gamification', 'verify'].includes(currentView)
                      ? isLight
                        ? 'bg-blue-50 text-blue-700 font-bold border-b-2 border-blue-600'
                        : 'bg-white/10 text-white border-b-2 border-blue-500 font-semibold'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                  title="More features"
                >
                  <span>More</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreNavOpen ? 'rotate-180' : ''}`} />
                </button>

                {moreNavOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMoreNavOpen(false)} />
                    <div
                      id="nav-more-menu"
                      className={`absolute left-0 mt-2 w-52 rounded-2xl p-2 z-50 text-xs shadow-2xl backdrop-blur-2xl border transition-all animate-in fade-in zoom-in-95 ${
                        isLight
                          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-900/15'
                          : 'bg-[#0c0d12]/95 border-white/15 text-white shadow-black/50'
                      }`}
                    >
                      <button
                        onClick={() => {
                          onNavigate('opportunities');
                          setMoreNavOpen(false);
                        }}
                        className={`lg:hidden w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 font-medium transition-colors ${
                          currentView === 'opportunities'
                            ? isLight ? 'bg-amber-50 text-amber-800 font-bold' : 'bg-white/15 text-white font-bold'
                            : isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-white/90'
                        }`}
                      >
                        <Briefcase className="w-4 h-4 text-amber-500" />
                        <span>Opportunities & Careers</span>
                      </button>

                      <button
                        onClick={() => {
                          onNavigate('trainers');
                          setMoreNavOpen(false);
                        }}
                        className={`xl:hidden w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 font-medium transition-colors ${
                          currentView === 'trainers'
                            ? isLight ? 'bg-blue-50 text-blue-700 font-bold' : 'bg-white/15 text-white font-bold'
                            : isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-white/90'
                        }`}
                      >
                        <User className="w-4 h-4 text-blue-500" />
                        <span>Trainers Directory</span>
                      </button>

                      <button
                        onClick={() => {
                          onNavigate('gamification');
                          setMoreNavOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 font-medium transition-colors ${
                          currentView === 'gamification'
                            ? isLight ? 'bg-purple-50 text-purple-700 font-bold' : 'bg-white/15 text-white font-bold'
                            : isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-white/90'
                        }`}
                      >
                        <Trophy className="w-4 h-4 text-purple-500" />
                        <span>Leaderboard & Badges</span>
                      </button>

                      <button
                        onClick={() => {
                          onNavigate('verify');
                          setMoreNavOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 font-medium transition-colors ${
                          currentView === 'verify'
                            ? isLight ? 'bg-emerald-50 text-emerald-700 font-bold' : 'bg-white/15 text-white font-bold'
                            : isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-white/90'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span>Verify Certificate</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Logged in role dashboard shortcut */}
              {isAuthenticated && (
                <button
                  id="nav-dashboard-btn"
                  onClick={() => onNavigate('dashboard')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                    currentView === 'dashboard'
                      ? isLight
                        ? 'bg-blue-600 text-white shadow-xs font-bold'
                        : 'bg-blue-500/20 text-blue-300 font-bold border border-blue-500/40 shadow-xs'
                      : isLight
                      ? 'text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200'
                      : 'text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20'
                  }`}
                >
                  <span className="hidden xl:inline">
                    {user?.role === 'ADMIN'
                      ? 'Admin Workspace'
                      : user?.role === 'TRAINER'
                      ? 'Trainer Studio'
                      : 'My Learning Hub'}
                  </span>
                  <span className="xl:hidden">
                    {user?.role === 'ADMIN'
                      ? 'Admin'
                      : user?.role === 'TRAINER'
                      ? 'Studio'
                      : 'Hub'}
                  </span>
                </button>
              )}
            </nav>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto pl-1 sm:pl-2">
            {/* Global Search Trigger */}
            <button
              id="global-search-trigger-btn"
              onClick={onOpenSearch}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium transition-all border shrink-0 ${
                isLight
                  ? 'bg-slate-100/90 hover:bg-slate-200 text-slate-700 hover:text-slate-950 border-slate-200/80 shadow-xs'
                  : 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10'
              }`}
              title="Search all courses, competencies, opportunities, trainers (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline text-[9px] font-mono bg-black/10 dark:bg-white/10 px-1 py-0.2 rounded">
                ⌘K
              </kbd>
            </button>

            {/* 1-Click Persona Switcher for easy test driving - Visible on all viewports */}
            <div className="relative" ref={personaDropdownRef}>
              <button
                id="persona-quick-switcher-btn"
                onClick={() => setPersonaMenuOpen(!personaMenuOpen)}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all border shadow-xs shrink-0 ${
                  personaMenuOpen
                    ? isLight
                      ? 'bg-amber-100 text-amber-950 border-amber-300 ring-2 ring-amber-400/30'
                      : 'bg-amber-500/25 text-amber-200 border-amber-500/50 ring-2 ring-amber-400/30'
                    : isLight
                    ? 'bg-gradient-to-r from-amber-50 to-amber-100/90 hover:from-amber-100 hover:to-amber-200 text-amber-900 border-amber-300/80 shadow-xs'
                    : 'bg-gradient-to-r from-amber-500/15 to-amber-600/15 hover:from-amber-500/25 hover:to-amber-600/25 text-amber-300 border-amber-500/40 shadow-xs'
                }`}
                title="Switch Demo Persona instantly (Admin, Trainer, Trainee, Pending)"
                aria-expanded={personaMenuOpen}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
                <span className="font-bold whitespace-nowrap">Demo Mode</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform shrink-0 ${
                    personaMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {personaMenuOpen && (
                <div
                  id="persona-dropdown-menu"
                  className={`absolute right-0 mt-2 w-72 rounded-2xl p-2.5 z-50 text-xs shadow-2xl backdrop-blur-2xl border transition-all animate-in fade-in zoom-in-95 ${
                    isLight
                      ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-900/15'
                      : 'bg-[#0c0d12]/95 border-white/15 text-white shadow-black/50'
                  }`}
                >
                  <div className="flex items-center justify-between px-2 py-1 mb-1">
                    <span
                      className={`text-[10px] uppercase font-mono font-bold tracking-wider ${
                        isLight ? 'text-slate-500' : 'text-white/40'
                      }`}
                    >
                      Select Active Persona:
                    </span>
                    <span className="text-[10px] bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 px-1.5 py-0.2 rounded font-bold">
                      1-Click
                    </span>
                  </div>

                  <button
                    onClick={async () => {
                      await switchPersona('ADMIN');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2.5 font-medium transition-colors ${
                      user?.role === 'ADMIN'
                        ? isLight
                          ? 'bg-rose-100/70 text-rose-950 ring-1 ring-rose-300'
                          : 'bg-rose-500/25 text-white ring-1 ring-rose-500/40'
                        : isLight
                        ? 'hover:bg-rose-50 text-slate-800'
                        : 'hover:bg-white/10 text-white/90'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-rose-500/15 flex items-center justify-center text-rose-500 shrink-0">
                        <ShieldAlert className="w-4 h-4" />
                      </div>
                      <div>
                        <div className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          System Administrator
                        </div>
                        <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                          Institutional control & approvals
                        </div>
                      </div>
                    </div>
                    {user?.role === 'ADMIN' && (
                      <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                        Active
                      </span>
                    )}
                  </button>

                  <button
                    onClick={async () => {
                      await switchPersona('TRAINER');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2.5 font-medium transition-colors mt-0.5 ${
                      user?.role === 'TRAINER' && user.status === 'APPROVED'
                        ? isLight
                          ? 'bg-indigo-100/70 text-indigo-950 ring-1 ring-indigo-300'
                          : 'bg-indigo-500/25 text-white ring-1 ring-indigo-500/40'
                        : isLight
                        ? 'hover:bg-indigo-50 text-slate-800'
                        : 'hover:bg-white/10 text-white/90'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-indigo-500/15 flex items-center justify-center text-indigo-500 shrink-0">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <div>
                        <div className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          Approved Trainer
                        </div>
                        <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                          Dr. Elena Rostova (Course author)
                        </div>
                      </div>
                    </div>
                    {user?.role === 'TRAINER' && user.status === 'APPROVED' && (
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">
                        Active
                      </span>
                    )}
                  </button>

                  <button
                    onClick={async () => {
                      await switchPersona('TRAINEE');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2.5 font-medium transition-colors mt-0.5 ${
                      user?.role === 'TRAINEE'
                        ? isLight
                          ? 'bg-emerald-100/70 text-emerald-950 ring-1 ring-emerald-300'
                          : 'bg-emerald-500/25 text-white ring-1 ring-emerald-500/40'
                        : isLight
                        ? 'hover:bg-emerald-50 text-slate-800'
                        : 'hover:bg-white/10 text-white/90'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-500 shrink-0">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <div>
                        <div className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          Active Trainee
                        </div>
                        <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                          Jordan Rivera (Student dashboard)
                        </div>
                      </div>
                    </div>
                    {user?.role === 'TRAINEE' && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                        Active
                      </span>
                    )}
                  </button>

                  <button
                    onClick={async () => {
                      await switchPersona('PENDING_TRAINER');
                      setPersonaMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2.5 font-medium transition-colors mt-0.5 ${
                      user?.role === 'TRAINER' && user.status === 'PENDING'
                        ? isLight
                          ? 'bg-amber-100/70 text-amber-950 ring-1 ring-amber-300'
                          : 'bg-amber-500/25 text-white ring-1 ring-amber-500/40'
                        : isLight
                        ? 'hover:bg-amber-50 text-slate-800'
                        : 'hover:bg-white/10 text-white/90'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-500 shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div>
                        <div className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          Pending Trainer
                        </div>
                        <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                          Marcus Vance (Awaiting verification)
                        </div>
                      </div>
                    </div>
                    {user?.role === 'TRAINER' && user.status === 'PENDING' && (
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                        Active
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Theme Switcher (Dark / Light Mode) */}
            <button
              id="theme-mode-toggle-btn"
              onClick={toggleTheme}
              className={`p-2 rounded-xl text-xs font-medium transition-all border focus:outline-none shrink-0 ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                  : 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10'
              }`}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle dark and light mode"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300 animate-spin-once" />
              ) : (
                <Moon className="w-4 h-4 text-blue-600" />
              )}
            </button>

            {/* Notifications & Alerts Bell - Always visible */}
            <NotificationBell onNavigate={onNavigate} onOpenAuth={onOpenAuth} />

            {/* User Profile or Login CTA */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  id="nav-user-profile-btn"
                  onClick={() => onNavigate('profile')}
                  className={`hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left transition-all shrink-0 ${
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
                    <div className="text-xs font-semibold leading-tight truncate max-w-[85px] lg:max-w-[110px]">
                      {user.fullName}
                    </div>
                    <div className="text-[9px] text-amber-600 dark:text-amber-400 font-bold leading-none mt-0.5">
                      Badges & Profile
                    </div>
                  </div>
                </button>

                <button
                  id="user-logout-btn"
                  onClick={() => setShowSignOutConfirmModal(true)}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border shadow-xs ${
                    isLight
                      ? 'text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100/90 border-rose-200/90 hover:border-rose-300'
                      : 'text-rose-400 hover:text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/30 hover:border-rose-500/50'
                  }`}
                  title="Sign out of Capacity Connect"
                  aria-label="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                  <span className="inline font-bold whitespace-nowrap">Sign Out</span>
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
                onNavigate('opportunities');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 text-amber-500" />
              <span>Opportunities & Careers</span>
            </button>
            <button
              onClick={() => {
                onNavigate('gamification');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-purple-500" />
              <span>Leaderboard & Badges</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenSearch) onOpenSearch();
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-blue-500" />
              <span>Search Platform</span>
            </button>
            <button
              id="mobile-drawer-notifications-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                const bellBtn = document.getElementById('notification-bell-btn');
                bellBtn?.click();
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-2">
                <Bell className="w-3.5 h-3.5 text-blue-500" />
                <span>Notifications & Alerts</span>
              </div>
              {unreadCount > 0 && (
                <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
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

                <button
                  id="mobile-nav-logout-btn"
                  onClick={() => setShowSignOutConfirmModal(true)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
                    isLight
                      ? 'text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200'
                      : 'text-rose-400 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30'
                  }`}
                >
                  <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Sign Out ({user?.fullName})</span>
                </button>
              </>
            )}
            {/* Mobile Demo Roles Switcher */}
            <div className={`pt-2.5 pb-1 border-t ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <div className="px-3 pb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-amber-500">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Demo Mode Roles</span>
                </span>
                <span className="text-[10px] bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 px-1.5 py-0.2 rounded font-bold">
                  1-Click Switch
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 px-2">
                <button
                  onClick={async () => {
                    await switchPersona('ADMIN');
                    setMobileMenuOpen(false);
                    onNavigate('dashboard');
                  }}
                  className={`p-2 rounded-xl text-left border flex items-center gap-2 text-xs font-semibold transition-all ${
                    user?.role === 'ADMIN'
                      ? isLight
                        ? 'bg-rose-100 border-rose-300 text-rose-900 ring-1 ring-rose-400'
                        : 'bg-rose-500/25 border-rose-500/50 text-white ring-1 ring-rose-400'
                      : isLight
                      ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-800'
                      : 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/30 text-rose-300'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <div className="truncate">
                    <div className="leading-tight">Admin</div>
                    <div className="text-[9px] opacity-70 font-normal">Institution</div>
                  </div>
                </button>

                <button
                  onClick={async () => {
                    await switchPersona('TRAINER');
                    setMobileMenuOpen(false);
                    onNavigate('dashboard');
                  }}
                  className={`p-2 rounded-xl text-left border flex items-center gap-2 text-xs font-semibold transition-all ${
                    user?.role === 'TRAINER' && user.status === 'APPROVED'
                      ? isLight
                        ? 'bg-indigo-100 border-indigo-300 text-indigo-900 ring-1 ring-indigo-400'
                        : 'bg-indigo-500/25 border-indigo-500/50 text-white ring-1 ring-indigo-400'
                      : isLight
                      ? 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-800'
                      : 'bg-indigo-500/15 hover:bg-indigo-500/25 border-indigo-500/30 text-indigo-300'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <div className="truncate">
                    <div className="leading-tight">Trainer</div>
                    <div className="text-[9px] opacity-70 font-normal">Dr. Elena</div>
                  </div>
                </button>

                <button
                  onClick={async () => {
                    await switchPersona('TRAINEE');
                    setMobileMenuOpen(false);
                    onNavigate('dashboard');
                  }}
                  className={`p-2 rounded-xl text-left border flex items-center gap-2 text-xs font-semibold transition-all ${
                    user?.role === 'TRAINEE'
                      ? isLight
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-900 ring-1 ring-emerald-400'
                        : 'bg-emerald-500/25 border-emerald-500/50 text-white ring-1 ring-emerald-400'
                      : isLight
                      ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                      : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/30 text-emerald-300'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <div className="truncate">
                    <div className="leading-tight">Trainee</div>
                    <div className="text-[9px] opacity-70 font-normal">Jordan R.</div>
                  </div>
                </button>

                <button
                  onClick={async () => {
                    await switchPersona('PENDING_TRAINER');
                    setMobileMenuOpen(false);
                    onNavigate('dashboard');
                  }}
                  className={`p-2 rounded-xl text-left border flex items-center gap-2 text-xs font-semibold transition-all ${
                    user?.role === 'TRAINER' && user.status === 'PENDING'
                      ? isLight
                        ? 'bg-amber-100 border-amber-300 text-amber-900 ring-1 ring-amber-400'
                        : 'bg-amber-500/25 border-amber-500/50 text-white ring-1 ring-amber-400'
                      : isLight
                      ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'
                      : 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/30 text-amber-300'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <div className="truncate">
                    <div className="leading-tight">Pending</div>
                    <div className="text-[9px] opacity-70 font-normal">Marcus V.</div>
                  </div>
                </button>
              </div>
            </div>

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

      {/* Lightweight Sign Out Confirmation Dialog */}
      {showSignOutConfirmModal && (
        <div
          id="signout-confirmation-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setShowSignOutConfirmModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="signout-modal-title"
          aria-describedby="signout-modal-desc"
        >
          <div
            id="signout-confirmation-modal-card"
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl p-5 sm:p-6 shadow-2xl border transition-all animate-in zoom-in-95 duration-200 ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900 shadow-slate-900/20'
                : 'bg-[#131722] border-white/15 text-white shadow-black/80'
            }`}
          >
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0 text-rose-500">
                <LogOut className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 id="signout-modal-title" className="text-base font-bold tracking-tight">
                    Confirm Sign Out
                  </h3>
                  <button
                    id="signout-modal-close-icon-btn"
                    onClick={() => setShowSignOutConfirmModal(false)}
                    className={`p-1 rounded-lg transition-colors ${
                      isLight ? 'text-slate-400 hover:text-slate-600 hover:bg-slate-100' : 'text-white/40 hover:text-white hover:bg-white/10'
                    }`}
                    aria-label="Close dialog"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p id="signout-modal-desc" className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  Are you sure you want to sign out? If you have active training exercises, assessments, or workshop submissions in progress, signing out will end your current session.
                </p>

                {user && (
                  <div
                    className={`mt-3.5 px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs border ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-700'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-500 flex items-center justify-center font-bold text-xs shrink-0">
                      {user.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold truncate text-xs">{user.fullName}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user.email}</div>
                    </div>
                    {getRoleBadge()}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                id="signout-modal-cancel-btn"
                type="button"
                onClick={() => setShowSignOutConfirmModal(false)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                    : 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10'
                }`}
              >
                Stay Signed In
              </button>

              <button
                id="signout-modal-confirm-btn"
                type="button"
                onClick={() => {
                  setShowSignOutConfirmModal(false);
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold transition-all bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/25 flex items-center gap-1.5 focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Yes, Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

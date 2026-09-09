import React from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  Users,
  BookOpen,
  TrendingUp,
  GraduationCap,
  Briefcase,
  ShieldAlert,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';

interface HeroSectionProps {
  onNavigate: (view: string) => void;
  onOpenAuth: (mode?: 'login' | 'register', defaultRole?: 'TRAINEE' | 'TRAINER') => void;
  stats?: {
    totalTrainees: number;
    totalCourses: number;
    totalCertificates: number;
    completionRate: number;
  };
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate, onOpenAuth, stats }) => {
  const { isAuthenticated, user, switchPersona } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div
      className={`relative overflow-hidden pt-16 pb-20 transition-colors duration-200 border-b ${
        isLight ? 'bg-transparent border-slate-200/80 text-slate-900' : 'bg-transparent border-white/10 text-white'
      }`}
    >
      {/* Background radial glow */}
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[450px] blur-[140px] rounded-full pointer-events-none ${
          isLight ? 'bg-blue-400/20' : 'bg-blue-600/15'
        }`}
      />
      <div
        className={`absolute top-1/3 right-1/4 w-[500px] h-[350px] blur-[130px] rounded-full pointer-events-none ${
          isLight ? 'bg-indigo-300/15' : 'bg-purple-600/10'
        }`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          {/* Eyebrow badge */}
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-6 backdrop-blur-md shadow-xs transition-all border ${
              isLight
                ? 'bg-blue-50/90 border-blue-200/80 text-blue-700 shadow-blue-500/5'
                : 'bg-white/5 border-white/10 text-blue-400'
            }`}
          >
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            <span>Digital Competency & Capacity Acceleration</span>
          </div>

          {/* Core Slogan */}
          <h1
            className={`text-4xl sm:text-6xl font-black tracking-tight leading-[1.08] sm:leading-[1.1] mb-5 ${
              isLight ? 'text-slate-950' : 'text-white'
            }`}
          >
            BUILD SKILLS.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 dark:from-blue-400 dark:via-indigo-300 dark:to-purple-400">
              CONNECT EXPERTISE.
            </span>{' '}
            <br className="hidden sm:inline" />
            GROW CAPACITY.
          </h1>

          {/* Descriptive Mission */}
          <p
            className={`text-base sm:text-lg leading-relaxed font-normal mb-8 max-w-2xl mx-auto ${
              isLight ? 'text-slate-600' : 'text-white/70'
            }`}
          >
            A unified enterprise-grade digital training platform equipping professionals with verified high-demand competencies, real assessments, expert mentorship, and cryptographic credentials.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
            <button
              id="hero-explore-courses-btn"
              onClick={() => onNavigate('courses')}
              className={`px-6 py-3.5 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-200 shadow-lg flex items-center gap-2 group ${
                isLight
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5'
                  : 'bg-white text-slate-950 hover:bg-slate-100 shadow-white/10 hover:-translate-y-0.5'
              }`}
            >
              <span>Explore Course Catalog</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              id="hero-view-competencies-btn"
              onClick={() => onNavigate('competencies')}
              className={`px-6 py-3.5 rounded-2xl font-semibold text-xs sm:text-sm transition-all duration-200 border backdrop-blur-md ${
                isLight
                  ? 'bg-white/80 hover:bg-white text-slate-800 border-slate-200/90 shadow-sm hover:shadow-md'
                  : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
              }`}
            >
              Competency Matrix
            </button>

            {!isAuthenticated && (
              <button
                id="hero-join-trainer-btn"
                onClick={() => onOpenAuth('register', 'TRAINER')}
                className={`px-6 py-3.5 rounded-2xl font-semibold text-xs sm:text-sm transition-all duration-200 border backdrop-blur-md ${
                  isLight
                    ? 'bg-indigo-50/80 hover:bg-indigo-100/80 text-indigo-700 border-indigo-200/80'
                    : 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10'
                }`}
              >
                Apply as Trainer
              </button>
            )}
          </div>

          {/* Quick Demo Persona Pills */}
          <div
            className={`p-4 rounded-3xl border max-w-xl mx-auto backdrop-blur-2xl transition-all shadow-xl ${
              isLight
                ? 'bg-white/90 border-slate-200/90 shadow-slate-900/5'
                : 'bg-white/5 border-white/10 shadow-black/20'
            }`}
          >
            <div
              className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 font-mono ${
                isLight ? 'text-slate-500' : 'text-white/50'
              }`}
            >
              Instant Persona Switcher (Try any role in 1-click):
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <button
                onClick={() => {
                  switchPersona('ADMIN');
                  onNavigate('dashboard');
                }}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-all border flex items-center gap-1.5 ${
                  isLight
                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                    : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border-rose-500/40'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Admin Portal</span>
              </button>
              <button
                onClick={() => {
                  switchPersona('TRAINER');
                  onNavigate('dashboard');
                }}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-all border flex items-center gap-1.5 ${
                  isLight
                    ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                    : 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border-indigo-500/40'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Approved Trainer</span>
              </button>
              <button
                onClick={() => {
                  switchPersona('TRAINEE');
                  onNavigate('dashboard');
                }}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-all border flex items-center gap-1.5 ${
                  isLight
                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                    : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Active Trainee</span>
              </button>
              <button
                onClick={() => {
                  switchPersona('PENDING_TRAINER');
                  onNavigate('dashboard');
                }}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-all border flex items-center gap-1.5 ${
                  isLight
                    ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                    : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Pending Trainer</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Platform KPI Stats Ribbon */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div
            className={`p-6 rounded-3xl border backdrop-blur-2xl text-center transition-all duration-200 group hover:-translate-y-1 ${
              isLight
                ? 'bg-white/80 border-slate-200/90 shadow-lg shadow-slate-900/5 hover:border-blue-300 hover:shadow-xl'
                : 'bg-white/5 border-white/10 shadow-xl hover:border-white/20 hover:bg-white/[0.08]'
            }`}
          >
            <div className="w-10 h-10 rounded-2xl mx-auto flex items-center justify-center mb-3 bg-blue-500/15 text-blue-600 dark:text-blue-400">
              <Users className="w-5 h-5" />
            </div>
            <div
              className={`text-3xl font-black tracking-tight font-mono ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              {stats?.totalTrainees || 24}+
            </div>
            <div className={`text-xs mt-1 font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Enrolled Learners
            </div>
          </div>

          <div
            className={`p-6 rounded-3xl border backdrop-blur-2xl text-center transition-all duration-200 group hover:-translate-y-1 ${
              isLight
                ? 'bg-white/80 border-slate-200/90 shadow-lg shadow-slate-900/5 hover:border-emerald-300 hover:shadow-xl'
                : 'bg-white/5 border-white/10 shadow-xl hover:border-white/20 hover:bg-white/[0.08]'
            }`}
          >
            <div className="w-10 h-10 rounded-2xl mx-auto flex items-center justify-center mb-3 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div
              className={`text-3xl font-black tracking-tight font-mono ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              {stats?.totalCourses || 6}
            </div>
            <div className={`text-xs mt-1 font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Specialized Courses
            </div>
          </div>

          <div
            className={`p-6 rounded-3xl border backdrop-blur-2xl text-center transition-all duration-200 group hover:-translate-y-1 ${
              isLight
                ? 'bg-white/80 border-slate-200/90 shadow-lg shadow-slate-900/5 hover:border-indigo-300 hover:shadow-xl'
                : 'bg-white/5 border-white/10 shadow-xl hover:border-white/20 hover:bg-white/[0.08]'
            }`}
          >
            <div className="w-10 h-10 rounded-2xl mx-auto flex items-center justify-center mb-3 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
              <Award className="w-5 h-5" />
            </div>
            <div
              className={`text-3xl font-black tracking-tight font-mono ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              {stats?.totalCertificates || 18}
            </div>
            <div className={`text-xs mt-1 font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Verified Certifications
            </div>
          </div>

          <div
            className={`p-6 rounded-3xl border backdrop-blur-2xl text-center transition-all duration-200 group hover:-translate-y-1 ${
              isLight
                ? 'bg-white/80 border-slate-200/90 shadow-lg shadow-slate-900/5 hover:border-teal-300 hover:shadow-xl'
                : 'bg-white/5 border-white/10 shadow-xl hover:border-white/20 hover:bg-white/[0.08]'
            }`}
          >
            <div className="w-10 h-10 rounded-2xl mx-auto flex items-center justify-center mb-3 bg-teal-500/15 text-teal-600 dark:text-teal-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div
              className={`text-3xl font-black tracking-tight font-mono ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              {stats?.completionRate || 84}%
            </div>
            <div className={`text-xs mt-1 font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Avg. Completion Rate
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

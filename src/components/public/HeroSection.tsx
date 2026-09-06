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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';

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

  return (
    <div className="relative overflow-hidden bg-transparent text-white pt-16 pb-20 border-b border-white/10">
      {/* Subtle background glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-blue-600/15 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-blue-400 text-xs font-semibold mb-6 backdrop-blur-md shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Digital Competency & Capacity Acceleration</span>
          </div>

          {/* Core Slogan */}
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight sm:leading-tight mb-4">
            BUILD SKILLS. <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
              CONNECT EXPERTISE.
            </span>{' '}
            <br className="hidden sm:inline" />
            GROW CAPACITY.
          </h1>

          {/* Descriptive Mission */}
          <p className="text-base sm:text-lg text-white/70 leading-relaxed font-normal mb-8 max-w-2xl mx-auto">
            A unified digital training and competency platform that equips individuals with high-impact skills, verifies real-world competencies, connects learners with industry-leading trainers, and drives measurable professional and organizational growth.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
            <button
              id="hero-explore-courses-btn"
              onClick={() => onNavigate('courses')}
              className="px-5 py-3 rounded-xl bg-white text-slate-950 font-semibold text-xs sm:text-sm hover:bg-slate-200 transition-colors shadow-lg shadow-white/10 flex items-center gap-2"
            >
              Explore Course Catalog
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="hero-view-competencies-btn"
              onClick={() => onNavigate('competencies')}
              className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-xs sm:text-sm transition-colors border border-white/10 backdrop-blur-md"
            >
              Competency Framework
            </button>

            {!isAuthenticated && (
              <button
                id="hero-join-trainer-btn"
                onClick={() => onOpenAuth('register', 'TRAINER')}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white font-semibold text-xs sm:text-sm transition-colors border border-white/10 backdrop-blur-md"
              >
                Apply as Trainer
              </button>
            )}
          </div>

          {/* Quick Demo Persona Pills for Evaluators */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 max-w-xl mx-auto backdrop-blur-xl shadow-lg">
            <div className="text-[11px] font-semibold text-white/50 uppercase tracking-wider mb-2 font-mono">
              Instant Persona Switcher (Try any role in 1-click):
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <button
                onClick={() => {
                  switchPersona('ADMIN');
                  onNavigate('dashboard');
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-medium transition-colors"
              >
                👑 Admin Portal
              </button>
              <button
                onClick={() => {
                  switchPersona('TRAINER');
                  onNavigate('dashboard');
                }}
                className="px-3 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 font-medium transition-colors"
              >
                🎓 Approved Trainer
              </button>
              <button
                onClick={() => {
                  switchPersona('TRAINEE');
                  onNavigate('dashboard');
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-medium transition-colors"
              >
                🚀 Active Trainee
              </button>
              <button
                onClick={() => {
                  switchPersona('PENDING_TRAINER');
                  onNavigate('dashboard');
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-medium transition-colors"
              >
                ⏳ Pending Trainer
              </button>
            </div>
          </div>
        </div>

        {/* Live Platform KPI Stats Ribbon */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl text-center shadow-lg">
            <div className="flex items-center justify-center text-blue-400 mb-2">
              <Users className="w-5 h-5" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {stats?.totalTrainees || 24}+
            </div>
            <div className="text-xs text-white/50 mt-1">Enrolled Learners</div>
          </div>

          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl text-center shadow-lg">
            <div className="flex items-center justify-center text-emerald-400 mb-2">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {stats?.totalCourses || 6}
            </div>
            <div className="text-xs text-white/50 mt-1">Specialized Courses</div>
          </div>

          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl text-center shadow-lg">
            <div className="flex items-center justify-center text-indigo-400 mb-2">
              <Award className="w-5 h-5" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {stats?.totalCertificates || 18}
            </div>
            <div className="text-xs text-white/50 mt-1">Verified Certifications</div>
          </div>

          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl text-center shadow-lg">
            <div className="flex items-center justify-center text-teal-400 mb-2">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {stats?.completionRate || 84}%
            </div>
            <div className="text-xs text-white/50 mt-1">Avg. Completion Rate</div>
          </div>
        </div>
      </div>
    </div>
  );
};

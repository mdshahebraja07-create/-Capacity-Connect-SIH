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
import { BrandVisuals } from '../../assets/images/index.ts';

interface HeroSectionProps {
  onNavigate: (view: string) => void;
  onOpenAuth: (mode?: 'login' | 'register', defaultRole?: 'TRAINEE' | 'TRAINER') => void;
  onOpenSkillGap?: () => void;
  stats?: {
    totalTrainees: number;
    totalCourses: number;
    totalCertificates: number;
    completionRate: number;
  };
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  onOpenAuth,
  onOpenSkillGap,
  stats,
}) => {
  const { isAuthenticated, switchPersona } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div
      className={`relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-20 transition-colors duration-200 border-b ${
        isLight ? 'bg-transparent border-slate-200/80 text-slate-900' : 'bg-transparent border-white/10 text-white'
      }`}
    >
      {/* Background ambient lighting */}
      <div
        className={`absolute top-0 left-1/3 -translate-x-1/2 w-[1000px] h-[450px] blur-[140px] rounded-full pointer-events-none ${
          isLight ? 'bg-blue-400/15' : 'bg-blue-600/10'
        }`}
      />
      <div
        className={`absolute top-1/3 right-10 w-[500px] h-[350px] blur-[130px] rounded-full pointer-events-none ${
          isLight ? 'bg-indigo-300/15' : 'bg-purple-600/10'
        }`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Core Value Proposition */}
          <div className="lg:col-span-7 text-left">
            {/* Brand Logo & Motto Tag */}
            <div
              className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-5 backdrop-blur-md transition-all border ${
                isLight
                  ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-xs'
                  : 'bg-white/5 border-white/10 text-blue-400'
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="font-bold tracking-tight">Capacity Connect</span>
              <span className="text-slate-400 dark:text-white/40">•</span>
              <span className="font-medium text-slate-600 dark:text-white/80">Learn • Grow • Get Hired</span>
            </div>

            {/* Core Headline matching reference image */}
            <h1
              className={`text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] mb-4 ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              Learn New Skills.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-300 dark:to-purple-300">
                Build Your Future.
              </span>
            </h1>

            {/* Inspirational Subtitle */}
            <p
              className={`text-base sm:text-lg leading-relaxed font-normal mb-6 max-w-xl ${
                isLight ? 'text-slate-600' : 'text-white/70'
              }`}
            >
              Small steps every day lead to big results. Master modern competencies with expert trainers, interactive assignments, AI roadmaps, and tamper-evident credentials.
            </p>

            {/* 4 Brand Pillars corresponding to reference design */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-7">
              <div
                className={`p-3 rounded-2xl border transition-all ${
                  isLight
                    ? 'bg-white/80 border-slate-200/80 shadow-xs hover:border-blue-300'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-1.5">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold leading-tight">Expert Courses</div>
                <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>Curated pathways</div>
              </div>

              <div
                className={`p-3 rounded-2xl border transition-all ${
                  isLight
                    ? 'bg-white/80 border-slate-200/80 shadow-xs hover:border-emerald-300'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-1.5">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold leading-tight">Track Progress</div>
                <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>Real-time analytics</div>
              </div>

              <div
                className={`p-3 rounded-2xl border transition-all ${
                  isLight
                    ? 'bg-white/80 border-slate-200/80 shadow-xs hover:border-purple-300'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-1.5">
                  <Award className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold leading-tight">Get Certified</div>
                <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>QR verification</div>
              </div>

              <div
                className={`p-3 rounded-2xl border transition-all ${
                  isLight
                    ? 'bg-white/80 border-slate-200/80 shadow-xs hover:border-amber-300'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-1.5">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold leading-tight">Opportunities</div>
                <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>Job matching</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <button
                id="hero-explore-courses-btn"
                onClick={() => onNavigate('courses')}
                className={`px-5 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 shadow-md flex items-center gap-2 group ${
                  isLight
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/25 hover:-translate-y-0.5'
                    : 'bg-white text-slate-950 hover:bg-slate-100 shadow-white/10 hover:-translate-y-0.5'
                }`}
              >
                <span>Explore Course Catalog</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                id="hero-skill-gap-btn"
                onClick={onOpenSkillGap}
                className={`px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 border backdrop-blur-md flex items-center gap-1.5 ${
                  isLight
                    ? 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200'
                    : 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border-blue-500/30'
                }`}
              >
                <Sparkles className="w-4 h-4 text-blue-500" />
                <span>AI Skill Gap Analyser</span>
              </button>

              <button
                id="hero-view-opportunities-btn"
                onClick={() => onNavigate('opportunities')}
                className={`px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 border backdrop-blur-md ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200/90 shadow-xs'
                    : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
                }`}
              >
                Career Matching
              </button>

              <button
                id="hero-view-leaderboard-btn"
                onClick={() => onNavigate('gamification')}
                className={`px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 border backdrop-blur-md ${
                  isLight
                    ? 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200'
                    : 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border-purple-500/30'
                }`}
              >
                Gamification & XP
              </button>
            </div>

            {/* 1-Click Role Switcher Demo Bar */}
            <div
              className={`p-3 rounded-2xl border transition-all ${
                isLight ? 'bg-white/70 border-slate-200/80 shadow-xs' : 'bg-white/5 border-white/10'
              }`}
            >
              <div
                className={`text-[10px] font-bold uppercase tracking-wider mb-2 font-mono ${
                  isLight ? 'text-slate-500' : 'text-white/50'
                }`}
              >
                1-Click Role Demo (Switch freely):
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  onClick={() => {
                    switchPersona('ADMIN');
                    onNavigate('dashboard');
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all border flex items-center gap-1 text-[11px] ${
                    isLight
                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                      : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border-rose-500/40'
                  }`}
                >
                  <ShieldAlert className="w-3 h-3" />
                  <span>Admin</span>
                </button>
                <button
                  onClick={() => {
                    switchPersona('TRAINER');
                    onNavigate('dashboard');
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all border flex items-center gap-1 text-[11px] ${
                    isLight
                      ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                      : 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border-indigo-500/40'
                  }`}
                >
                  <Briefcase className="w-3 h-3" />
                  <span>Trainer</span>
                </button>
                <button
                  onClick={() => {
                    switchPersona('TRAINEE');
                    onNavigate('dashboard');
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all border flex items-center gap-1 text-[11px] ${
                    isLight
                      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                      : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
                  }`}
                >
                  <GraduationCap className="w-3 h-3" />
                  <span>Trainee</span>
                </button>
                <button
                  onClick={() => {
                    switchPersona('PENDING_TRAINER');
                    onNavigate('dashboard');
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all border flex items-center gap-1 text-[11px] ${
                    isLight
                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>Pending</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Asset */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              {/* Outer Glow Halo */}
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-blue-500 to-indigo-600 opacity-20 blur-xl"></div>

              {/* Main Artwork Container */}
              <div
                className={`relative rounded-3xl overflow-hidden border shadow-2xl transition-all ${
                  isLight
                    ? 'bg-white border-slate-200 shadow-slate-900/10'
                    : 'bg-slate-900/80 border-white/15 shadow-black/60'
                }`}
              >
                <img
                  src={BrandVisuals.heroBanner}
                  alt="Student focused on learning skills with laptop and books"
                  className="w-full h-auto object-cover transform hover:scale-[1.02] transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />

                {/* Floating pill badge overlay */}
                <div className="absolute top-4 left-4 backdrop-blur-md bg-white/90 dark:bg-slate-950/85 px-3 py-1.5 rounded-full border border-white/20 shadow-md flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                    Live Industry Curricula
                  </span>
                </div>

                {/* Bottom caption overlay */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent p-4 text-white text-left">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-xs font-medium">Programming • Web Dev • Cloud Architecture</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Platform KPI Stats Ribbon */}
        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-3.5">
          <div
            className={`p-5 rounded-2xl border backdrop-blur-xl text-center transition-all duration-200 group hover:-translate-y-0.5 ${
              isLight
                ? 'bg-white/80 border-slate-200/90 shadow-xs hover:border-blue-300'
                : 'bg-white/5 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="w-9 h-9 rounded-xl mx-auto flex items-center justify-center mb-2 bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Users className="w-4 h-4" />
            </div>
            <div
              className={`text-2xl sm:text-3xl font-black tracking-tight font-mono ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              {stats?.totalTrainees || 24}+
            </div>
            <div className={`text-xs mt-0.5 font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Enrolled Learners
            </div>
          </div>

          <div
            className={`p-5 rounded-2xl border backdrop-blur-xl text-center transition-all duration-200 group hover:-translate-y-0.5 ${
              isLight
                ? 'bg-white/80 border-slate-200/90 shadow-xs hover:border-emerald-300'
                : 'bg-white/5 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="w-9 h-9 rounded-xl mx-auto flex items-center justify-center mb-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div
              className={`text-2xl sm:text-3xl font-black tracking-tight font-mono ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              {stats?.totalCourses || 6}
            </div>
            <div className={`text-xs mt-0.5 font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Specialized Courses
            </div>
          </div>

          <div
            className={`p-5 rounded-2xl border backdrop-blur-xl text-center transition-all duration-200 group hover:-translate-y-0.5 ${
              isLight
                ? 'bg-white/80 border-slate-200/90 shadow-xs hover:border-indigo-300'
                : 'bg-white/5 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="w-9 h-9 rounded-xl mx-auto flex items-center justify-center mb-2 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Award className="w-4 h-4" />
            </div>
            <div
              className={`text-2xl sm:text-3xl font-black tracking-tight font-mono ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              {stats?.totalCertificates || 18}
            </div>
            <div className={`text-xs mt-0.5 font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Verified Certifications
            </div>
          </div>

          <div
            className={`p-5 rounded-2xl border backdrop-blur-xl text-center transition-all duration-200 group hover:-translate-y-0.5 ${
              isLight
                ? 'bg-white/80 border-slate-200/90 shadow-xs hover:border-teal-300'
                : 'bg-white/5 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="w-9 h-9 rounded-xl mx-auto flex items-center justify-center mb-2 bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div
              className={`text-2xl sm:text-3xl font-black tracking-tight font-mono ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
            >
              {stats?.completionRate || 84}%
            </div>
            <div className={`text-xs mt-0.5 font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Avg. Completion Rate
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

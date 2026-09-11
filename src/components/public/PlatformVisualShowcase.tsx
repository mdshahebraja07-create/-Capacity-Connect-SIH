import React from 'react';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Award,
  Video,
  FileText,
  Briefcase,
  Layers,
  ExternalLink,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.tsx';
import { BrandVisuals } from '../../assets/images/index.ts';

interface PlatformVisualShowcaseProps {
  onNavigate: (view: string) => void;
  onOpenSkillGap?: () => void;
}

export const PlatformVisualShowcase: React.FC<PlatformVisualShowcaseProps> = ({
  onNavigate,
  onOpenSkillGap,
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <section className="py-16 sm:py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold mb-4 backdrop-blur-md border ${
              isLight
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Structured Competency Framework</span>
          </div>

          <h2
            className={`text-3xl sm:text-4xl font-extrabold tracking-tight mb-4 ${
              isLight ? 'text-slate-950' : 'text-white'
            }`}
          >
            A Simple, Premium Pathway to High-Demand Skills
          </h2>
          <p
            className={`text-base sm:text-lg leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-white/70'
            }`}
          >
            Experience a clean, structured progression from foundational concepts to verified credentials and real-world career opportunities.
          </p>
        </div>

        {/* Feature 1: The 5-Step Learning Journey (Image: learningSteps) */}
        <div
          className={`rounded-3xl border overflow-hidden transition-all duration-300 mb-12 ${
            isLight
              ? 'bg-white border-slate-200 shadow-sm hover:shadow-md'
              : 'bg-slate-900/60 border-white/10 hover:border-white/20 shadow-xl'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-10 lg:p-12">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mb-4 border border-indigo-500/20">
                <Layers className="w-3.5 h-3.5" />
                <span>The Learning Journey</span>
              </div>

              <h3
                className={`text-2xl sm:text-3xl font-extrabold tracking-tight mb-3 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                Learn • Practice • Assess • Improve • Grow
              </h3>

              <p
                className={`text-sm sm:text-base leading-relaxed mb-6 ${
                  isLight ? 'text-slate-600' : 'text-white/70'
                }`}
              >
                Every milestone along your customized competency roadmap is engineered for retention and confidence, guiding you steadily up each stepping stone.
              </p>

              {/* 5-Step Ladder pills */}
              <div className="space-y-2.5 mb-8">
                <div
                  className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <span className="w-7 h-7 rounded-lg bg-blue-500 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Learn: </span>
                    <span className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
                      Interactive video lectures, curated study materials & PDFs.
                    </span>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <span className="w-7 h-7 rounded-lg bg-emerald-500 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Practice: </span>
                    <span className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
                      Applied exercises, sandbox coding, and guided drills.
                    </span>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <span className="w-7 h-7 rounded-lg bg-amber-500 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400">Assess: </span>
                    <span className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
                      Smart assignments: MCQ, True/False, Fill in blanks, and timed tests.
                    </span>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <span className="w-7 h-7 rounded-lg bg-purple-500 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    4
                  </span>
                  <div>
                    <span className="text-xs font-bold text-purple-600 dark:text-purple-400">Improve: </span>
                    <span className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
                      AI-driven gap analysis highlighting weakest topics and targeted exercises.
                    </span>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <span className="w-7 h-7 rounded-lg bg-indigo-700 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    5
                  </span>
                  <div>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Grow: </span>
                    <span className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
                      Verified credentials, XP streak badges, and direct job opportunities.
                    </span>
                  </div>
                </div>
              </div>

              <button
                id="showcase-competencies-btn"
                onClick={() => onNavigate('competencies')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
              >
                <span>Explore Competency Framework</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-lg relative group">
                <img
                  src={BrandVisuals.learningSteps}
                  alt="Stepping stone staircase illustrating Learn, Practice, Assess, Improve, Grow"
                  className="w-full h-auto object-cover transform group-hover:scale-[1.02] transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Feature 2 & 3: Two-Column Split (Interactive Study & Digital Certificates) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Left Card: Video Lectures & PDFs (Image: interactiveStudy) */}
          <div
            className={`rounded-3xl border overflow-hidden transition-all duration-300 p-6 sm:p-8 flex flex-col justify-between ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm hover:shadow-md'
                : 'bg-slate-900/60 border-white/10 hover:border-white/20 shadow-xl'
            }`}
          >
            <div>
              <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-md mb-6">
                <img
                  src={BrandVisuals.interactiveStudy}
                  alt="Student watching video lectures with PDFs and study materials"
                  className="w-full h-48 sm:h-56 object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                  Self-Paced & Structured
                </span>
              </div>

              <h3
                className={`text-xl sm:text-2xl font-extrabold tracking-tight mb-2.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                Video Lectures, PDFs & Study Materials
              </h3>

              <p
                className={`text-xs sm:text-sm leading-relaxed mb-6 ${
                  isLight ? 'text-slate-600' : 'text-white/70'
                }`}
              >
                High-definition module lessons taught by industry practitioners, paired with downloadable cheatsheets, slides, and code repositories.
              </p>

              <div className="grid grid-cols-3 gap-2 text-center mb-6">
                <div
                  className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <Video className="w-4 h-4 mx-auto mb-1 text-blue-500" />
                  <div className="text-[11px] font-bold">HD Lectures</div>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <FileText className="w-4 h-4 mx-auto mb-1 text-purple-500" />
                  <div className="text-[11px] font-bold">PDF Notes</div>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <TrendingUp className="w-4 h-4 mx-auto mb-1 text-emerald-500" />
                  <div className="text-[11px] font-bold">Timed Quizzes</div>
                </div>
              </div>
            </div>

            <button
              id="showcase-courses-btn"
              onClick={() => onNavigate('courses')}
              className={`w-full py-3 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 border ${
                isLight
                  ? 'bg-slate-50 hover:bg-slate-100 text-slate-900 border-slate-200'
                  : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
              }`}
            >
              <span>Browse All Courses</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Right Card: Digital Certificate & Trophy (Image: certificateAchievement) */}
          <div
            className={`rounded-3xl border overflow-hidden transition-all duration-300 p-6 sm:p-8 flex flex-col justify-between ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm hover:shadow-md'
                : 'bg-slate-900/60 border-white/10 hover:border-white/20 shadow-xl'
            }`}
          >
            <div>
              <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-md mb-6">
                <img
                  src={BrandVisuals.certificateAchievement}
                  alt="Certificate of completion with graduation cap, golden trophy and QR code"
                  className="w-full h-48 sm:h-56 object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                  Accredited Proof
                </span>
              </div>

              <h3
                className={`text-xl sm:text-2xl font-extrabold tracking-tight mb-2.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                Certificate of Completion: Your Hard Work Pays Off!
              </h3>

              <p
                className={`text-xs sm:text-sm leading-relaxed mb-6 ${
                  isLight ? 'text-slate-600' : 'text-white/70'
                }`}
              >
                Graduate with tamper-evident digital certificates verified by public QR code, verifiable on LinkedIn, and trusted by leading employers worldwide.
              </p>

              <div className="grid grid-cols-3 gap-2 text-center mb-6">
                <div
                  className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <Award className="w-4 h-4 mx-auto mb-1 text-amber-500" />
                  <div className="text-[11px] font-bold">Verified Hash</div>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <ExternalLink className="w-4 h-4 mx-auto mb-1 text-blue-500" />
                  <div className="text-[11px] font-bold">Instant Share</div>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <Briefcase className="w-4 h-4 mx-auto mb-1 text-emerald-500" />
                  <div className="text-[11px] font-bold">Build Portfolio</div>
                </div>
              </div>
            </div>

            <button
              id="showcase-verify-btn"
              onClick={() => onNavigate('verify')}
              className={`w-full py-3 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 border ${
                isLight
                  ? 'bg-slate-50 hover:bg-slate-100 text-slate-900 border-slate-200'
                  : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
              }`}
            >
              <span>Verify a Credential Online</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Feature 4: Interactive Skill Gap Analyser & Career Opportunity Matching */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Skill Gap Matrix (Mirroring Panel 5 of Reference Image) */}
          <div
            className={`lg:col-span-6 rounded-3xl border p-6 sm:p-8 flex flex-col justify-between transition-all ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm'
                : 'bg-slate-900/60 border-white/10 shadow-xl'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Skill Gap Analysis</span>
                </div>
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  82% Readiness
                </span>
              </div>

              <h3
                className={`text-xl sm:text-2xl font-extrabold tracking-tight mb-2 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                Your Skills & Growth Matrix
              </h3>
              <p className={`text-xs leading-relaxed mb-6 ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
                Diagnose baseline competencies, uncover hidden gaps, and receive targeted modules automatically.
              </p>

              {/* Progress bars corresponding to image */}
              <div className="space-y-3.5 mb-6">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>JavaScript</span>
                    <span className="text-blue-600 dark:text-blue-400 font-mono">90%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full w-[90%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>React & Redux</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono">75%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full w-[75%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Node.js Backend</span>
                    <span className="text-amber-600 dark:text-amber-400 font-mono">60%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full w-[60%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Python & Data Structures</span>
                    <span className="text-purple-600 dark:text-purple-400 font-mono">45%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full w-[45%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>PostgreSQL & SQL</span>
                    <span className="text-rose-500 font-mono">30%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <div className="h-full bg-rose-500 rounded-full w-[30%]" />
                  </div>
                </div>
              </div>

              {/* Categorization chips */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6 text-xs">
                <div
                  className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-800' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold mb-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Strong Skills</span>
                  </div>
                  <div className="text-[11px] opacity-80">JavaScript, HTML, CSS</div>
                </div>

                <div
                  className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-amber-50/70 border-amber-200/80 text-amber-800' : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold mb-0.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    <span>In Progress</span>
                  </div>
                  <div className="text-[11px] opacity-80">React, Node.js</div>
                </div>

                <div
                  className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-rose-50/70 border-rose-200/80 text-rose-800' : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold mb-0.5">
                    <XCircle className="w-3.5 h-3.5 text-rose-500" />
                    <span>Missing Skills</span>
                  </div>
                  <div className="text-[11px] opacity-80">TypeScript, Docker</div>
                </div>
              </div>
            </div>

            <button
              id="showcase-open-skill-gap-btn"
              onClick={onOpenSkillGap}
              className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>Launch AI Skill Gap Analyser</span>
            </button>
          </div>

          {/* Career Opportunities Signpost (Mirroring Panel 6 of Reference Image with careerPath image) */}
          <div
            className={`lg:col-span-6 rounded-3xl border overflow-hidden transition-all duration-300 p-6 sm:p-8 flex flex-col justify-between ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm'
                : 'bg-slate-900/60 border-white/10 shadow-xl'
            }`}
          >
            <div>
              <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-md mb-6">
                <img
                  src={BrandVisuals.careerPath}
                  alt="Student looking at road signs for Internships, Jobs, Projects and Training Programs"
                  className="w-full h-48 sm:h-56 object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 mb-3">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Career Opportunities</span>
              </div>

              <h3
                className={`text-xl sm:text-2xl font-extrabold tracking-tight mb-2.5 ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                Your Skills Create Real Opportunities
              </h3>

              <p
                className={`text-xs sm:text-sm leading-relaxed mb-6 ${
                  isLight ? 'text-slate-600' : 'text-white/70'
                }`}
              >
                Turn verified competency badges into tangible offers. Discover curated internships, contract projects, and full-time roles algorithmically matched to your skill ratings.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
                <div
                  className={`p-2.5 rounded-xl border text-center ${
                    isLight ? 'bg-blue-50/60 border-blue-200/60 text-blue-900' : 'bg-blue-500/10 border-blue-500/20 text-blue-300'
                  }`}
                >
                  <span className="text-xs font-bold block">Internships</span>
                  <span className="text-[10px] opacity-70">12 Active</span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border text-center ${
                    isLight ? 'bg-emerald-50/60 border-emerald-200/60 text-emerald-900' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                  }`}
                >
                  <span className="text-xs font-bold block">Jobs</span>
                  <span className="text-[10px] opacity-70">28 Open</span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border text-center ${
                    isLight ? 'bg-amber-50/60 border-amber-200/60 text-amber-900' : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                  }`}
                >
                  <span className="text-xs font-bold block">Projects</span>
                  <span className="text-[10px] opacity-70">16 Live</span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border text-center ${
                    isLight ? 'bg-purple-50/60 border-purple-200/60 text-purple-900' : 'bg-purple-500/10 border-purple-500/20 text-purple-300'
                  }`}
                >
                  <span className="text-xs font-bold block">Training</span>
                  <span className="text-[10px] opacity-70">8 Cohorts</span>
                </div>
              </div>
            </div>

            <button
              id="showcase-opportunities-btn"
              onClick={() => onNavigate('opportunities')}
              className="w-full py-3 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>Explore Matched Opportunities</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

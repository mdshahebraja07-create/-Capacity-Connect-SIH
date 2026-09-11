import React, { useState, useEffect } from 'react';
import {
  Compass,
  CheckCircle2,
  Clock,
  Award,
  BookOpen,
  ArrowRight,
  Sparkles,
  RefreshCw,
  ChevronRight,
  Layers,
  Code2,
  GraduationCap,
  Target,
  Sliders,
  Calendar,
  AlertCircle,
  Lightbulb,
  Check,
  RotateCcw,
} from 'lucide-react';
import { competenciesApi } from '../../lib/api.ts';
import { LearningPathStep, AiLearningPathPlan, CompetencyGap, DigitalBadge } from '../../types.ts';
import { TrainerRatingBadge } from '../ratings/TrainerRatingBadge.tsx';
import { LearningPathGeneratorModal } from './LearningPathGeneratorModal.tsx';
import { BadgeEarnedCelebrationModal } from '../profile/BadgeEarnedCelebrationModal.tsx';
import { VeoVideoAnimatorModal } from '../profile/VeoVideoAnimatorModal.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';

interface PersonalizedLearningPathViewProps {
  onNavigateToCourses: () => void;
  onOpenCourse?: (courseId: string) => void;
  onNavigateToProfile?: () => void;
}

export const PersonalizedLearningPathView: React.FC<PersonalizedLearningPathViewProps> = ({
  onNavigateToCourses,
  onOpenCourse,
  onNavigateToProfile,
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [steps, setSteps] = useState<LearningPathStep[]>([]);
  const [plan, setPlan] = useState<AiLearningPathPlan | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [gaps, setGaps] = useState<CompetencyGap[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePhase, setActivePhase] = useState<'ALL' | 'FOUNDATION' | 'CORE' | 'MASTERY'>('ALL');
  const [showGeneratorModal, setShowGeneratorModal] = useState(false);
  const [expandedStepId, setExpandedStepId] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [unlockedBadge, setUnlockedBadge] = useState<DigitalBadge | null>(null);
  const [badgeForVeo, setBadgeForVeo] = useState<DigitalBadge | null>(null);
  const [showVeoModal, setShowVeoModal] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pathRes, gapsRes] = await Promise.all([
        competenciesApi.getLearningPath().catch(() => ({ learningPath: [], plan: undefined, summary: null })),
        competenciesApi.getTraineeGaps().catch(() => ({ gaps: [] })),
      ]);

      setSteps(pathRes.learningPath || []);
      if (pathRes.plan) {
        setPlan(pathRes.plan);
      } else {
        setPlan(null);
      }
      setSummary(pathRes.summary || null);
      setGaps(gapsRes.gaps || []);
    } catch (err) {
      console.warn('Failed to load learning path:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleMilestone = async (stepId: string, currentStatus: string) => {
    const isCompleted = currentStatus !== 'COMPLETED';
    try {
      const res = await competenciesApi.toggleMilestone(stepId, isCompleted);
      setSteps((prev) =>
        prev.map((s) =>
          s.id === stepId
            ? {
                ...s,
                status: isCompleted ? 'COMPLETED' : 'RECOMMENDED',
                progress: isCompleted ? 100 : 0,
              }
            : s
        )
      );

      // If completing this milestone earned a new digital badge, trigger celebration!
      if (isCompleted && res.newlyUnlockedBadges && res.newlyUnlockedBadges.length > 0) {
        setUnlockedBadge(res.newlyUnlockedBadges[0]);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update milestone progress.');
    }
  };

  const handlePathGenerated = (newPlan: AiLearningPathPlan) => {
    setPlan(newPlan);
    setSteps(newPlan.milestones || []);
    const totalSteps = newPlan.milestones?.length || 0;
    const completedSteps = newPlan.milestones?.filter((s) => s.status === 'COMPLETED').length || 0;
    setSummary({
      totalSteps,
      completedSteps,
      inProgressSteps: newPlan.milestones?.filter((s) => s.status === 'IN_PROGRESS').length || 0,
      overallProgress: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
      totalEstimatedHours: newPlan.totalEstimatedHours,
      estimatedWeeks: newPlan.estimatedWeeks,
      activePhase: newPlan.milestones?.find((s) => s.status !== 'COMPLETED')?.phase || 'FOUNDATION',
    });
  };

  const handleResetToBaseline = async () => {
    if (!window.confirm('Reset this learning pathway to the standard baseline sequence?')) return;
    setResetting(true);
    try {
      await competenciesApi.resetLearningPath();
      await loadData();
    } catch (err: any) {
      alert('Failed to reset learning path: ' + err.message);
    } finally {
      setResetting(false);
    }
  };

  const filteredSteps = steps.filter(
    (s) => activePhase === 'ALL' || s.phase === activePhase
  );

  const totalSteps = steps.length;
  const completedSteps = steps.filter((s) => s.status === 'COMPLETED').length;
  const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const isAiGenerated = plan?.generatedBy === 'gemini_ai';

  return (
    <div className="space-y-6 animate-in fade-in pb-12">
      {/* Top Banner with AI Callout */}
      <div className={`p-6 sm:p-8 rounded-3xl border backdrop-blur-xl shadow-xl transition-all ${
        isLight
          ? 'bg-white border-slate-200 shadow-slate-200/50'
          : 'bg-white/5 border-white/10'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-500/15 text-blue-400 border border-blue-500/25 font-mono">
                <Compass className="w-3.5 h-3.5" />
                <span>Personalized Learning Sequence</span>
              </span>
              {isAiGenerated ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-gradient-to-r from-blue-500/20 via-indigo-500/20 to-purple-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Sequenced by Gemini AI (gemini-3.8-flash)</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/10 text-white/70">
                  Standard Baseline
                </span>
              )}
            </div>

            <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}>
              {plan?.title || 'Personalized Competency Learning Sequence'}
            </h2>

            <p className={`text-xs mt-1.5 max-w-2xl leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-white/60'
            }`}>
              {plan?.summary ||
                'Sequenced curriculum sequence based on your diagnosed competency gaps. Milestones progress from prerequisite Foundations to Core systems design and enterprise Mastery.'}
            </p>

            {plan?.targetRole && (
              <div className="mt-3 flex items-center gap-3 flex-wrap text-xs">
                <div className={`px-2.5 py-1 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 ${
                  isLight ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-white/5 border-white/10 text-white/80'
                }`}>
                  <Target className="w-3.5 h-3.5 text-blue-400" />
                  <span>Target Role: <strong className="font-bold">{plan.targetRole}</strong></span>
                </div>
                <div className={`px-2.5 py-1 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 ${
                  isLight ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-white/5 border-white/10 text-white/80'
                }`}>
                  <Calendar className="w-3.5 h-3.5 text-purple-400" />
                  <span>Est. Timeline: <strong className="font-bold">{plan.estimatedWeeks || 6} Weeks</strong> ({plan.weeklyHours || 10} hrs/wk)</span>
                </div>
                <div className={`px-2.5 py-1 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 ${
                  isLight ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-white/5 border-white/10 text-white/80'
                }`}>
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Total: <strong className="font-bold">{plan.totalEstimatedHours || summary?.totalEstimatedHours || 32} Study Hours</strong></span>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={loadData}
              className={`p-2.5 rounded-xl border transition-colors ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                  : 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border-white/10'
              }`}
              title="Refresh learning path"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {plan && (
              <button
                type="button"
                onClick={handleResetToBaseline}
                disabled={resetting}
                className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                    : 'bg-white/5 hover:bg-white/10 text-white/70 border-white/10'
                }`}
                title="Reset to default baseline sequence"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Baseline</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowGeneratorModal(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-600/30 hover:shadow-indigo-600/40"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{plan ? 'Regenerate with Gemini AI' : 'Generate with Gemini AI'}</span>
            </button>

            <button
              type="button"
              onClick={onNavigateToCourses}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isLight
                  ? 'bg-slate-200 hover:bg-slate-300 text-slate-800 border-slate-300'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
              }`}
            >
              <span>Course Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Gemini AI Pedagogical Rationale Callout Card */}
        {plan?.pedagogicalRationale && (
          <div className={`mt-6 p-4 sm:p-5 rounded-2xl border text-xs flex items-start gap-3.5 ${
            isLight
              ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 text-slate-800'
              : 'bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-purple-950/40 border-indigo-500/30 text-white/90'
          }`}>
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
              <Lightbulb className="w-4 h-4 text-amber-400" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[11px] uppercase tracking-wider text-blue-400 font-mono">
                  Gemini Pedagogical Sequencing Rationale
                </span>
                <span className="text-[10px] opacity-60">• Bloom&apos;s Taxonomy Optimized</span>
              </div>
              <p className={`leading-relaxed ${isLight ? 'text-slate-700 font-medium' : 'text-white/80'}`}>
                {plan.pedagogicalRationale}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Progress & Summary Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className={`p-5 rounded-2xl border backdrop-blur-md ${
          isLight ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'
        }`}>
          <div className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
            Path Completion
          </div>
          <div className="text-2xl font-black text-blue-500 mt-1 font-mono">
            {progressPercent}%
          </div>
          <div className={`w-full h-1.5 rounded-full mt-2 overflow-hidden ${
            isLight ? 'bg-slate-200' : 'bg-white/10'
          }`}>
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className={`p-5 rounded-2xl border backdrop-blur-md ${
          isLight ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'
        }`}>
          <div className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
            Total Milestones
          </div>
          <div className={`text-2xl font-black mt-1 font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {completedSteps} / {totalSteps}
          </div>
          <div className={`text-[10px] mt-1 ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
            Competency milestones
          </div>
        </div>

        <div className={`p-5 rounded-2xl border backdrop-blur-md ${
          isLight ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'
        }`}>
          <div className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
            Estimated Time
          </div>
          <div className="text-2xl font-black text-emerald-500 mt-1 font-mono">
            {plan?.totalEstimatedHours || summary?.totalEstimatedHours || 32} hrs
          </div>
          <div className={`text-[10px] mt-1 ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
            {plan?.estimatedWeeks ? `~${plan.estimatedWeeks} weeks @ ${plan.weeklyHours}h/wk` : 'Structured curriculum'}
          </div>
        </div>

        <div className={`p-5 rounded-2xl border backdrop-blur-md ${
          isLight ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'
        }`}>
          <div className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
            Active Phase
          </div>
          <div className="text-2xl font-black text-purple-500 mt-1 font-mono uppercase">
            {summary?.activePhase || 'Core'}
          </div>
          <div className={`text-[10px] mt-1 ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
            Advancing mastery
          </div>
        </div>
      </div>

      {/* Phase Filter Tabs */}
      <div className={`flex items-center gap-2 border-b pb-3 overflow-x-auto ${
        isLight ? 'border-slate-200' : 'border-white/10'
      }`}>
        {(['ALL', 'FOUNDATION', 'CORE', 'MASTERY'] as const).map((phase) => {
          const count = phase === 'ALL' ? steps.length : steps.filter((s) => s.phase === phase).length;
          return (
            <button
              key={phase}
              onClick={() => setActivePhase(phase)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activePhase === phase
                  ? isLight
                    ? 'bg-slate-900 text-white font-bold shadow-md'
                    : 'bg-white text-slate-950 font-bold shadow-md'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {phase === 'ALL' ? 'All Sequence Steps' : `Phase: ${phase}`} ({count})
            </button>
          );
        })}
      </div>

      {/* Milestones Sequenced Timeline */}
      {loading ? (
        <div className={`p-12 text-center text-xs rounded-3xl border animate-pulse ${
          isLight ? 'bg-white border-slate-200 text-slate-500' : 'bg-white/5 border-white/10 text-white/40'
        }`}>
          Synthesizing optimal curriculum sequencing...
        </div>
      ) : filteredSteps.length === 0 ? (
        <div className={`p-12 text-center rounded-3xl border ${
          isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-white/5 border-white/10 text-white'
        }`}>
          <Compass className="w-8 h-8 text-blue-400/50 mx-auto mb-2" />
          <h3 className="text-sm font-bold">No milestones found in this phase</h3>
          <p className="text-xs opacity-60 mt-1 mb-4">Select &quot;All Sequence Steps&quot; or launch Gemini AI to generate an updated roadmap.</p>
          <button
            type="button"
            onClick={() => setShowGeneratorModal(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
          >
            Generate AI Learning Sequence
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSteps.map((step, idx) => {
            const isCompleted = step.status === 'COMPLETED';
            const isExpanded = expandedStepId === step.id;

            return (
              <div
                key={step.id || idx}
                className={`p-5 sm:p-6 rounded-3xl border transition-all backdrop-blur-xl ${
                  isCompleted
                    ? isLight
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-emerald-500/10 border-emerald-500/30'
                    : isLight
                    ? 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-md'
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Left info */}
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleToggleMilestone(step.id, step.status)}
                      className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 border transition-all mt-0.5 ${
                        isCompleted
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-md shadow-emerald-500/20'
                          : isLight
                          ? 'bg-slate-100 border-slate-300 text-slate-400 hover:border-blue-400 hover:text-blue-500'
                          : 'bg-white/5 border-white/20 text-white/40 hover:border-white/40 hover:text-white'
                      }`}
                      title={isCompleted ? 'Mark as Incomplete' : 'Mark Milestone as Completed'}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>

                    <div className="flex-1 min-w-0">
                      {/* Step Badges */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                          isLight ? 'bg-slate-200 text-slate-800' : 'bg-white/10 text-white/70'
                        }`}>
                          Step #{step.stepNumber || idx + 1}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold ${
                            step.phase === 'FOUNDATION'
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                              : step.phase === 'CORE'
                              ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {step.phase} PHASE
                        </span>
                        <span className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                          {step.category} • {step.code}
                        </span>
                        {step.priority && (
                          <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${
                            step.priority === 'CRITICAL' || step.gapScore >= 3
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : 'bg-blue-500/10 text-blue-400'
                          }`}>
                            {step.priority}
                          </span>
                        )}
                      </div>

                      {/* Milestone Title */}
                      <h3
                        className={`text-base font-bold mt-1.5 ${
                          isCompleted
                            ? 'line-through text-emerald-600'
                            : isLight
                            ? 'text-slate-900'
                            : 'text-white'
                        }`}
                      >
                        {step.competencyName}
                      </h3>

                      {/* Diagnostic Transition */}
                      <div className={`text-xs mt-1 flex items-center gap-3 flex-wrap ${
                        isLight ? 'text-slate-600' : 'text-white/60'
                      }`}>
                        <span>
                          Current: <strong className={isLight ? 'text-slate-900 font-bold' : 'text-white font-bold'}>{step.currentLevel}</strong>
                        </span>
                        <span>→</span>
                        <span>
                          Target: <strong className="text-blue-500 font-bold">{step.targetLevel}</strong>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-mono opacity-80">
                          <Clock className="w-3 h-3" />
                          <span>~{step.estimatedHours} hrs</span>
                        </span>
                        {step.gapScore > 0 && (
                          <>
                            <span>•</span>
                            <span className="font-mono text-amber-500 font-bold">
                              Gap Score: {step.gapScore}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Pedagogical Rationale Quote */}
                      {step.rationale && (
                        <div className={`mt-2.5 p-3 rounded-xl border text-xs leading-relaxed ${
                          isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-700'
                            : 'bg-white/[0.03] border-white/10 text-white/80'
                        }`}>
                          <div className="flex items-start gap-2">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                            <div>
                              <strong className="text-[10px] uppercase font-mono tracking-wider text-blue-400 block mb-0.5">
                                Pedagogical Prerequisite Logic:
                              </strong>
                              <span>{step.rationale}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Practical Project & Key Topics Details */}
                      {(step.practicalProject || (step.keyTopics && step.keyTopics.length > 0)) && (
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => setExpandedStepId(isExpanded ? null : step.id)}
                            className="text-[11px] font-semibold text-blue-500 hover:text-blue-400 flex items-center gap-1"
                          >
                            <span>{isExpanded ? 'Hide Milestone Details' : 'View Capstone Project & Key Topics'}</span>
                            <ChevronRight className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                          </button>

                          {isExpanded && (
                            <div className={`mt-3 p-3.5 rounded-2xl border space-y-3 animate-in fade-in ${
                              isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/10'
                            }`}>
                              {step.practicalProject && (
                                <div>
                                  <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-purple-400 mb-1">
                                    <Code2 className="w-3.5 h-3.5" />
                                    <span>Hands-On Capstone / Challenge:</span>
                                  </div>
                                  <p className={`text-xs ${isLight ? 'text-slate-700' : 'text-white/80'}`}>
                                    {step.practicalProject}
                                  </p>
                                </div>
                              )}

                              {step.keyTopics && step.keyTopics.length > 0 && (
                                <div>
                                  <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 mb-1">
                                    <GraduationCap className="w-3.5 h-3.5" />
                                    <span>Core Syllabus Highlights:</span>
                                  </div>
                                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
                                    {step.keyTopics.map((topic, tIdx) => (
                                      <li key={tIdx} className={`flex items-start gap-1.5 ${isLight ? 'text-slate-700' : 'text-white/70'}`}>
                                        <span className="w-1 h-1 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                                        <span>{topic}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {step.verificationCriteria && (
                                <div className={`pt-2 border-t text-[11px] flex items-center gap-2 ${
                                  isLight ? 'border-slate-200 text-slate-600' : 'border-white/10 text-white/60'
                                }`}>
                                  <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                  <span><strong>Verification Benchmark:</strong> {step.verificationCriteria}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Assigned Course & Trainer with Rating */}
                  <div className={`flex flex-col sm:flex-row sm:items-center gap-3 pt-3 md:pt-0 border-t md:border-t-0 shrink-0 ${
                    isLight ? 'border-slate-200' : 'border-white/10'
                  }`}>
                    {step.course ? (
                      <div className="text-left sm:text-right">
                        <div className={`text-[10px] uppercase font-mono font-bold ${
                          isLight ? 'text-slate-500' : 'text-white/40'
                        }`}>
                          Aligned Platform Course
                        </div>
                        <div className={`text-xs font-bold truncate max-w-xs ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}>
                          {step.course.title}
                        </div>
                        {step.trainer && (
                          <div className="mt-1 flex sm:justify-end">
                            <TrainerRatingBadge
                              trainerId={step.trainer.id}
                              trainerName={step.trainer.fullName || (step.trainer as any).name || 'Trainer'}
                              size="sm"
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-left sm:text-right">
                        <div className={`text-[10px] uppercase font-mono font-bold ${
                          isLight ? 'text-slate-500' : 'text-white/40'
                        }`}>
                          Target Competency
                        </div>
                        <div className={`text-xs font-medium ${isLight ? 'text-slate-700' : 'text-white/60'}`}>
                          Self-paced project validation
                        </div>
                      </div>
                    )}

                    {step.course ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (onOpenCourse) onOpenCourse(step.course!.id);
                          else onNavigateToCourses();
                        }}
                        className="px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shrink-0 shadow-md shadow-blue-600/20"
                      >
                        <span>Start Learning</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onNavigateToCourses}
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1 transition-colors shrink-0 ${
                          isLight
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                            : 'bg-white/5 hover:bg-white/10 text-white/70 border-white/10'
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Find Course</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Generator Modal */}
      <LearningPathGeneratorModal
        isOpen={showGeneratorModal}
        onClose={() => setShowGeneratorModal(false)}
        gaps={gaps}
        onPathGenerated={handlePathGenerated}
      />

      {/* Digital Badge Earned Celebration */}
      <BadgeEarnedCelebrationModal
        badge={unlockedBadge}
        isOpen={!!unlockedBadge}
        onClose={() => setUnlockedBadge(null)}
        onViewInProfile={() => {
          setUnlockedBadge(null);
          if (onNavigateToProfile) onNavigateToProfile();
        }}
        onAnimateVideo={(badge) => {
          setUnlockedBadge(null);
          setBadgeForVeo(badge);
          setShowVeoModal(true);
        }}
      />

      {/* Veo Video Animator Modal */}
      <VeoVideoAnimatorModal
        isOpen={showVeoModal}
        onClose={() => setShowVeoModal(false)}
        preloadedBadge={badgeForVeo}
      />
    </div>
  );
};

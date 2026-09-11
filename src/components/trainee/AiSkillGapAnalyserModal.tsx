import React, { useState } from 'react';
import {
  Sparkles,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Briefcase,
  DollarSign,
  Layers,
  X,
  RefreshCw,
} from 'lucide-react';
import { AiSkillGapAnalysisResult } from '../../types.ts';
import { competenciesApi } from '../../lib/api.ts';

interface AiSkillGapAnalyserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRoadmap?: () => void;
}

const PRESET_ROLES = [
  'Cloud Native Solutions Architect',
  'Full-Stack AI & LLM Systems Engineer',
  'DevOps & Platform Reliability Engineer',
  'Cybersecurity & Zero-Trust Architect',
  'High-Performance Backend Data Engineer',
];

export const AiSkillGapAnalyserModal: React.FC<AiSkillGapAnalyserModalProps> = ({
  isOpen,
  onClose,
  onOpenRoadmap,
}) => {
  const [targetRole, setTargetRole] = useState(PRESET_ROLES[0]);
  const [customRole, setCustomRole] = useState('');
  const [analysis, setAnalysis] = useState<AiSkillGapAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRunAnalysis = async (roleToAnalyze: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await competenciesApi.analyzeSkillGapsWithAi(roleToAnalyze);
      if (res.analysis) {
        setAnalysis(res.analysis);
      } else {
        setError('No analysis returned from engine.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to conduct AI skill gap analysis.');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedRole = customRole.trim() || targetRole;

  return (
    <div id="ai-gap-analyser-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div
        id="ai-gap-analyser-card"
        className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                AI Skill Gap Analyser & Career Alignment
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  Gemini 3.8
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Deep competency diagnostic comparing your verified skills against industry benchmarks.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target Role Selector Bar */}
        <div className="p-4 bg-slate-100 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
            Select Your Target Professional Specialization:
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {PRESET_ROLES.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  setTargetRole(role);
                  setCustomRole('');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                  targetRole === role && !customRole
                    ? 'border-amber-500 bg-amber-500 text-white font-semibold shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              placeholder="Or enter a custom career target (e.g. Distributed Database Engineer)..."
              className="flex-1 px-3.5 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
            />
            <button
              id="btn-run-skill-gap-analysis"
              onClick={() => handleRunAnalysis(selectedRole)}
              disabled={isLoading}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition disabled:opacity-50"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {isLoading ? 'Analyzing Skills...' : 'Run Gap Analysis'}
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!analysis && !isLoading && (
            <div className="text-center py-12 space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Target className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                Ready to Analyze Your Skill Profile
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Click "Run Gap Analysis" to formulate your readiness metrics, identify critical gaps, and construct an actionable career progression plan for <span className="font-semibold text-amber-600 dark:text-amber-400">{selectedRole}</span>.
              </p>
              <button
                onClick={() => handleRunAnalysis(selectedRole)}
                className="mt-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition"
              >
                Analyze Now
              </button>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-16 space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center animate-spin">
                <RefreshCw className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Synthesizing Verified Competencies & Career Benchmarks...
              </h3>
              <p className="text-xs text-slate-400">
                Cross-referencing verified assessment scores, completed modules, and syllabus requirements.
              </p>
            </div>
          )}

          {analysis && !isLoading && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Overall Readiness & Executive Summary Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/5 via-slate-50 to-amber-500/10 dark:from-amber-950/20 dark:via-slate-850 dark:to-slate-900 border border-amber-500/20 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-600 dark:text-amber-400">
                      Target Role Diagnostic
                    </span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-slate-100">
                      {analysis.targetRole}
                    </h3>
                  </div>

                  <div className="flex items-center gap-4 bg-white dark:bg-slate-800 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-750 shadow-sm">
                    <div className="text-right">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Readiness Score</p>
                      <p className="text-2xl font-black text-amber-600 dark:text-amber-400">
                        {analysis.overallReadiness}%
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-full border-4 border-amber-500 flex items-center justify-center text-xs font-bold">
                      {analysis.overallReadiness >= 75 ? '🔥' : '📈'}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white/70 dark:bg-slate-800/70 p-3.5 rounded-xl border border-current/10">
                  {analysis.executiveSummary}
                </p>

                {/* Industry Benchmark Pills */}
                {analysis.industryDemandBenchmark && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-800/50">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-500" />
                      <div>
                        <p className="text-[10px] text-slate-400">Market Demand</p>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {analysis.industryDemandBenchmark.demandLevel.replace('_', ' ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-amber-500" />
                      <div>
                        <p className="text-[10px] text-slate-400">Comp. Benchmark</p>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {analysis.industryDemandBenchmark.averageSalaryRange}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-indigo-500" />
                      <div>
                        <p className="text-[10px] text-slate-400">Top Sectors</p>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {analysis.industryDemandBenchmark.topHiringSectors?.join(', ')}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Critical Skill Gaps */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                    Identified Competency Gaps ({analysis.criticalGaps?.length || 0})
                  </h4>
                  <span className="text-[11px] text-slate-400">Prioritized by career impact</span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {analysis.criticalGaps?.map((gap, gIdx) => (
                    <div
                      key={gIdx}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                              {gap.name}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              gap.severity === 'CRITICAL'
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                                : gap.severity === 'MODERATE'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                            }`}>
                              {gap.severity} GAP
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            Current:{' '}
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {gap.currentLevel}
                            </span>{' '}
                            ➔ Target Required:{' '}
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              {gap.requiredLevel}
                            </span>
                          </p>
                        </div>

                        <div className="text-right flex-shrink-0">
                          <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                            Gap: {gap.gapScore}%
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400 italic mb-3">
                        "{gap.pedagogicalRationale}"
                      </p>

                      {gap.recommendedCourse && (
                        <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                            <div>
                              <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                                Recommended: {gap.recommendedCourse.title}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {gap.recommendedCourse.category} • {gap.recommendedCourse.duration}
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                            Available in Catalog
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Strengths */}
              {analysis.strengths && analysis.strengths.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Verified Strengths & Met Standards ({analysis.strengths.length})
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {analysis.strengths.map((str, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/20 dark:bg-emerald-950/10 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-slate-900 dark:text-slate-100">{str.name}</span>
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 rounded">
                            {str.level}
                          </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-[11px]">{str.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3-Phase Strategic Action Plan */}
              {analysis.strategicActionPlan && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-500" />
                    Strategic Action Plan ({analysis.strategicActionPlan.length} Phases)
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {analysis.strategicActionPlan.map((phase, pIdx) => (
                      <div
                        key={pIdx}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850/70 flex flex-col justify-between text-xs"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase">
                              Phase {pIdx + 1}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              ~{phase.estimatedWeeks} Weeks
                            </span>
                          </div>
                          <h5 className="font-bold text-slate-900 dark:text-slate-100 mb-1">{phase.phase}</h5>
                          <p className="text-[11px] text-slate-500 mb-3">{phase.focus}</p>

                          <ul className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                            {phase.actionItems?.map((item, iIdx) => (
                              <li key={iIdx} className="flex items-start gap-1.5">
                                <span className="text-amber-500">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer with 1-Click Roadmap Trigger */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 transition"
          >
            Close
          </button>

          {analysis && (
            <button
              id="btn-open-personalized-roadmap"
              onClick={() => {
                onClose();
                if (onOpenRoadmap) onOpenRoadmap();
              }}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition"
            >
              <span>Personalized Learning Roadmap</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

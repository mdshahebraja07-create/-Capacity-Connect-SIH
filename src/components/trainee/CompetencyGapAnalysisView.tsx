import React, { useState } from 'react';
import {
  TrendingUp,
  Award,
  AlertTriangle,
  CheckCircle2,
  Users,
  Target,
  ArrowRight,
  ShieldCheck,
  Star,
  Sparkles,
  Compass,
} from 'lucide-react';
import { competenciesApi } from '../../lib/api.ts';
import { CompetencyGap, MatchedTrainer } from '../../types.ts';
import { TrainerRatingBadge } from '../ratings/TrainerRatingBadge.tsx';

interface CompetencyGapAnalysisViewProps {
  gaps: CompetencyGap[];
  matchedTrainers: MatchedTrainer[];
  onRefreshGaps: () => void;
  onNavigateToCourses: () => void;
  onNavigateToLearningPath?: () => void;
}

const LEVEL_ORDER: Record<string, number> = {
  NONE: 0,
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

export const CompetencyGapAnalysisView: React.FC<CompetencyGapAnalysisViewProps> = ({
  gaps,
  matchedTrainers,
  onRefreshGaps,
  onNavigateToCourses,
  onNavigateToLearningPath,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleTargetLevelChange = async (competencyId: string, newTarget: string) => {
    setUpdatingId(competencyId);
    try {
      await competenciesApi.setTargetLevel(competencyId, newTarget);
      onRefreshGaps();
    } catch (err: any) {
      alert(err.message || 'Failed to update target competency level.');
    } finally {
      setUpdatingId(null);
    }
  };

  const categories = Array.from(new Set(gaps.map((g) => g.category || 'General')));

  const filteredGaps = gaps.filter(
    (g) => selectedCategory === 'ALL' || (g.category || 'General') === selectedCategory
  );

  const criticalGaps = gaps.filter((g) => g.priority === 'CRITICAL' || g.gapScore >= 2);
  const totalCompetencies = gaps.length;

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
            <Target className="w-3.5 h-3.5" />
            <span>Target Diagnostic & Gap Analytics</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-2">
            Institutional Competency Gap Matrix
          </h2>
          <p className="text-xs text-white/60 mt-1 max-w-2xl leading-relaxed">
            Evaluates your diagnostic pre-assessment standing against role benchmark expectations.
            Adjust target proficiencies to automatically recalculate prioritized learning pathways.
          </p>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="text-right">
            <div className="text-[10px] text-white/40 uppercase font-mono">Critical Gaps</div>
            <div className="text-2xl font-bold text-rose-400 font-mono">
              {criticalGaps.length} / {totalCompetencies}
            </div>
          </div>

          {onNavigateToLearningPath && (
            <button
              type="button"
              onClick={onNavigateToLearningPath}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Generate AI Learning Path</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('ALL')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            selectedCategory === 'ALL'
              ? 'bg-white text-slate-950 font-bold shadow-md'
              : 'text-white/60 hover:text-white hover:bg-white/5'
          }`}
        >
          All Domains ({gaps.length})
        </button>
        {categories.map((cat) => {
          const count = gaps.filter((g) => (g.category || 'General') === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-white text-slate-950 font-bold shadow-md'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Gap Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredGaps.map((gap) => {
          const curVal = LEVEL_ORDER[gap.currentLevel] ?? 0;
          const tarVal = LEVEL_ORDER[gap.targetLevel] ?? 2;
          const gapVal = Math.max(0, tarVal - curVal);

          return (
            <div
              key={gap.competencyId}
              className="p-5 sm:p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/70 font-bold">
                    {gap.code || 'COMP'} • {gap.category || 'General'}
                  </span>

                  <span
                    className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold border ${
                      gapVal >= 2
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                        : gapVal === 1
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    {gapVal >= 2 ? 'CRITICAL GAP' : gapVal === 1 ? 'MODERATE GAP' : 'ON TRACK'}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-white mb-1">
                  {gap.competencyName}
                </h3>

                {gap.description && (
                  <p className="text-[11px] text-white/50 line-clamp-2 leading-relaxed mb-3">
                    {gap.description}
                  </p>
                )}

                {/* Progress Visualizer: Current vs Target */}
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-white/60">Current Standing:</span>
                    <span className="font-mono font-bold text-white">{gap.currentLevel}</span>
                  </div>

                  {/* Level Bars (1 to 4) */}
                  <div className="grid grid-cols-4 gap-1.5 h-2">
                    {[1, 2, 3, 4].map((lvl) => {
                      const isAcquired = curVal >= lvl;
                      const isTarget = tarVal >= lvl;

                      return (
                        <div
                          key={lvl}
                          className={`rounded-full h-full transition-all ${
                            isAcquired
                              ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50'
                              : isTarget
                              ? 'bg-amber-400/60 border border-amber-400/80'
                              : 'bg-white/10'
                          }`}
                          title={`Level ${lvl}: ${['Beginner', 'Intermediate', 'Advanced', 'Expert'][lvl - 1]}`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-center text-[11px] pt-1">
                    <span className="text-white/60">Target Benchmark:</span>
                    <select
                      value={gap.targetLevel}
                      disabled={updatingId === gap.competencyId}
                      onChange={(e) =>
                        handleTargetLevelChange(gap.competencyId, e.target.value)
                      }
                      className="px-2 py-0.5 rounded-lg bg-blue-600/30 border border-blue-400/50 text-blue-200 font-mono font-bold text-[11px] focus:outline-none cursor-pointer"
                    >
                      <option value="BEGINNER" className="bg-[#12141c]">BEGINNER (L1)</option>
                      <option value="INTERMEDIATE" className="bg-[#12141c]">INTERMEDIATE (L2)</option>
                      <option value="ADVANCED" className="bg-[#12141c]">ADVANCED (L3)</option>
                      <option value="EXPERT" className="bg-[#12141c]">EXPERT (L4)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Recommended Action */}
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-white/50">
                  Deficit: <strong className="text-white font-mono">{gapVal} level(s)</strong>
                </span>
                <button
                  type="button"
                  onClick={onNavigateToCourses}
                  className="text-xs text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 transition-colors"
                >
                  <span>Resolve in Courses</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Matched Instructors Ribbon with Ratings */}
      {matchedTrainers.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" />
            <h3 className="text-base font-bold text-white">
              Instructors Matched to Your Critical Gaps
            </h3>
          </div>
          <p className="text-xs text-white/60">
            These verified trainers specialize in the competencies where your diagnostic assessment showed
            the highest gap scores.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {matchedTrainers.map((mt) => {
              const trainerName = mt.fullName || (mt as any).trainer?.fullName || (mt as any).full_name || 'Trainer';
              const trainerId = mt.trainerId || (mt as any).id || (mt as any).trainer?.id;
              return (
                <div
                  key={trainerId}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center shrink-0">
                        {trainerName[0] || 'T'}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{trainerName}</div>
                        <div className="text-[10px] text-white/50 truncate">
                          {mt.yearsExperience || (mt as any).experienceYears || 8}+ yrs exp
                        </div>
                      </div>
                    </div>

                    <div className="my-2">
                      <TrainerRatingBadge trainerId={trainerId} trainerName={trainerName} size="sm" />
                    </div>

                    <div className="text-[10px] text-blue-300 font-mono">
                      Addresses: {mt.competencyName || (mt as any).matchReason || 'Technical Competency'}
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-white/10 flex justify-end">
                    <button
                      type="button"
                      onClick={onNavigateToCourses}
                      className="text-[11px] font-bold text-white hover:text-blue-300 flex items-center gap-1 transition-colors"
                    >
                      <span>View Trainer Curricula</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

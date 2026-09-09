import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Compass,
  Clock,
  Target,
  CheckCircle2,
  Sliders,
  Layers,
  ArrowRight,
  BookOpen,
  Cpu,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { CompetencyGap, AiLearningPathPlan } from '../../types.ts';
import { competenciesApi } from '../../lib/api.ts';

interface LearningPathGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  gaps: CompetencyGap[];
  onPathGenerated: (plan: AiLearningPathPlan) => void;
}

const POPULAR_TARGET_ROLES = [
  'Cloud & Full-Stack Enterprise Architect',
  'DevSecOps & Platform Engineer',
  'AI Systems & Applied Machine Learning Engineer',
  'Distributed Backend & Data Systems Specialist',
  'Site Reliability & Infrastructure Lead',
  'Security & Compliance Specialist',
];

export const LearningPathGeneratorModal: React.FC<LearningPathGeneratorModalProps> = ({
  isOpen,
  onClose,
  gaps,
  onPathGenerated,
}) => {
  const [targetRole, setTargetRole] = useState(POPULAR_TARGET_ROLES[0]);
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [isCustomRole, setIsCustomRole] = useState(false);
  const [weeklyHours, setWeeklyHours] = useState<number>(10);
  const [pace, setPace] = useState<'FAST_TRACK' | 'BALANCED' | 'IN_DEPTH'>('BALANCED');
  const [customGoalPrompt, setCustomGoalPrompt] = useState('');

  // Selected competency gap IDs (defaults to all with gapScore > 0)
  const [selectedGapIds, setSelectedGapIds] = useState<string[]>(() =>
    gaps.filter((g) => (g.gapScore || 0) > 0).map((g) => g.competencyId || g.id)
  );

  const [generating, setGenerating] = useState(false);
  const [generationStage, setGenerationStage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleGapSelection = (compId: string) => {
    setSelectedGapIds((prev) =>
      prev.includes(compId) ? prev.filter((id) => id !== compId) : [...prev, compId]
    );
  };

  const handleSelectAllGaps = () => {
    setSelectedGapIds(gaps.map((g) => g.competencyId || g.id));
  };

  const handleClearGaps = () => {
    setSelectedGapIds([]);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setErrorMessage(null);

    const effectiveRole = isCustomRole && customRoleInput.trim() ? customRoleInput.trim() : targetRole;

    try {
      setGenerationStage('Analyzing diagnosed competency gaps and prerequisite trees...');
      await new Promise((r) => setTimeout(r, 600));

      setGenerationStage('Synthesizing Foundation, Core, and Mastery phases with Gemini AI...');
      
      const res = await competenciesApi.generateLearningPath({
        targetRole: effectiveRole,
        weeklyHours,
        pace,
        focusCompetencyIds: selectedGapIds,
        customGoalPrompt: customGoalPrompt.trim() || undefined,
      });

      setGenerationStage('Aligning platform course catalog and capstone verification projects...');
      await new Promise((r) => setTimeout(r, 400));

      if (res.plan) {
        onPathGenerated(res.plan);
        onClose();
      } else {
        throw new Error('No learning plan was returned from the server.');
      }
    } catch (err: any) {
      console.error('Learning path generation failed:', err);
      setErrorMessage(err.message || 'Failed to generate learning path sequence. Please try again.');
    } finally {
      setGenerating(false);
      setGenerationStage('');
    }
  };

  return (
    <div
      id="learning-path-generator-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md overflow-y-auto animate-in fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-3xl my-8 bg-slate-900 border border-white/15 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-white/10 bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/30 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Gemini AI Model
                </span>
                <span className="text-[11px] text-white/50 font-mono">Pedagogical Sequencer</span>
              </div>
              <h2 className="text-lg font-bold text-white mt-1">Generate Personalized Learning Path</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={generating}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs text-white/80">
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div>
                <strong className="font-bold">Generation Issue: </strong>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          {/* Section 1: Target Role */}
          <div>
            <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
              1. Target Career Role or Specialization
            </label>
            <p className="text-white/60 text-[11px] mb-3">
              Gemini AI will align required competency standards and sequence prerequisite milestones tailored to this target profile.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
              {POPULAR_TARGET_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    setTargetRole(role);
                    setIsCustomRole(false);
                  }}
                  className={`p-3 rounded-2xl border text-left text-xs transition-all flex items-center justify-between ${
                    !isCustomRole && targetRole === role
                      ? 'bg-blue-600/20 border-blue-400 text-white font-bold shadow-md shadow-blue-500/10'
                      : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="truncate pr-2">{role}</span>
                  {!isCustomRole && targetRole === role && (
                    <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsCustomRole(!isCustomRole)}
                className={`text-[11px] font-semibold underline underline-offset-2 transition-colors ${
                  isCustomRole ? 'text-blue-400' : 'text-white/50 hover:text-white'
                }`}
              >
                {isCustomRole ? 'Choose from standard enterprise roles' : 'Or specify a custom role title'}
              </button>
            </div>

            {isCustomRole && (
              <div className="mt-2.5">
                <input
                  type="text"
                  value={customRoleInput}
                  onChange={(e) => setCustomRoleInput(e.target.value)}
                  placeholder="e.g. Lead Kubernetes Platform Security Architect"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/20 text-white placeholder:text-white/30 text-xs focus:outline-none focus:border-blue-400"
                />
              </div>
            )}
          </div>

          {/* Section 2: Diagnosed Competency Gaps */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-white uppercase tracking-wider">
                2. Diagnosed Competency Gaps to Close ({selectedGapIds.length}/{gaps.length} selected)
              </label>
              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={handleSelectAllGaps}
                  className="text-blue-400 hover:text-blue-300 font-semibold"
                >
                  Select All
                </button>
                <span className="text-white/30">•</span>
                <button
                  type="button"
                  onClick={handleClearGaps}
                  className="text-white/50 hover:text-white font-semibold"
                >
                  Clear
                </button>
              </div>
            </div>
            <p className="text-white/60 text-[11px] mb-3">
              The AI curriculum generator prioritizes CRITICAL and high-gap competencies first as fundamental prerequisites.
            </p>

            {gaps.length === 0 ? (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center text-white/50">
                No active competency gaps diagnosed. The AI will generate a foundational advancement sequence.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {gaps.map((gap) => {
                  const compId = gap.competencyId || gap.id;
                  const isSelected = selectedGapIds.includes(compId);
                  const isCritical = gap.priority === 'CRITICAL' || (gap.gapScore || 0) >= 3;

                  return (
                    <div
                      key={compId}
                      onClick={() => toggleGapSelection(compId)}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-start gap-2.5 select-none ${
                        isSelected
                          ? 'bg-white/10 border-blue-400/50 text-white'
                          : 'bg-white/5 border-white/5 text-white/50 hover:border-white/15'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="mt-0.5 rounded text-blue-500 focus:ring-0 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs truncate text-white">{gap.name}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                              isCritical
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            }`}
                          >
                            Gap: {gap.gapScore || 2}
                          </span>
                        </div>
                        <div className="text-[10px] text-white/50 font-mono mt-0.5 flex items-center gap-1.5">
                          <span>{gap.currentLevel || 'BEGINNER'}</span>
                          <span>→</span>
                          <span className="text-blue-300">{gap.targetLevel || 'ADVANCED'}</span>
                          <span>•</span>
                          <span>{gap.category}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 3: Pacing & Study Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                3. Weekly Study Commitment
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[5, 10, 15, 20].map((hours) => (
                  <button
                    key={hours}
                    type="button"
                    onClick={() => setWeeklyHours(hours)}
                    className={`py-2.5 rounded-xl border text-center transition-all ${
                      weeklyHours === hours
                        ? 'bg-blue-600 border-blue-400 text-white font-bold shadow-md shadow-blue-600/30'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="text-sm font-bold font-mono">{hours}</span>
                    <span className="block text-[9px] text-white/60">hrs/wk</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                4. Learning Depth & Pacing
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'FAST_TRACK', label: 'Fast-Track', desc: 'Accelerated' },
                  { id: 'BALANCED', label: 'Balanced', desc: 'Standard' },
                  { id: 'IN_DEPTH', label: 'In-Depth', desc: 'Hands-on Capstones' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPace(item.id as any)}
                    className={`p-2 rounded-xl border text-center transition-all flex flex-col justify-center ${
                      pace === item.id
                        ? 'bg-indigo-600 border-indigo-400 text-white font-bold shadow-md shadow-indigo-600/30'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="text-[11px] font-bold">{item.label}</span>
                    <span className="text-[9px] text-white/50 leading-tight mt-0.5">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 4: Optional Context / Notes for Gemini AI */}
          <div>
            <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>5. Custom Learning Objectives (Optional)</span>
              <span className="text-[10px] text-white/40 font-normal">Passed directly to Gemini</span>
            </label>
            <textarea
              rows={2}
              value={customGoalPrompt}
              onChange={(e) => setCustomGoalPrompt(e.target.value)}
              placeholder="e.g. Prepare for upcoming cloud migration audit; emphasize container security and CI/CD pipelines."
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-white/30 text-xs focus:outline-none focus:border-blue-400 leading-relaxed"
            />
          </div>
        </div>

        {/* Footer / Submit */}
        <div className="p-6 border-t border-white/10 bg-white/[0.02] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-white/50 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-400 shrink-0" />
            <span>AI organizes Foundation ➔ Core ➔ Mastery sequences automatically.</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={generating}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-semibold border border-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating || (selectedGapIds.length === 0 && gaps.length > 0)}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Sequencing with Gemini AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Generate Sequenced Curriculum</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Dynamic Loading Overlay */}
        {generating && (
          <div className="absolute inset-0 z-20 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center animate-in fade-in">
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-600 flex items-center justify-center shadow-xl shadow-blue-500/30 animate-pulse">
                <Sparkles className="w-8 h-8 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
              </div>
            </div>
            <h3 className="text-base font-bold text-white">Gemini AI is Sequencing Your Curriculum</h3>
            <p className="text-xs text-blue-300 mt-2 font-mono max-w-md animate-pulse">
              {generationStage || 'Analyzing your diagnosed competency gaps...'}
            </p>
            <div className="w-64 h-1.5 bg-white/10 rounded-full mt-5 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-[shimmer_1.5s_infinite] w-full" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

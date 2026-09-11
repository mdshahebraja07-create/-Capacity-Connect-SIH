import React, { useState, useEffect } from 'react';
import {
  Users,
  Activity,
  Award,
  TrendingDown,
  TrendingUp,
  AlertOctagon,
  CheckCircle2,
  FileQuestion,
  MessageSquare,
  Sparkles,
  RefreshCw,
  Plus,
  BookOpen,
  Send,
  Star,
} from 'lucide-react';
import { AdvancedTrainerDashboardData, Course } from '../../types.ts';
import { analyticsApi } from '../../lib/api.ts';
import { AiQuestionGeneratorModal } from './AiQuestionGeneratorModal.tsx';

interface AdvancedTrainerDashboardProps {
  courses: Course[];
  onOpenChatWithTrainee?: (traineeId: string, traineeName: string) => void;
}

export const AdvancedTrainerDashboard: React.FC<AdvancedTrainerDashboardProps> = ({
  courses,
  onOpenChatWithTrainee,
}) => {
  const [data, setData] = useState<AdvancedTrainerDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAiQuestionModalOpen, setIsAiQuestionModalOpen] = useState(false);

  const fetchTrainerData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await analyticsApi.getTrainerStats();
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch advanced trainer analytics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainerData();
  }, []);

  return (
    <div id="advanced-trainer-dashboard" className="space-y-6">
      {/* Top Banner & Action Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-slate-50 dark:to-slate-900 border border-amber-500/20">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Trainer Command Center
          </span>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">
            Cohort Performance & Diagnostic Intelligence
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Real-time analytics across total trainees, submission pass rates, AI-detected weak topics, and pedagogical intervention flags.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={fetchTrainerData}
            disabled={isLoading}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition"
            title="Refresh analytics"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            id="btn-open-ai-question-gen"
            onClick={() => setIsAiQuestionModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition"
          >
            <Sparkles className="w-4 h-4" />
            AI Question Generator
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs">
          {error}
        </div>
      )}

      {isLoading && !data ? (
        <div className="text-center py-16 text-slate-400 text-xs">
          Aggregating cohort performance metrics and sentiment streams...
        </div>
      ) : data ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* 1-4. PRIMARY TOP METRIC CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Metric 1: Total Trainees */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">Total Trainees</span>
                <Users className="w-4 h-4 text-blue-500" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                  {data.totalTrainees}
                </span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Registered
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Across all mentored courses</p>
            </div>

            {/* Metric 2: Active Trainees */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">Active Trainees</span>
                <Activity className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                  {data.activeTrainees}
                </span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Active (30d)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {Math.round((data.activeTrainees / Math.max(data.totalTrainees, 1)) * 100)}% retention engagement
              </p>
            </div>

            {/* Metric 3: Course Completion */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">Course Completion</span>
                <CheckCircle2 className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                  {data.courseCompletionRate}%
                </span>
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Graduate Rate
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Modules fully completed</p>
            </div>

            {/* Metric 4: Average Assignment Score */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">Avg Assessment Score</span>
                <Award className="w-4 h-4 text-amber-500" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                  {data.averageAssignmentScore}%
                </span>
                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  Passing Std
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Weighted attempt average</p>
            </div>
          </div>

          {/* SECONDARY ROW: Metrics 7 & 8 (Assignment & Questionnaire Participation) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Assignment Completion Rate
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 mt-0.5">
                  {data.assignmentCompletionRate}% Completed
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Submitted mandatory tests & exercises
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg">
                📋
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Questionnaire / Quiz Participation
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 mt-0.5">
                  {data.questionnaireParticipationRate}% Turnout
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Diagnostic polls and mid-term assessments
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-lg">
                💡
              </div>
            </div>
          </div>

          {/* TWO-COLUMN DIAGNOSTIC SECTION: Weakest Topics & At-Risk Trainees */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Metric 5: Weakest Topics */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-rose-500" />
                    Weakest Topics & Concept Gaps
                  </h3>
                  <p className="text-xs text-slate-500">
                    Syllabus sections with below-average cohort performance
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300">
                  Needs Attention
                </span>
              </div>

              {data.weakestTopics.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  All cohort topics are currently above passing threshold.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.weakestTopics.map((top, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {top.topic}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-rose-600 dark:text-rose-400 font-bold font-mono">
                            Avg: {top.averageScore}%
                          </span>
                          <span className="text-slate-400 text-[10px]">
                            ({top.attemptCount} attempts)
                          </span>
                        </div>
                      </div>

                      <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mb-2">
                        <div
                          className="h-full bg-rose-500 rounded-full"
                          style={{ width: `${top.averageScore}%` }}
                        />
                      </div>

                      {top.suggestedRemediation && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 italic flex items-center gap-1">
                          <span>💡 Recommendation:</span>
                          <span>{top.suggestedRemediation}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Metric 6: At-Risk Trainees */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <AlertOctagon className="w-4 h-4 text-amber-500" />
                    At-Risk Trainees ({data.atRiskTrainees.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Trainees flagged for low assessment scores or low participation
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  Intervention Active
                </span>
              </div>

              {data.atRiskTrainees.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  🎉 Great news! Zero trainees currently flagged as at-risk.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.atRiskTrainees.map((trainee) => (
                    <div
                      key={trainee.traineeId}
                      className="p-3.5 rounded-xl border border-amber-200/50 dark:border-amber-900/30 bg-amber-50/20 dark:bg-amber-950/10 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {trainee.name}
                          </span>
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300">
                            Score: {trainee.averageScore}%
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {trainee.courseTitle} • {trainee.reason}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Last active: {new Date(trainee.lastActive).toLocaleDateString()}
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          onOpenChatWithTrainee?.(trainee.traineeId, trainee.name)
                        }
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm transition flex-shrink-0"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Direct Message
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Metric 9: Feedback Analysis */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  Cohort Feedback & Trainee Sentiment Analysis
                </h3>
                <p className="text-xs text-slate-500">
                  Computed from post-module trainee surveys and ratings
                </p>
              </div>

              <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Average Rating</p>
                  <p className="text-lg font-black text-amber-600 dark:text-amber-400">
                    {data.feedbackAnalysis.averageRating} / 5.0
                  </p>
                </div>
                <div className="text-right border-l pl-4 border-slate-200 dark:border-slate-750">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Sentiment</p>
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                    {data.feedbackAnalysis.sentiment} ({data.feedbackAnalysis.sentimentScore}%)
                  </p>
                </div>
              </div>
            </div>

            {/* Ratings distribution */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Total Reviews</p>
                <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {data.feedbackAnalysis.totalReviews}
                </p>
              </div>
              <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/30 text-center">
                <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase">Positive Reviews</p>
                <p className="text-base font-bold text-emerald-800 dark:text-emerald-200">
                  {data.feedbackAnalysis.positiveCount}
                </p>
              </div>
              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/30 text-center">
                <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase">Neutral Reviews</p>
                <p className="text-base font-bold text-amber-800 dark:text-amber-200">
                  {data.feedbackAnalysis.neutralCount}
                </p>
              </div>
              <div className="p-3 bg-rose-50/50 dark:bg-rose-950/20 rounded-xl border border-rose-100 dark:border-rose-900/30 text-center">
                <p className="text-[10px] font-bold text-rose-700 dark:text-rose-400 uppercase">Critical Reviews</p>
                <p className="text-base font-bold text-rose-800 dark:text-rose-200">
                  {data.feedbackAnalysis.negativeCount}
                </p>
              </div>
            </div>

            {/* Recent Trainee Comments */}
            {data.feedbackAnalysis.recentFeedback && data.feedbackAnalysis.recentFeedback.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                  Recent Trainee Submissions:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.feedbackAnalysis.recentFeedback.map((fb, fIdx) => (
                    <div
                      key={fIdx}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 text-xs"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {fb.traineeName || 'Anonymous Trainee'}
                        </span>
                        <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-0.5 text-[11px]">
                          ★ {fb.rating}.0
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 italic">"{fb.comment}"</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* AI Question Generator & Smart Review Modal */}
      <AiQuestionGeneratorModal
        isOpen={isAiQuestionModalOpen}
        onClose={() => setIsAiQuestionModalOpen(false)}
        courses={courses}
        onSuccess={() => {
          fetchTrainerData();
        }}
      />
    </div>
  );
};

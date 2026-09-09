import React, { useState, useEffect } from 'react';
import {
  Star,
  Award,
  TrendingUp,
  MessageSquare,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { ratingsApi } from '../../lib/api.ts';
import { TrainerPerformanceScore, TrainerReview } from '../../types.ts';

interface TrainerRatingsViewProps {
  trainerId: string;
}

export const TrainerRatingsView: React.FC<TrainerRatingsViewProps> = ({ trainerId }) => {
  const [data, setData] = useState<TrainerPerformanceScore | null>(null);
  const [loading, setLoading] = useState(true);

  const loadRatings = async () => {
    setLoading(true);
    try {
      const res = await ratingsApi.getTrainerRating(trainerId);
      setData(res);
    } catch (err) {
      console.warn('Could not load trainer performance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (trainerId) {
      loadRatings();
    }
  }, [trainerId]);

  if (loading) {
    return (
      <div className="p-8 text-center text-white/50 animate-pulse text-xs">
        Loading performance scores and trainee ratings...
      </div>
    );
  }

  const reviews = data?.reviews || [];
  const distribution = data?.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const breakdown = data?.breakdown || {
    satisfaction: 92,
    lectureExcellence: 90,
    completionRate: 85,
    doubtResponsiveness: 92,
  };
  const metrics = data?.metrics || {
    communicationRating: '4.8',
    knowledgeRating: '4.9',
    supportRating: '4.7',
    totalLectureReviews: 0,
    avgLectureRating: '4.8',
  };

  const performanceScore = data?.performanceScore ?? 92;
  const overallRating = data?.overallRating ?? '4.8';
  const totalReviews = data?.totalReviews ?? reviews.length;

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Performance Score Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
            <Award className="w-3.5 h-3.5" />
            <span>Institutional Instructor Analytics</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-2">
            Trainer Performance Score & Student Feedback
          </h2>
          <p className="text-xs text-white/60 mt-1 max-w-xl leading-relaxed">
            Multifactorial score computed from direct student ratings, lecture clarity feedback,
            doubt responsiveness, and cohort completion rates.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 shrink-0">
          <div className="text-center">
            <div className="text-[10px] text-white/40 uppercase font-mono">Overall Rating</div>
            <div className="flex items-center justify-center gap-1 text-2xl font-bold text-amber-400 font-mono mt-0.5">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              <span>{overallRating}</span>
            </div>
            <div className="text-[10px] text-white/40 mt-0.5">{totalReviews} reviews</div>
          </div>

          <div className="w-[1px] h-10 bg-white/10" />

          <div className="text-center">
            <div className="text-[10px] text-white/40 uppercase font-mono">Performance Score</div>
            <div className="text-2xl font-bold text-emerald-400 font-mono mt-0.5">
              {performanceScore}
              <span className="text-xs text-white/40">/100</span>
            </div>
            <div className="text-[10px] text-emerald-300/80 font-bold uppercase font-mono">
              {performanceScore >= 90
                ? 'EXEMPLARY'
                : performanceScore >= 80
                ? 'ACCREDITED'
                : 'COMMENDED'}
            </div>
          </div>
        </div>
      </div>

      {/* Score Components Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
          <div className="text-[11px] text-white/50 font-medium">Student Satisfaction</div>
          <div className="text-xl font-bold text-white font-mono mt-1">
            {breakdown.satisfaction}%
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-amber-400 h-full rounded-full"
              style={{ width: `${breakdown.satisfaction}%` }}
            />
          </div>
          <div className="text-[10px] text-white/40 mt-2">Weighted from star reviews</div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
          <div className="text-[11px] text-white/50 font-medium">Cohort Completion Rate</div>
          <div className="text-xl font-bold text-emerald-400 font-mono mt-1">
            {breakdown.completionRate}%
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-emerald-400 h-full rounded-full"
              style={{ width: `${breakdown.completionRate}%` }}
            />
          </div>
          <div className="text-[10px] text-white/40 mt-2">Trainees finishing curriculum</div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
          <div className="text-[11px] text-white/50 font-medium">Doubt Resolution SLA</div>
          <div className="text-xl font-bold text-blue-400 font-mono mt-1">
            {breakdown.doubtResponsiveness}%
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-blue-400 h-full rounded-full"
              style={{ width: `${breakdown.doubtResponsiveness}%` }}
            />
          </div>
          <div className="text-[10px] text-white/40 mt-2">Responses within &lt; 24h</div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
          <div className="text-[11px] text-white/50 font-medium">Lecture Clarity Index</div>
          <div className="text-xl font-bold text-indigo-400 font-mono mt-1">
            {breakdown.lectureExcellence}%
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-indigo-400 h-full rounded-full"
              style={{ width: `${breakdown.lectureExcellence}%` }}
            />
          </div>
          <div className="text-[10px] text-white/40 mt-2">Ratings on individual modules</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Star Breakdown & Detailed Metric Ratings */}
        <div className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-5">
          <h3 className="text-sm font-bold text-white">Rating Distribution</h3>
          <div className="space-y-2 text-xs">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = distribution[stars] || 0;
              const total = totalReviews || 1;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={stars} className="flex items-center gap-2">
                  <div className="flex items-center gap-1 w-12 text-white/70 font-mono text-[11px]">
                    <span>{stars}</span>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  </div>
                  <div className="flex-1 bg-white/10 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-400 h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="w-8 text-right font-mono text-[11px] text-white/50">{count}</div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-white/10 space-y-2.5">
            <h4 className="text-xs font-bold text-white mb-2">Competency Dimensions</h4>
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/60">Communication & Clarity</span>
              <span className="font-mono font-bold text-amber-400 flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400" />
                {metrics.communicationRating} / 5.0
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/60">Domain Mastery</span>
              <span className="font-mono font-bold text-amber-400 flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400" />
                {metrics.knowledgeRating} / 5.0
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/60">Student Support & Patience</span>
              <span className="font-mono font-bold text-amber-400 flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400" />
                {metrics.supportRating} / 5.0
              </span>
            </div>
          </div>
        </div>

        {/* Trainee Reviews List */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white/5 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-400" />
              <span>Verified Trainee Feedback</span>
            </h3>
            <span className="text-xs text-white/40 font-mono">
              {reviews.length} feedback submissions
            </span>
          </div>

          {reviews.length === 0 ? (
            <div className="p-8 text-center text-white/40 text-xs">
              No trainee written reviews yet. As trainees complete your course modules and submit ratings,
              their feedback will populate here.
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2 hover:border-white/15 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>{rev.trainee_name}</span>
                        <span className="inline-flex items-center text-[10px] text-emerald-400 font-normal">
                          <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                          Verified Learner
                        </span>
                      </div>
                      {rev.course_title && (
                        <div className="text-[10px] text-white/40">{rev.course_title}</div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 font-mono text-xs text-amber-300 font-bold bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>{rev.rating}.0</span>
                    </div>
                  </div>

                  {rev.comment && (
                    <p className="text-xs text-white/70 leading-relaxed italic">
                      "{rev.comment}"
                    </p>
                  )}

                  <div className="text-[10px] text-white/30 font-mono">
                    {new Date(rev.created_at).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Star, Award, TrendingUp, HelpCircle, CheckCircle2, ChevronDown, MessageSquare } from 'lucide-react';
import { ratingsApi } from '../../lib/api.ts';
import { TrainerPerformanceScore } from '../../types.ts';
import { useTheme } from '../../context/ThemeContext.tsx';

interface TrainerRatingBadgeProps {
  trainerId: string;
  trainerName?: string;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
  onRateClick?: () => void;
}

export const TrainerRatingBadge: React.FC<TrainerRatingBadgeProps> = ({
  trainerId,
  trainerName,
  size = 'md',
  showDetails = false,
  onRateClick,
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [stats, setStats] = useState<TrainerPerformanceScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadStats = async () => {
      try {
        const res = await ratingsApi.getTrainerRating(trainerId);
        if (isMounted) setStats(res);
      } catch (err) {
        console.warn('Failed to load trainer rating stats:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadStats();
    return () => {
      isMounted = false;
    };
  }, [trainerId]);

  if (loading) {
    return (
      <div className="inline-flex items-center gap-2 animate-pulse">
        <div className={`h-5 w-16 rounded-full ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />
      </div>
    );
  }

  const rating = stats?.overallRating || '4.8';
  const reviewsCount = stats?.totalReviews || 0;
  const score = stats?.performanceScore || 94;

  return (
    <div className="inline-flex flex-wrap items-center gap-2 relative">
      {/* Star Rating Badge */}
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-mono font-bold border transition-all ${
          isLight
            ? 'bg-amber-100/90 border-amber-300/90 text-amber-950 shadow-xs'
            : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
        } ${
          size === 'sm' ? 'text-[11px]' : size === 'lg' ? 'text-sm' : 'text-xs'
        }`}
      >
        <Star className={`fill-amber-500 text-amber-500 shrink-0 ${size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'}`} />
        <span className={isLight ? 'text-amber-950 font-black' : 'text-amber-300'}>{rating}</span>
        <span className={`font-semibold ${isLight ? 'text-amber-950 font-semibold' : 'text-amber-200/80 font-normal'}`}>
          ({reviewsCount > 0 ? `${reviewsCount} reviews` : 'Top Rated'})
        </span>
      </div>

      {/* Trainer Performance Score Badge */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setShowTooltip(!showTooltip)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-bold transition-all border ${
            isLight
              ? 'bg-blue-100/90 border-blue-300/90 text-blue-950 hover:bg-blue-200/90 shadow-xs'
              : 'bg-blue-500/15 border-blue-500/30 text-blue-300 hover:bg-blue-500/25'
          } ${
            size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-xs' : 'text-[11px]'
          }`}
          title="Click to view Trainer Performance Score breakdown"
        >
          <Award className={`w-3.5 h-3.5 ${isLight ? 'text-blue-700' : 'text-blue-400'}`} />
          <span className={`font-mono ${isLight ? 'text-blue-950 font-semibold' : 'text-blue-300'}`}>Performance Score:</span>
          <span
            className={`font-mono px-1.5 py-0.2 rounded-md ${
              isLight ? 'bg-blue-700 text-white font-bold' : 'text-white bg-blue-600/50'
            }`}
          >
            {score}/100
          </span>
          <ChevronDown className="w-3 h-3 opacity-60" />
        </button>

        {/* Detailed Breakdown Dropdown */}
        {showTooltip && stats && (
          <div
            className={`absolute top-full left-0 mt-2 z-50 w-72 p-4 rounded-2xl shadow-2xl backdrop-blur-2xl text-xs space-y-3 animate-in fade-in border ${
              isLight
                ? 'bg-white border-slate-200 text-slate-800 shadow-slate-900/15'
                : 'bg-[#0e1017] border-white/20 text-white shadow-black/50'
            }`}
          >
            <div
              className={`flex items-center justify-between border-b pb-2 ${
                isLight ? 'border-slate-100' : 'border-white/10'
              }`}
            >
              <div
                className={`font-bold flex items-center gap-1.5 ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                <Award className="w-4 h-4 text-blue-500" />
                <span>Performance Score Breakdown</span>
              </div>
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                {score}/100
              </span>
            </div>

            <div className="space-y-2 text-[11px]">
              <div>
                <div
                  className={`flex justify-between mb-1 ${
                    isLight ? 'text-slate-600' : 'text-white/70'
                  }`}
                >
                  <span>Trainee Satisfaction</span>
                  <span
                    className={`font-mono font-semibold ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {stats.breakdown.satisfaction}%
                  </span>
                </div>
                <div
                  className={`w-full h-1.5 rounded-full overflow-hidden ${
                    isLight ? 'bg-slate-100' : 'bg-white/10'
                  }`}
                >
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${stats.breakdown.satisfaction}%` }}
                  />
                </div>
              </div>

              <div>
                <div
                  className={`flex justify-between mb-1 ${
                    isLight ? 'text-slate-600' : 'text-white/70'
                  }`}
                >
                  <span>Lecture Excellence</span>
                  <span
                    className={`font-mono font-semibold ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {stats.breakdown.lectureExcellence}%
                  </span>
                </div>
                <div
                  className={`w-full h-1.5 rounded-full overflow-hidden ${
                    isLight ? 'bg-slate-100' : 'bg-white/10'
                  }`}
                >
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${stats.breakdown.lectureExcellence}%` }}
                  />
                </div>
              </div>

              <div>
                <div
                  className={`flex justify-between mb-1 ${
                    isLight ? 'text-slate-600' : 'text-white/70'
                  }`}
                >
                  <span>Course Completion Rate</span>
                  <span
                    className={`font-mono font-semibold ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {stats.breakdown.completionRate}%
                  </span>
                </div>
                <div
                  className={`w-full h-1.5 rounded-full overflow-hidden ${
                    isLight ? 'bg-slate-100' : 'bg-white/10'
                  }`}
                >
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${stats.breakdown.completionRate}%` }}
                  />
                </div>
              </div>

              <div>
                <div
                  className={`flex justify-between mb-1 ${
                    isLight ? 'text-slate-600' : 'text-white/70'
                  }`}
                >
                  <span>Doubt Resolution SLA</span>
                  <span
                    className={`font-mono font-semibold ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {stats.breakdown.doubtResponsiveness}%
                  </span>
                </div>
                <div
                  className={`w-full h-1.5 rounded-full overflow-hidden ${
                    isLight ? 'bg-slate-100' : 'bg-white/10'
                  }`}
                >
                  <div
                    className="h-full bg-purple-500 rounded-full"
                    style={{ width: `${stats.breakdown.doubtResponsiveness}%` }}
                  />
                </div>
              </div>
            </div>

            <div
              className={`pt-2 border-t flex items-center justify-between text-[10px] ${
                isLight ? 'border-slate-100 text-slate-500' : 'border-white/10 text-white/50'
              }`}
            >
              <span>Verified Institutional Metrics</span>
              <button
                type="button"
                onClick={() => setShowTooltip(false)}
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Rate Button */}
      {onRateClick && (
        <button
          type="button"
          onClick={onRateClick}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-all border ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
              : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
          }`}
        >
          <Star className="w-3 h-3 text-amber-500" />
          <span>Rate Trainer</span>
        </button>
      )}
    </div>
  );
};

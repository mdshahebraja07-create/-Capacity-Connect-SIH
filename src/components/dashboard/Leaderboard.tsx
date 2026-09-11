import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Crown,
  Medal,
  Award,
  Flame,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  ShieldCheck,
  Layers,
  Flag,
  User,
  Building2,
  Search,
  Filter,
  ArrowRight,
  RefreshCw,
  Compass,
  CheckCircle2,
  Star,
  Zap,
  ChevronRight,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';
import { achievementsApi } from '../../lib/api.ts';
import { LeaderboardEntry, LeaderboardResponse, BadgeTier } from '../../types.ts';

interface LeaderboardProps {
  onNavigateToLearningPath?: () => void;
  onNavigateToProfile?: () => void;
  onNavigateToCourses?: () => void;
  compact?: boolean;
  onViewFullLeaderboard?: () => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  onNavigateToLearningPath,
  onNavigateToProfile,
  onNavigateToCourses,
  compact = false,
  onViewFullLeaderboard,
}) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [timeframe, setTimeframe] = useState<'all_time' | 'monthly' | 'weekly'>('all_time');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('ALL');
  const [selectedLearnerForModal, setSelectedLearnerForModal] = useState<LeaderboardEntry | null>(null);

  const fetchLeaderboard = async (selectedTimeframe: 'all_time' | 'monthly' | 'weekly') => {
    try {
      setLoading(true);
      setError(null);
      const res = await achievementsApi.getLeaderboard(selectedTimeframe);
      setData(res);
    } catch (err: any) {
      console.error('Failed to load achievement leaderboard:', err);
      setError(err.message || 'Unable to load achievement leaderboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard(timeframe);
  }, [timeframe]);

  const leaderboardList = data?.leaderboard || [];
  const currentUserEntry = data?.currentUserRank || leaderboardList.find((p) => p.isCurrentUser);

  // Departments list for filter
  const departments = Array.from(
    new Set(leaderboardList.map((p) => p.department).filter(Boolean) as string[])
  );

  // Filtered leaderboard
  const filteredList = leaderboardList.filter((entry) => {
    if (!entry) return false;
    const name = entry.fullName || '';
    const org = entry.organization || '';
    const dept = entry.department || '';
    const matchesSearch =
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      org.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dept.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDept = selectedDepartment === 'ALL' || entry.department === selectedDepartment;

    return matchesSearch && matchesDept;
  });

  const top3 = leaderboardList.slice(0, 3);

  // Tier color helpers
  const getTierBadgeStyle = (tier: BadgeTier) => {
    switch (tier) {
      case 'DIAMOND':
        return {
          bg: isLight ? 'bg-cyan-100 text-cyan-900 border-cyan-300' : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
          gradient: 'from-cyan-500 to-blue-500',
        };
      case 'PLATINUM':
        return {
          bg: isLight ? 'bg-indigo-100 text-indigo-900 border-indigo-300' : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
          gradient: 'from-indigo-400 to-purple-500',
        };
      case 'GOLD':
        return {
          bg: isLight ? 'bg-amber-100 text-amber-950 border-amber-300' : 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          gradient: 'from-amber-400 to-yellow-500',
        };
      case 'SILVER':
        return {
          bg: isLight ? 'bg-slate-200 text-slate-900 border-slate-300' : 'bg-slate-500/20 text-slate-300 border-slate-500/30',
          gradient: 'from-slate-300 to-zinc-400',
        };
      case 'BRONZE':
      default:
        return {
          bg: isLight ? 'bg-orange-100 text-orange-950 border-orange-300' : 'bg-orange-500/20 text-orange-300 border-orange-500/30',
          gradient: 'from-orange-400 to-amber-600',
        };
    }
  };

  // Podium Card Component
  const renderPodiumCard = (entry: LeaderboardEntry, place: number) => {
    const isFirst = place === 1;
    const isSecond = place === 2;
    const isThird = place === 3;

    const rankColor = isFirst
      ? 'from-amber-400 to-yellow-600 text-amber-400'
      : isSecond
      ? 'from-slate-300 to-slate-500 text-slate-300'
      : 'from-amber-700 to-orange-800 text-amber-600';

    const pedestalHeight = isFirst ? 'order-1 sm:order-2 md:h-84' : isSecond ? 'order-2 sm:order-1 md:h-76' : 'order-3 md:h-72';

    return (
      <div
        key={entry.userId}
        id={`podium-card-rank-${place}`}
        onClick={() => setSelectedLearnerForModal(entry)}
        className={`relative flex flex-col items-center p-5 sm:p-6 rounded-3xl transition-all duration-300 cursor-pointer ${
          isLight
            ? 'bg-white border-2 border-slate-200/90 hover:border-blue-400 shadow-xl'
            : 'bg-white/5 border border-white/10 hover:border-white/20 backdrop-blur-xl shadow-2xl'
        } ${isFirst ? (isLight ? 'ring-2 ring-amber-400/50' : 'ring-2 ring-amber-500/40 bg-amber-500/[0.04]') : ''} ${pedestalHeight}`}
      >
        {/* Crown or Medal Badge */}
        <div className="absolute -top-4 flex items-center justify-center">
          {isFirst ? (
            <div className="px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs shadow-lg flex items-center gap-1.5 border border-yellow-300">
              <Crown className="w-3.5 h-3.5 fill-current" />
              <span>1ST PLACE</span>
            </div>
          ) : isSecond ? (
            <div className="px-3 py-1 rounded-full bg-gradient-to-r from-slate-300 to-slate-400 text-slate-950 font-bold text-xs shadow-md flex items-center gap-1 border border-white/60">
              <Medal className="w-3.5 h-3.5" />
              <span>2ND PLACE</span>
            </div>
          ) : (
            <div className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-700 to-orange-600 text-white font-bold text-xs shadow-md flex items-center gap-1 border border-orange-400/40">
              <Medal className="w-3.5 h-3.5" />
              <span>3RD PLACE</span>
            </div>
          )}
        </div>

        {/* Avatar with rank border */}
        <div className="mt-2 relative">
          <div
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center font-bold text-xl sm:text-2xl shadow-xl border-2 ${
              isFirst
                ? 'bg-gradient-to-br from-amber-400 to-yellow-600 text-slate-950 border-amber-300 shadow-amber-500/20'
                : isSecond
                ? 'bg-gradient-to-br from-slate-300 to-zinc-400 text-slate-900 border-slate-200'
                : 'bg-gradient-to-br from-orange-400 to-amber-700 text-white border-orange-300'
            }`}
          >
            {(entry.fullName || 'Learner')
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()}
          </div>
          {entry.isCurrentUser && (
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-black bg-blue-600 text-white uppercase tracking-wider shadow">
              You
            </span>
          )}
        </div>

        <h4
          className={`mt-3 text-base sm:text-lg font-bold text-center tracking-tight truncate max-w-[200px] ${
            isLight ? 'text-slate-950' : 'text-white'
          }`}
        >
          {entry.fullName || 'Learner'}
        </h4>
        <p className={`text-xs text-center line-clamp-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
          {entry.department || entry.organization}
        </p>

        {/* Badges Earned Stat Badge */}
        <div className="mt-3.5 w-full flex items-center justify-center gap-2">
          <div
            className={`px-3 py-1 rounded-xl flex items-center gap-1.5 border font-mono font-bold text-xs ${
              isLight
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{entry.totalBadges} Badges</span>
          </div>

          <div
            className={`px-2.5 py-1 rounded-xl flex items-center gap-1 border font-mono font-semibold text-xs ${
              isLight ? 'bg-slate-100 border-slate-200 text-slate-800' : 'bg-white/10 border-white/15 text-white/90'
            }`}
          >
            <Sparkles className="w-3 h-3 text-blue-400" />
            <span>{entry.totalXp.toLocaleString()} XP</span>
          </div>
        </div>

        {/* Milestone & Streak pill */}
        <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-white/60">
          <span className={`flex items-center gap-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            {entry.completedMilestones} milestones
          </span>
          <span className="text-white/30">•</span>
          <span className={`flex items-center gap-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
            <Flame className="w-3 h-3 text-amber-500" />
            {entry.streakDays}d streak
          </span>
        </div>

        {/* Highlight badge chip */}
        {entry.highlightAchievement && (
          <div
            className={`mt-3 w-full text-center px-2 py-1 rounded-lg text-[10px] font-medium truncate ${
              isLight ? 'bg-slate-100 text-slate-700' : 'bg-white/5 text-white/60'
            }`}
            title={entry.highlightAchievement}
          >
            🌟 {entry.highlightAchievement}
          </div>
        )}
      </div>
    );
  };

  // Compact Mode (for Overview Tab integration)
  if (compact) {
    return (
      <div
        id="compact-achievement-leaderboard-card"
        className={`p-6 sm:p-7 rounded-3xl transition-all ${
          isLight
            ? 'bg-white border-2 border-slate-200 shadow-xl'
            : 'bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono mb-2">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Cohort Leaderboard</span>
            </div>
            <h3 className={`text-xl font-bold tracking-tight ${isLight ? 'text-slate-950' : 'text-white'}`}>
              Top Performers & Achievement Leaders
            </h3>
            <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
              Learners earning digital badges and conquering competency milestones across the cohort.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`p-1 rounded-xl flex items-center border ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/10'
              }`}
            >
              {(['all_time', 'monthly', 'weekly'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    timeframe === t
                      ? isLight
                        ? 'bg-white text-slate-900 shadow-sm font-bold'
                        : 'bg-white/20 text-white font-bold'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {t.replace('_', ' ')}
                </button>
              ))}
            </div>

            {onViewFullLeaderboard && (
              <button
                id="view-full-leaderboard-btn"
                onClick={onViewFullLeaderboard}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-lg shadow-blue-600/20 flex items-center gap-1.5 transition-colors"
              >
                <span>Full Standings</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Current user mini status if available */}
        {currentUserEntry && (
          <div
            className={`p-3.5 rounded-2xl mb-6 flex flex-col sm:flex-row items-center justify-between gap-3 border ${
              isLight
                ? 'bg-blue-50/70 border-blue-200 text-blue-950'
                : 'bg-blue-500/10 border-blue-500/20 text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm">
                #{currentUserEntry.rank}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">Your Standing: Rank #{currentUserEntry.rank}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white font-mono">
                    Top {currentUserEntry.rank === 1 ? '1%' : `${Math.round((currentUserEntry.rank / (data?.cohortStats.totalTrainees || 9)) * 100)}%`}
                  </span>
                </div>
                <p className="text-xs opacity-75">
                  You have unlocked <strong>{currentUserEntry.totalBadges} digital badges</strong> ({currentUserEntry.totalXp.toLocaleString()} XP).
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {onNavigateToLearningPath && (
                <button
                  onClick={onNavigateToLearningPath}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors flex items-center gap-1"
                >
                  <Compass className="w-3 h-3" />
                  <span>Earn Badges</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Top 3 Compact Cards */}
        {loading ? (
          <div className="py-12 text-center text-white/50 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-400" />
            <span className="text-xs font-mono">Calculating cohort achievement standings...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {top3.map((entry, index) => {
              const place = index + 1;
              const isFirst = place === 1;
              return (
                <div
                  key={entry.userId}
                  onClick={() => setSelectedLearnerForModal(entry)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 hover:border-blue-400 hover:bg-white'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  } ${isFirst ? (isLight ? 'ring-2 ring-amber-400' : 'ring-1 ring-amber-500/40') : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                        isFirst
                          ? 'bg-amber-500 text-slate-950'
                          : place === 2
                          ? 'bg-slate-300 text-slate-900'
                          : 'bg-orange-600 text-white'
                      }`}
                    >
                      #{place}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-sm font-bold truncate max-w-[130px] ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          {entry.fullName || 'Learner'}
                        </span>
                        {entry.isCurrentUser && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-600 text-white">
                            You
                          </span>
                        )}
                      </div>
                      <span className={`text-[11px] block truncate max-w-[130px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                        {entry.department}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end font-bold text-xs text-amber-500">
                      <Award className="w-3.5 h-3.5" />
                      <span>{entry.totalBadges}</span>
                    </div>
                    <span className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                      {entry.totalXp} XP
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Full Leaderboard View
  return (
    <div id="achievement-leaderboard-full" className="space-y-8 animate-in fade-in">
      {/* Header Banner */}
      <div
        className={`relative overflow-hidden p-6 sm:p-8 rounded-3xl border shadow-2xl backdrop-blur-xl ${
          isLight
            ? 'bg-gradient-to-br from-amber-50/80 via-white to-blue-50/50 border-amber-200/80 text-slate-900'
            : 'bg-gradient-to-br from-amber-950/40 via-slate-900/90 to-blue-950/30 border-amber-500/30 text-white'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono mb-3">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Competency & Digital Badges Standings</span>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${isLight ? 'text-slate-950' : 'text-white'}`}>
              Cohort Achievement Leaderboard
            </h2>
            <p className={`text-sm mt-2 leading-relaxed ${isLight ? 'text-slate-700' : 'text-white/70'}`}>
              Recognizing top performers who continuously expand skills, conquer personalized pathway milestones, and earn digital credentials across our engineering cohorts.
            </p>
          </div>

          {/* Quick stats chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div
              className={`p-3.5 rounded-2xl border text-center ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/5 border-white/10'
              }`}
            >
              <span className={`text-[11px] block font-mono ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                Trainees
              </span>
              <span className={`text-xl font-bold font-mono ${isLight ? 'text-slate-950' : 'text-white'}`}>
                {data?.cohortStats.totalTrainees || 9}
              </span>
            </div>
            <div
              className={`p-3.5 rounded-2xl border text-center ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/5 border-white/10'
              }`}
            >
              <span className={`text-[11px] block font-mono ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                Badges Awarded
              </span>
              <span className="text-xl font-bold font-mono text-amber-500">
                {data?.cohortStats.totalAchievementsEarned || 42}
              </span>
            </div>
            <div
              className={`p-3.5 rounded-2xl border text-center ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/5 border-white/10'
              }`}
            >
              <span className={`text-[11px] block font-mono ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                Avg per Learner
              </span>
              <span className={`text-xl font-bold font-mono ${isLight ? 'text-slate-950' : 'text-white'}`}>
                {data?.cohortStats.averageBadgesPerTrainee || 4.7}
              </span>
            </div>
            <div
              className={`p-3.5 rounded-2xl border text-center ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/5 border-white/10'
              }`}
            >
              <span className={`text-[11px] block font-mono ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                Top Category
              </span>
              <span className="text-xs font-bold font-mono text-blue-400 truncate block mt-1">
                Milestones
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Current User Prominent Position Banner */}
      {currentUserEntry && (
        <div
          id="current-user-leaderboard-banner"
          className={`p-6 sm:p-7 rounded-3xl border shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 ${
            isLight
              ? 'bg-gradient-to-r from-blue-50 via-indigo-50/50 to-white border-blue-200/90 text-slate-950'
              : 'bg-gradient-to-r from-blue-950/50 via-slate-900 to-indigo-950/40 border-blue-500/30 text-white'
          }`}
        >
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex flex-col items-center justify-center font-black shadow-lg shadow-blue-600/30 shrink-0">
              <span className="text-[10px] uppercase tracking-wider font-mono opacity-80">Rank</span>
              <span className="text-2xl leading-none">#{currentUserEntry.rank}</span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className={`text-lg font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                  {currentUserEntry.fullName || 'You'}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white font-mono">
                  {currentUserEntry.rank === 1 ? 'Podium Leader 🏆' : currentUserEntry.rank <= 3 ? 'Top 3 Podium' : 'Cohort Achiever'}
                </span>
                <span className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
                  • {currentUserEntry.rankTitle || 'Cohort Specialist'}
                </span>
              </div>
              <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
                You have earned <strong>{currentUserEntry.totalBadges || 0} digital badges</strong> ({(currentUserEntry.totalXp || 0).toLocaleString()} XP).
                {currentUserEntry.rank > 1 && data?.currentUserRank?.nextRankUser && (
                  <span className="ml-1 text-blue-600 dark:text-blue-300 font-semibold">
                    Complete 1 more milestone to challenge {data.currentUserRank.nextRankUser}!
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* User Badge Tier Mini Counters */}
          <div className="flex items-center gap-2 flex-wrap justify-center md:justify-end">
            <div
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-mono font-semibold ${
                isLight ? 'bg-amber-100/70 border-amber-300 text-amber-950' : 'bg-amber-500/20 border-amber-500/30 text-amber-300'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>{currentUserEntry.badgeBreakdown?.gold ?? 0} Gold</span>
            </div>
            <div
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-mono font-semibold ${
                isLight ? 'bg-slate-200 border-slate-300 text-slate-800' : 'bg-slate-500/20 border-slate-400/30 text-slate-300'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-slate-400" />
              <span>{currentUserEntry.badgeBreakdown?.silver ?? 0} Silver</span>
            </div>
            <div
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-mono font-semibold ${
                isLight ? 'bg-orange-100 border-orange-200 text-orange-950' : 'bg-orange-500/20 border-orange-500/30 text-orange-300'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-orange-400" />
              <span>{currentUserEntry.badgeBreakdown?.bronze ?? 0} Bronze</span>
            </div>

            {onNavigateToProfile && (
              <button
                id="my-profile-badges-link-btn"
                onClick={onNavigateToProfile}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition-colors ml-2"
              >
                <span>My Badges</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Podium for Top 3 */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-lg font-bold flex items-center gap-2 ${isLight ? 'text-slate-950' : 'text-white'}`}>
            <Crown className="w-5 h-5 text-amber-500" />
            <span>The Podium: Top 3 Cohort Champions</span>
          </h3>
          <span className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
            Click on any learner to view achievement showcase
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-white/50 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-400" />
            <span className="text-xs font-mono">Syncing leaderboard rankings...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-end">
            {top3.map((entry, index) => renderPodiumCard(entry, index + 1))}
          </div>
        )}
      </div>

      {/* Filter and Search Controls */}
      <div
        className={`p-4 sm:p-5 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-4 ${
          isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/5 border-white/10'
        }`}
      >
        {/* Timeframe Switcher */}
        <div className="flex items-center gap-1.5 w-full md:w-auto">
          <span className={`text-xs font-mono font-semibold mr-1 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
            Timeframe:
          </span>
          <div
            className={`p-1 rounded-xl flex items-center border w-full sm:w-auto ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-white/10 border-white/10'
            }`}
          >
            {(['all_time', 'monthly', 'weekly'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  timeframe === t
                    ? isLight
                      ? 'bg-white text-slate-900 shadow font-bold'
                      : 'bg-white/25 text-white font-bold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {t === 'all_time' ? 'All-Time' : t === 'monthly' ? 'This Month' : 'This Week'}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Department Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto flex-col sm:flex-row">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search learner or dept..."
              className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs border transition-colors ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500'
                  : 'bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:bg-white/10 focus:border-blue-400'
              }`}
            />
          </div>

          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className={`w-full sm:w-auto px-3 py-2 rounded-xl text-xs border font-medium ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-800'
                : 'bg-white/5 border-white/10 text-white'
            }`}
          >
            <option value="ALL">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Full Leaderboard Table */}
      <div
        className={`rounded-3xl border overflow-hidden shadow-xl ${
          isLight ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10 backdrop-blur-xl'
        }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`text-[11px] font-mono uppercase tracking-wider border-b ${
                  isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-white/5 border-white/10 text-white/50'
                }`}
              >
                <th className="py-3.5 px-4 sm:px-6 w-16 text-center">Rank</th>
                <th className="py-3.5 px-4">Learner & Department</th>
                <th className="py-3.5 px-4 text-center">Badges Earned</th>
                <th className="py-3.5 px-4 text-center">Total XP</th>
                <th className="py-3.5 px-4 text-center hidden md:table-cell">Milestones</th>
                <th className="py-3.5 px-4 text-center hidden lg:table-cell">Streak</th>
                <th className="py-3.5 px-4 hidden xl:table-cell">Signature Achievement</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredList.map((entry) => {
                const isUser = entry.isCurrentUser;
                const rankDelta = (entry.previousRank || entry.rank) - entry.rank;

                return (
                  <tr
                    key={entry.userId}
                    id={`leaderboard-row-${entry.userId}`}
                    onClick={() => setSelectedLearnerForModal(entry)}
                    className={`transition-colors cursor-pointer ${
                      isUser
                        ? isLight
                          ? 'bg-blue-50/80 hover:bg-blue-100/80 font-medium'
                          : 'bg-blue-500/10 hover:bg-blue-500/20 font-medium'
                        : isLight
                        ? 'hover:bg-slate-50'
                        : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    {/* Rank with Movement indicator */}
                    <td className="py-4 px-4 sm:px-6 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                            entry.rank === 1
                              ? 'bg-amber-500 text-slate-950'
                              : entry.rank === 2
                              ? 'bg-slate-300 text-slate-950'
                              : entry.rank === 3
                              ? 'bg-orange-600 text-white'
                              : isLight
                              ? 'bg-slate-100 text-slate-700'
                              : 'bg-white/10 text-white/80'
                          }`}
                        >
                          #{entry.rank}
                        </span>

                        {rankDelta > 0 ? (
                          <span className="text-emerald-500 flex items-center text-[10px] font-bold" title="Climbed rank">
                            <TrendingUp className="w-3 h-3" />
                          </span>
                        ) : rankDelta < 0 ? (
                          <span className="text-rose-400 flex items-center text-[10px] font-bold" title="Dropped rank">
                            <TrendingDown className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="text-white/20 flex items-center text-[10px]">
                            <Minus className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Learner Info */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                            entry.rank <= 3
                              ? 'bg-gradient-to-br from-amber-500 to-yellow-600 text-slate-950 border-amber-300'
                              : isLight
                              ? 'bg-slate-100 text-slate-800 border-slate-200'
                              : 'bg-white/10 text-white border-white/15'
                          }`}
                        >
                          {(entry.fullName || 'Learner')
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className={`text-sm font-bold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                              {entry.fullName || 'Learner'}
                            </span>
                            {isUser && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-blue-600 text-white font-mono uppercase">
                                You
                              </span>
                            )}
                          </div>
                          <div className={`text-xs mt-0.5 flex items-center gap-1.5 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
                            <span>{entry.department}</span>
                            <span className="opacity-40">•</span>
                            <span>{entry.rankTitle}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Badges Earned */}
                    <td className="py-4 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/15 text-amber-500 font-mono font-bold text-xs border border-amber-500/30">
                        <Award className="w-3.5 h-3.5" />
                        <span>{entry.totalBadges} Badges</span>
                      </div>
                    </td>

                    {/* Total XP */}
                    <td className="py-4 px-4 text-center">
                      <span className={`font-mono font-bold text-xs ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {entry.totalXp.toLocaleString()} XP
                      </span>
                    </td>

                    {/* Milestones */}
                    <td className="py-4 px-4 text-center hidden md:table-cell">
                      <span className="text-xs font-mono text-emerald-500 font-semibold flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {entry.completedMilestones}
                      </span>
                    </td>

                    {/* Streak */}
                    <td className="py-4 px-4 text-center hidden lg:table-cell">
                      <span className="text-xs font-mono text-amber-500 font-semibold flex items-center justify-center gap-1">
                        <Flame className="w-3.5 h-3.5" />
                        {entry.streakDays}d
                      </span>
                    </td>

                    {/* Signature Achievement */}
                    <td className="py-4 px-4 hidden xl:table-cell">
                      <span className={`text-xs block truncate max-w-xs ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
                        {entry.highlightAchievement || 'Competency Milestones Master'}
                      </span>
                    </td>

                    {/* View Button */}
                    <td className="py-4 px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLearnerForModal(entry);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                          isLight
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                            : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
                        }`}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Trainee Detail Modal */}
      {selectedLearnerForModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in"
          onClick={() => setSelectedLearnerForModal(null)}
        >
          <div
            className={`w-full max-w-lg p-6 sm:p-7 rounded-3xl border shadow-2xl transition-all ${
              isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-white/10 text-white'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-md">
                  {(selectedLearnerForModal.fullName || 'Learner')
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold">{selectedLearnerForModal.fullName || 'Learner'}</h3>
                    {selectedLearnerForModal.isCurrentUser && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white">
                        You
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/60">
                    {selectedLearnerForModal.department} • {selectedLearnerForModal.organization}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedLearnerForModal(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-3 my-5">
              <div
                className={`p-3 rounded-2xl text-center border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
                }`}
              >
                <span className="text-[10px] text-white/50 block font-mono">RANK</span>
                <span className="text-lg font-bold font-mono text-amber-400">
                  #{selectedLearnerForModal.rank}
                </span>
              </div>
              <div
                className={`p-3 rounded-2xl text-center border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
                }`}
              >
                <span className="text-[10px] text-white/50 block font-mono">BADGES</span>
                <span className="text-lg font-bold font-mono text-emerald-400">
                  {selectedLearnerForModal.totalBadges}
                </span>
              </div>
              <div
                className={`p-3 rounded-2xl text-center border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
                }`}
              >
                <span className="text-[10px] text-white/50 block font-mono">TOTAL XP</span>
                <span className="text-lg font-bold font-mono text-blue-400">
                  {selectedLearnerForModal.totalXp}
                </span>
              </div>
            </div>

            {/* Badge Breakdown by Tier */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white/60">
                Earned Achievements by Tier
              </h4>

              <div className="grid grid-cols-5 gap-2 text-center text-xs font-mono">
                <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
                  <span className="block font-bold text-sm">{selectedLearnerForModal.badgeBreakdown.diamond}</span>
                  <span className="text-[9px]">Diamond</span>
                </div>
                <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
                  <span className="block font-bold text-sm">{selectedLearnerForModal.badgeBreakdown.platinum}</span>
                  <span className="text-[9px]">Platinum</span>
                </div>
                <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
                  <span className="block font-bold text-sm">{selectedLearnerForModal.badgeBreakdown.gold}</span>
                  <span className="text-[9px]">Gold</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-400/15 border border-slate-400/30 text-slate-300">
                  <span className="block font-bold text-sm">{selectedLearnerForModal.badgeBreakdown.silver}</span>
                  <span className="text-[9px]">Silver</span>
                </div>
                <div className="p-2 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400">
                  <span className="block font-bold text-sm">{selectedLearnerForModal.badgeBreakdown.bronze}</span>
                  <span className="text-[9px]">Bronze</span>
                </div>
              </div>

              <div className={`p-4 rounded-2xl border mt-4 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <div className="flex items-center gap-2 mb-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold">Signature Achievement</span>
                </div>
                <p className="text-xs text-white/70">
                  {selectedLearnerForModal.highlightAchievement || 'Conquering Core Engineering Modules'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedLearnerForModal(null)}
                className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

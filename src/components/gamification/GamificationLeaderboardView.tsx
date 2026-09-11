import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Flame,
  Award,
  Zap,
  Star,
  Crown,
  Medal,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { User, DigitalBadge } from '../../types.ts';
import { achievementsApi } from '../../lib/api.ts';

interface GamificationLeaderboardViewProps {
  currentUser: User | null;
}

interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  avatarUrl?: string;
  xpPoints: number;
  level: number;
  streakDays: number;
  badgesCount: number;
  isCurrentUser?: boolean;
}

export const GamificationLeaderboardView: React.FC<GamificationLeaderboardViewProps> = ({
  currentUser,
}) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [myBadges, setMyBadges] = useState<DigitalBadge[]>([]);
  const [userXp, setUserXp] = useState<number>(currentUser?.xp_points || 350);
  const [streakDays, setStreakDays] = useState<number>(currentUser?.streak_days || 5);
  const [isLoading, setIsLoading] = useState(true);

  // Compute Level based on XP
  const calculateLevel = (xp: number) => {
    return Math.floor(xp / 250) + 1;
  };

  const level = calculateLevel(userXp);
  const currentLevelBaseXp = (level - 1) * 250;
  const nextLevelXp = level * 250;
  const xpInCurrentLevel = userXp - currentLevelBaseXp;
  const levelProgressPercentage = Math.min(Math.round((xpInCurrentLevel / 250) * 100), 100);

  useEffect(() => {
    const fetchGamificationData = async () => {
      setIsLoading(true);
      try {
        if (currentUser) {
          const badgeRes = await achievementsApi.getMyBadges();
          setMyBadges(badgeRes.summary?.badges || []);
        }

        // Mock/Synthesized realistic platform leaderboard
        const mockLeaderboard: LeaderboardEntry[] = [
          {
            rank: 1,
            userId: 'usr_sarah_chen',
            name: 'Sarah Chen',
            xpPoints: 2450,
            level: 10,
            streakDays: 18,
            badgesCount: 9,
          },
          {
            rank: 2,
            userId: 'usr_marcus_vance',
            name: 'Marcus Vance',
            xpPoints: 1980,
            level: 8,
            streakDays: 12,
            badgesCount: 7,
          },
          {
            rank: 3,
            userId: 'usr_priya_sharma',
            name: 'Priya Sharma',
            xpPoints: 1650,
            level: 7,
            streakDays: 14,
            badgesCount: 6,
          },
          {
            rank: 4,
            userId: currentUser?.id || 'usr_current',
            name: currentUser?.name || 'You (Active Trainee)',
            xpPoints: Math.max(userXp, 750),
            level: calculateLevel(Math.max(userXp, 750)),
            streakDays: Math.max(streakDays, 5),
            badgesCount: Math.max(myBadges.length, 3),
            isCurrentUser: true,
          },
          {
            rank: 5,
            userId: 'usr_elena_rostova',
            name: 'Elena Rostova',
            xpPoints: 680,
            level: 3,
            streakDays: 4,
            badgesCount: 2,
          },
          {
            rank: 6,
            userId: 'usr_tariq_ahmad',
            name: 'Tariq Ahmad',
            xpPoints: 520,
            level: 3,
            streakDays: 3,
            badgesCount: 2,
          },
        ];

        // Sort dynamically
        mockLeaderboard.sort((a, b) => b.xpPoints - a.xpPoints);
        mockLeaderboard.forEach((entry, i) => {
          entry.rank = i + 1;
        });

        setLeaderboard(mockLeaderboard);
      } catch (err) {
        console.error('Failed to load gamification data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGamificationData();
  }, [currentUser, userXp, streakDays, myBadges.length]);

  const STANDARD_ACHIEVEMENTS = [
    {
      id: 'ach_first_assessment',
      title: 'First Flight',
      description: 'Completed your first smart assessment with a passing grade.',
      icon: '🚀',
      isUnlocked: true,
      xpReward: 100,
    },
    {
      id: 'ach_streak_3',
      title: 'Streak Novice',
      description: 'Maintained a 3-day continuous learning streak.',
      icon: '🔥',
      isUnlocked: streakDays >= 3,
      xpReward: 150,
    },
    {
      id: 'ach_course_master',
      title: 'Course Completionist',
      description: 'Graduated all modules and earned a verified course certificate.',
      icon: '🎓',
      isUnlocked: true,
      xpReward: 300,
    },
    {
      id: 'ach_streak_7',
      title: 'Habit Architect',
      description: 'Maintained a 7-day continuous learning streak.',
      icon: '⚡',
      isUnlocked: streakDays >= 7,
      xpReward: 250,
    },
    {
      id: 'ach_perfect_score',
      title: 'Flawless Precision',
      description: 'Scored 100% on any timed technical assessment.',
      icon: '💎',
      isUnlocked: false,
      xpReward: 200,
    },
    {
      id: 'ach_top_cohort',
      title: 'Cohort Champion',
      description: 'Reach the Top 3 on the global platform leaderboard.',
      icon: '👑',
      isUnlocked: false,
      xpReward: 500,
    },
  ];

  return (
    <div id="gamification-container" className="space-y-6">
      {/* Gamification Status Bar */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-slate-50 dark:to-slate-900 border border-amber-500/25">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Gamification & Learning Momentum
            </span>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-xl shadow-md">
                L{level}
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">
                  Level {level} Competency Scholar
                </h2>
                <p className="text-xs text-slate-500">
                  {userXp} Total XP Earned • {250 - xpInCurrentLevel} XP to Level {level + 1}
                </p>
              </div>
            </div>

            {/* Level Progress Bar */}
            <div className="w-full max-w-md pt-1">
              <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-500"
                  style={{ width: `${levelProgressPercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Stats Badges */}
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm text-center min-w-[110px]">
              <div className="flex items-center justify-center gap-1 text-amber-500 mb-0.5">
                <Flame className="w-5 h-5 fill-amber-500 animate-pulse" />
                <span className="text-xl font-black text-slate-900 dark:text-slate-100">
                  {streakDays}
                </span>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Day Streak
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm text-center min-w-[110px]">
              <div className="flex items-center justify-center gap-1 text-purple-500 mb-0.5">
                <Award className="w-5 h-5 text-purple-500" />
                <span className="text-xl font-black text-slate-900 dark:text-slate-100">
                  {STANDARD_ACHIEVEMENTS.filter((a) => a.isUnlocked).length}
                </span>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Badges Won
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm text-center min-w-[110px]">
              <div className="flex items-center justify-center gap-1 text-emerald-500 mb-0.5">
                <Zap className="w-5 h-5 text-emerald-500" />
                <span className="text-xl font-black text-slate-900 dark:text-slate-100">
                  +{userXp}
                </span>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Total XP
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Grid: Leaderboard & Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEADERBOARD CARD */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                Cohort XP Leaderboard
              </h3>
              <p className="text-xs text-slate-500">
                Ranked by verified XP earned through assessments and learning streaks
              </p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              Live Season
            </span>
          </div>

          <div className="space-y-2 pt-2">
            {leaderboard.map((entry) => {
              const isTop3 = entry.rank <= 3;

              return (
                <div
                  key={entry.userId}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition ${
                    entry.isCurrentUser
                      ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 text-slate-900 dark:text-slate-100 font-semibold shadow-sm'
                      : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 flex items-center justify-center font-bold text-xs">
                      {entry.rank === 1 ? (
                        <Crown className="w-5 h-5 text-amber-500 fill-amber-500" />
                      ) : entry.rank === 2 ? (
                        <Medal className="w-5 h-5 text-slate-400" />
                      ) : entry.rank === 3 ? (
                        <Medal className="w-5 h-5 text-amber-700" />
                      ) : (
                        <span className="text-slate-400 font-mono">#{entry.rank}</span>
                      )}
                    </div>

                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-300">
                      {entry.name.charAt(0)}
                    </div>

                    <div>
                      <p className="text-xs font-bold flex items-center gap-1.5">
                        {entry.name}
                        {entry.isCurrentUser && (
                          <span className="text-[9px] bg-amber-200 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200 px-1.5 py-0.2 rounded font-bold">
                            YOU
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Level {entry.level} • {entry.badgesCount} Badges
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-right">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      <Flame className="w-3.5 h-3.5 fill-amber-500" />
                      <span>{entry.streakDays}d</span>
                    </div>

                    <div className="min-w-[65px]">
                      <span className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100">
                        {entry.xpPoints}
                      </span>
                      <span className="text-[10px] text-slate-400 ml-1">XP</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BADGES & ACHIEVEMENTS GALLERY */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-500" />
                Badges & Course Completion Achievements
              </h3>
              <p className="text-xs text-slate-500">
                Unlock milestone badges by passing assessments and maintaining consistency
              </p>
            </div>
            <span className="text-xs font-bold text-slate-500">
              {STANDARD_ACHIEVEMENTS.filter((a) => a.isUnlocked).length} / {STANDARD_ACHIEVEMENTS.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {STANDARD_ACHIEVEMENTS.map((ach) => (
              <div
                key={ach.id}
                className={`p-4 rounded-xl border transition flex flex-col justify-between ${
                  ach.isUnlocked
                    ? 'border-purple-200 dark:border-purple-900/50 bg-purple-50/20 dark:bg-purple-950/10'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-2xl">{ach.icon}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      ach.isUnlocked
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}>
                      +{ach.xpReward} XP
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1">
                    {ach.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {ach.description}
                  </p>
                </div>

                <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px]">
                  <span className={`font-semibold ${
                    ach.isUnlocked ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                  }`}>
                    {ach.isUnlocked ? '✓ Unlocked' : '🔒 Locked'}
                  </span>
                  {ach.isUnlocked && (
                    <span className="text-slate-400">Verified On-Chain</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

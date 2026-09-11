import React, { useState, useEffect } from 'react';
import {
  Award,
  Sparkles,
  CheckCircle2,
  Lock,
  Compass,
  Layers,
  Crown,
  GraduationCap,
  Flame,
  MessageSquare,
  Flag,
  Video,
  Play,
  Download,
  Share2,
  RefreshCw,
  Target,
  Clock,
  ShieldCheck,
  User,
  Mail,
  Building2,
  Filter,
  ArrowRight,
  ExternalLink,
  Film,
  X,
  Trophy,
  Home,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';
import { achievementsApi } from '../../lib/api.ts';
import { DigitalBadge, UserAchievementSummary, VeoGeneratedVideoItem } from '../../types.ts';
import { BadgeDetailModal } from './BadgeDetailModal.tsx';
import { VeoVideoAnimatorModal } from './VeoVideoAnimatorModal.tsx';
import { BadgeEarnedCelebrationModal } from './BadgeEarnedCelebrationModal.tsx';

interface UserProfileAreaProps {
  onNavigateToLearningPath?: () => void;
  onNavigateToCourses?: () => void;
  onNavigateToLeaderboard?: () => void;
  onNavigateHome?: () => void;
}

export const UserProfileArea: React.FC<UserProfileAreaProps> = ({
  onNavigateToLearningPath,
  onNavigateToCourses,
  onNavigateToLeaderboard,
  onNavigateHome,
}) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<UserAchievementSummary | null>(null);
  const [badges, setBadges] = useState<DigitalBadge[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>('ALL');

  // Modals
  const [selectedBadgeForDetail, setSelectedBadgeForDetail] = useState<DigitalBadge | null>(null);
  const [badgeForVideoAnimator, setBadgeForVideoAnimator] = useState<DigitalBadge | null>(null);
  const [showVideoAnimator, setShowVideoAnimator] = useState(false);
  const [newlyUnlockedBadge, setNewlyUnlockedBadge] = useState<DigitalBadge | null>(null);

  // Generated Veo Videos local storage
  const [generatedVideos, setGeneratedVideos] = useState<VeoGeneratedVideoItem[]>(() => {
    try {
      const saved = localStorage.getItem('capacity_connect_veo_videos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeVideoModal, setActiveVideoModal] = useState<VeoGeneratedVideoItem | null>(null);

  const loadAchievements = async () => {
    setLoading(true);
    try {
      const res = await achievementsApi.getMyBadges();
      setSummary(res.summary);
      setBadges(res.summary.badges || []);
      if (res.newlyUnlocked && res.newlyUnlocked.length > 0) {
        setNewlyUnlockedBadge(res.newlyUnlocked[0]);
      }
    } catch (err) {
      console.warn('Failed to load user achievements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAchievements();
  }, []);

  const handleEvaluateBadges = async () => {
    try {
      const res = await achievementsApi.evaluate();
      if (res.newlyUnlockedBadges && res.newlyUnlockedBadges.length > 0) {
        setNewlyUnlockedBadge(res.newlyUnlockedBadges[0]);
      }
      await loadAchievements();
    } catch (err: any) {
      alert(err.message || 'Failed to re-evaluate achievements.');
    }
  };

  const handleVideoCreated = (video: VeoGeneratedVideoItem) => {
    const updated = [video, ...generatedVideos].slice(0, 10);
    setGeneratedVideos(updated);
    try {
      localStorage.setItem('capacity_connect_veo_videos', JSON.stringify(updated));
    } catch {
      // storage quota fallback
    }
  };

  const getBadgeIcon = (iconName: string, className = 'w-7 h-7') => {
    const props = { className };
    switch (iconName) {
      case 'Compass':
        return <Compass {...props} />;
      case 'Layers':
        return <Layers {...props} />;
      case 'Crown':
        return <Crown {...props} />;
      case 'GraduationCap':
        return <GraduationCap {...props} />;
      case 'CheckCircle2':
        return <CheckCircle2 {...props} />;
      case 'Flame':
        return <Flame {...props} />;
      case 'MessageSquare':
        return <MessageSquare {...props} />;
      case 'Flag':
        return <Flag {...props} />;
      default:
        return <Award {...props} />;
    }
  };

  const getTierGradient = (tier: string) => {
    switch (tier) {
      case 'DIAMOND':
        return 'from-purple-500 via-fuchsia-400 to-pink-500';
      case 'PLATINUM':
        return 'from-cyan-400 via-blue-500 to-indigo-600';
      case 'GOLD':
        return 'from-yellow-400 via-amber-400 to-yellow-600';
      case 'SILVER':
        return 'from-slate-300 via-zinc-300 to-slate-400';
      default:
        return 'from-amber-600 via-orange-500 to-yellow-700';
    }
  };

  const filteredBadges = badges.filter((badge) => {
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'UNLOCKED') return badge.isUnlocked;
    if (activeFilter === 'LOCKED') return !badge.isUnlocked;
    return badge.category === activeFilter;
  });

  const unlockedCount = badges.filter((b) => b.isUnlocked).length;
  const totalBadges = badges.length;
  const completionPercentage = totalBadges > 0 ? Math.round((unlockedCount / totalBadges) * 100) : 0;
  const totalXp = summary?.totalXp || 0;
  const rankTitle = summary?.rankTitle || 'Competency Explorer';

  return (
    <div id="user-profile-area" className="space-y-8 animate-in fade-in duration-200">
      {/* 1. User Profile & Credential Header Card */}
      <div
        id="profile-header-card"
        className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 border transition-all ${
          isLight
            ? 'bg-gradient-to-br from-white via-slate-50 to-blue-50/30 border-slate-200 shadow-xl shadow-slate-900/5'
            : 'bg-gradient-to-br from-[#12141d] via-[#10121a] to-[#0a0c13] border-white/10 shadow-2xl'
        }`}
      >
        {/* Subtle decorative mesh background */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-8 w-64 h-64 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* User Info Block */}
          <div className="flex items-start gap-4 sm:gap-6">
            <div className="relative group">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 p-0.5 shadow-lg shadow-blue-500/25">
                <div className="w-full h-full rounded-[14px] overflow-hidden bg-slate-900 flex items-center justify-center text-white">
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user?.fullName || 'User Profile'} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-white/80" />
                  )}
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-blue-600 text-white uppercase tracking-wider shadow">
                {user?.role || 'TRAINEE'}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight">{user?.fullName || 'Capacity Learner'}</h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  <Crown className="w-3 h-3" />
                  <span>{rankTitle}</span>
                </span>
              </div>

              <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>{user?.email || 'learner@capacityconnect.org'}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{user?.organization || 'Capacity Connect Global Hub'}</span>
                </span>
              </div>

              <p className={`text-xs max-w-xl ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                Digital credential passport and milestone achievement record. Earn verifiable digital badges through diagnostic assessments, learning pathway completions, and course graduations.
              </p>
            </div>
          </div>

          {/* Quick Actions (Veo Animator & Sync) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            {onNavigateHome && (
              <button
                id="profile-home-btn"
                onClick={onNavigateHome}
                className={`px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-colors ${
                  isLight
                    ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 shadow-xs'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                }`}
                title="Return to Home"
              >
                <Home className="w-3.5 h-3.5 text-blue-500" />
                <span>Home</span>
              </button>
            )}
            {onNavigateToLeaderboard && (
              <button
                id="profile-view-leaderboard-btn"
                onClick={onNavigateToLeaderboard}
                className="px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 shadow-md transition-colors"
                title="View top performers across cohorts"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>Cohort Leaderboard</span>
              </button>
            )}

            <button
              id="profile-animate-photo-btn"
              onClick={() => {
                setBadgeForVideoAnimator(null);
                setShowVideoAnimator(true);
              }}
              className="px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02]"
            >
              <Video className="w-4 h-4 text-cyan-300" />
              <span>Animate Photo into Video (Veo)</span>
            </button>

            <button
              id="profile-sync-badges-btn"
              onClick={handleEvaluateBadges}
              className={`px-3.5 py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 border transition-colors ${
                isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                  : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
              }`}
              title="Re-evaluate milestone accomplishments"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sync Milestones</span>
            </button>
          </div>
        </div>

        {/* Achievement Metrics Bar */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="space-y-1">
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Badges Unlocked
            </span>
            <div className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400">
              {unlockedCount} <span className="text-sm font-semibold text-slate-400">/ {totalBadges}</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden mt-1.5">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Total Experience (XP)
            </span>
            <div className="text-xl sm:text-2xl font-black text-amber-500 flex items-center gap-1">
              <span>{totalXp}</span>
              <span className="text-xs font-bold text-amber-500/80">XP</span>
            </div>
            <div className="text-[10px] text-slate-500 dark:text-white/40">From verified achievements</div>
          </div>

          <div className="space-y-1">
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Completion Rate
            </span>
            <div className="text-xl sm:text-2xl font-black text-emerald-500">
              {completionPercentage}%
            </div>
            <div className="text-[10px] text-slate-500 dark:text-white/40">Competency milestones locked in</div>
          </div>

          <div className="space-y-1">
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Veo Video Reel
            </span>
            <div className="text-xl sm:text-2xl font-black text-purple-500">
              {generatedVideos.length} <span className="text-xs font-semibold text-purple-400">Videos</span>
            </div>
            <div className="text-[10px] text-slate-500 dark:text-white/40">Veo 3.1 cinematic generations</div>
          </div>
        </div>
      </div>

      {/* 2. Milestone Pathway & Achievement Connection Banner */}
      <div
        className={`p-5 sm:p-6 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
          isLight
            ? 'bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border-blue-200'
            : 'bg-gradient-to-r from-blue-950/30 via-indigo-950/20 to-purple-950/20 border-blue-500/20'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-500 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Earn Badges by Completing Learning Path Milestones
            </h3>
            <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
              Check off milestones in your Personalized Learning Path to automatically unlock digital badges like <strong className="text-blue-500">First Milestone Conquered</strong> and <strong className="text-purple-500">Pathfinder Supreme</strong>.
            </p>
          </div>
        </div>

        {onNavigateToLearningPath && (
          <button
            onClick={onNavigateToLearningPath}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 shrink-0 shadow-md shadow-blue-500/20 transition-all self-start sm:self-auto"
          >
            <span>Open Learning Path</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 3. Generated Veo Video Showcase Reel (if user has generated videos) */}
      {generatedVideos.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-purple-500" />
              <h3 className="text-sm font-bold tracking-tight">Veo Animated Video Showcase ({generatedVideos.length})</h3>
            </div>
            <button
              onClick={() => {
                setBadgeForVideoAnimator(null);
                setShowVideoAnimator(true);
              }}
              className="text-xs font-semibold text-blue-500 hover:underline flex items-center gap-1"
            >
              <span>+ Animate Another Photo</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {generatedVideos.map((video) => (
              <div
                key={video.id}
                className={`group relative rounded-2xl overflow-hidden border p-3 flex flex-col justify-between transition-all ${
                  isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-white/5 border-white/10'
                }`}
              >
                <div
                  className={`relative rounded-xl overflow-hidden bg-black flex items-center justify-center cursor-pointer ${
                    video.aspectRatio === '9:16' ? 'aspect-[9/16] max-h-64 mx-auto' : 'aspect-[16/9] w-full'
                  }`}
                  onClick={() => setActiveVideoModal(video)}
                >
                  <video src={video.videoUrl} className="w-full h-full object-cover" muted loop playsInline />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                    <div className="w-10 h-10 rounded-full bg-white/90 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-4 h-4 ml-0.5 fill-current" />
                    </div>
                  </div>
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold bg-black/70 text-white backdrop-blur-sm font-mono">
                    {video.aspectRatio}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <div className="truncate font-semibold text-[11px] max-w-[180px]">
                    {video.badgeTitle || 'Milestone Video'}
                  </div>
                  <a
                    href={video.videoUrl}
                    download="veo_animation.mp4"
                    className={`p-1.5 rounded-lg border transition-colors ${
                      isLight ? 'hover:bg-slate-100 text-slate-600 border-slate-200' : 'hover:bg-white/10 text-white/70 border-white/10'
                    }`}
                    title="Download Video"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Digital Badges Gallery & Filter Section */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-white/10">
          <div className="space-y-0.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">Earned Digital Badges & Crests</h2>
            <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
              Click any badge to view verification credentials or generate an animated video with Veo.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { key: 'ALL', label: `All (${totalBadges})` },
              { key: 'UNLOCKED', label: `Unlocked (${unlockedCount})` },
              { key: 'LOCKED', label: `Locked (${totalBadges - unlockedCount})` },
              { key: 'MILESTONES', label: 'Milestones' },
              { key: 'LEARNING_PATH', label: 'Learning Path' },
              { key: 'COURSES', label: 'Courses' },
              { key: 'ASSESSMENTS', label: 'Assessments' },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  activeFilter === f.key
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25'
                    : isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    : 'bg-white/5 hover:bg-white/10 text-white/70'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Badges Grid */}
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-500 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />
            <span>Loading digital badges & milestone accomplishments...</span>
          </div>
        ) : filteredBadges.length === 0 ? (
          <div className="py-16 text-center rounded-3xl border border-dashed border-slate-200 dark:border-white/10 p-8">
            <Award className="w-10 h-10 mx-auto text-slate-400 mb-2 opacity-50" />
            <div className="text-sm font-bold">No badges found in this category</div>
            <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Select another filter or complete milestones in your pathway to unlock badges.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBadges.map((badge) => {
              const gradient = getTierGradient(badge.tier);
              return (
                <div
                  key={badge.id}
                  id={`badge-card-${badge.id}`}
                  onClick={() => setSelectedBadgeForDetail(badge)}
                  className={`group relative rounded-3xl p-5 border cursor-pointer transition-all duration-200 hover:scale-[1.01] flex flex-col justify-between ${
                    badge.isUnlocked
                      ? isLight
                        ? 'bg-white border-slate-200 shadow-md hover:shadow-xl hover:border-blue-400 text-slate-900'
                        : 'bg-[#12141c] border-white/15 shadow-lg hover:shadow-2xl hover:border-white/30 text-white'
                      : isLight
                      ? 'bg-slate-50/80 border-slate-200/80 text-slate-400 opacity-80'
                      : 'bg-[#0e0f14]/80 border-white/5 text-white/40 opacity-75'
                  }`}
                >
                  <div>
                    {/* Top Row: Tier & Rarity */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                          badge.isUnlocked
                            ? 'bg-blue-500/15 text-blue-500 dark:text-blue-400 border-blue-500/30'
                            : 'bg-slate-200 dark:bg-white/5 text-slate-500 dark:text-white/40 border-transparent'
                        }`}
                      >
                        {badge.tier}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold opacity-70">{badge.rarity}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                          +{badge.xpReward} XP
                        </span>
                      </div>
                    </div>

                    {/* Central Medallion */}
                    <div className="my-5 flex items-center gap-4">
                      <div className="relative shrink-0">
                        <div
                          className={`w-16 h-16 rounded-2xl p-0.5 bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg ${
                            badge.isUnlocked ? 'group-hover:scale-105 transition-transform' : 'grayscale opacity-60'
                          }`}
                        >
                          <div
                            className={`w-full h-full rounded-[14px] flex items-center justify-center relative overflow-hidden ${
                              isLight ? 'bg-slate-900 text-white' : 'bg-[#0c0d12] text-white'
                            }`}
                          >
                            {getBadgeIcon(badge.iconName)}
                            {!badge.isUnlocked && (
                              <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center">
                                <Lock className="w-5 h-5 text-white/80" />
                              </div>
                            )}
                          </div>
                        </div>
                        {badge.isUnlocked && (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <h4 className={`text-base font-bold leading-tight ${badge.isUnlocked ? '' : 'text-slate-500 dark:text-white/60'}`}>
                          {badge.title}
                        </h4>
                        <p className={`text-[11px] line-clamp-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
                          {badge.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Footer Box */}
                  <div className="pt-3 border-t border-slate-100 dark:border-white/10 space-y-2">
                    {badge.isUnlocked ? (
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" /> {badge.verificationHash}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setBadgeForVideoAnimator(badge);
                            setShowVideoAnimator(true);
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center gap-1 transition-colors"
                          title="Animate this badge with Veo AI"
                        >
                          <Video className="w-3 h-3" />
                          <span>Animate</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-500 dark:text-white/50">
                          <span>Progress</span>
                          <span>{badge.progress}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
                            style={{ width: `${badge.progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL 1: BADGE DETAILS & CREDENTIAL VIEWER */}
      <BadgeDetailModal
        badge={selectedBadgeForDetail}
        isOpen={!!selectedBadgeForDetail}
        onClose={() => setSelectedBadgeForDetail(null)}
        onAnimateVideo={(badge) => {
          setSelectedBadgeForDetail(null);
          setBadgeForVideoAnimator(badge);
          setShowVideoAnimator(true);
        }}
      />

      {/* MODAL 2: VEO VIDEO ANIMATOR (MODEL: veo-3.1-fast-generate-preview) */}
      <VeoVideoAnimatorModal
        isOpen={showVideoAnimator}
        onClose={() => setShowVideoAnimator(false)}
        preloadedBadge={badgeForVideoAnimator}
        onVideoCreated={handleVideoCreated}
      />

      {/* MODAL 3: CELEBRATION MODAL ON UNLOCK */}
      <BadgeEarnedCelebrationModal
        badge={newlyUnlockedBadge}
        isOpen={!!newlyUnlockedBadge}
        onClose={() => setNewlyUnlockedBadge(null)}
        onViewInProfile={() => setNewlyUnlockedBadge(null)}
        onAnimateVideo={(badge) => {
          setNewlyUnlockedBadge(null);
          setBadgeForVideoAnimator(badge);
          setShowVideoAnimator(true);
        }}
      />

      {/* MODAL 4: VIDEO PLAYER MODAL */}
      {activeVideoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setActiveVideoModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl rounded-3xl p-6 bg-[#0f1118] border border-white/15 shadow-2xl text-white space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-bold">{activeVideoModal.badgeTitle || 'Veo Generated Video'}</div>
                <div className="text-xs text-white/50">Model: veo-3.1-fast-generate-preview • {activeVideoModal.aspectRatio}</div>
              </div>
              <button
                onClick={() => setActiveVideoModal(null)}
                className="p-2 rounded-xl hover:bg-white/10 text-white/50 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className={`rounded-2xl overflow-hidden bg-black flex items-center justify-center mx-auto ${
                activeVideoModal.aspectRatio === '9:16' ? 'aspect-[9/16] max-w-xs' : 'aspect-[16/9] w-full'
              }`}
            >
              <video src={activeVideoModal.videoUrl} controls autoPlay loop playsInline className="w-full h-full object-cover" />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-white/60 italic truncate max-w-md">"{activeVideoModal.prompt}"</span>
              <a
                href={activeVideoModal.videoUrl}
                download="capacity_veo_animation.mp4"
                className="px-4 py-2 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1.5 shadow-md shadow-emerald-500/25 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download MP4</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  X,
  Award,
  Sparkles,
  CheckCircle2,
  Lock,
  Calendar,
  ShieldCheck,
  Video,
  Share2,
  Copy,
  Check,
  ExternalLink,
  Flame,
  Layers,
  Compass,
  Crown,
  GraduationCap,
  MessageSquare,
  Flag,
} from 'lucide-react';
import { DigitalBadge } from '../../types.ts';
import { useTheme } from '../../context/ThemeContext.tsx';

interface BadgeDetailModalProps {
  badge: DigitalBadge | null;
  isOpen: boolean;
  onClose: () => void;
  onAnimateVideo?: (badge: DigitalBadge) => void;
}

export const BadgeDetailModal: React.FC<BadgeDetailModalProps> = ({
  badge,
  isOpen,
  onClose,
  onAnimateVideo,
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [copied, setCopied] = useState(false);

  if (!isOpen || !badge) return null;

  const handleCopyCode = () => {
    if (!badge.verificationHash) return;
    navigator.clipboard.writeText(badge.verificationHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getBadgeIcon = (iconName: string) => {
    const props = { className: 'w-10 h-10' };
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

  const getTierColors = (tier: string) => {
    switch (tier) {
      case 'DIAMOND':
        return {
          pill: 'bg-purple-500/20 text-purple-400 border-purple-500/40',
          gradient: 'from-purple-600 via-fuchsia-500 to-pink-500',
          glow: 'shadow-purple-500/30',
        };
      case 'PLATINUM':
        return {
          pill: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40',
          gradient: 'from-cyan-500 via-blue-500 to-indigo-600',
          glow: 'shadow-cyan-500/30',
        };
      case 'GOLD':
        return {
          pill: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
          gradient: 'from-amber-500 via-yellow-400 to-orange-500',
          glow: 'shadow-amber-500/30',
        };
      case 'SILVER':
        return {
          pill: 'bg-slate-400/20 text-slate-300 border-slate-400/40',
          gradient: 'from-slate-400 via-zinc-300 to-slate-500',
          glow: 'shadow-slate-400/30',
        };
      default: // BRONZE
        return {
          pill: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
          gradient: 'from-orange-600 via-amber-600 to-yellow-700',
          glow: 'shadow-orange-500/30',
        };
    }
  };

  const colors = getTierColors(badge.tier);

  return (
    <div
      id="badge-detail-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="badge-detail-modal-container"
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border transition-all ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-900/20'
            : 'bg-[#11131a] border-white/15 text-white shadow-black/60'
        }`}
      >
        {/* Close Button */}
        <button
          id="badge-modal-close-btn"
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-xl transition-colors ${
            isLight ? 'hover:bg-slate-100 text-slate-400 hover:text-slate-700' : 'hover:bg-white/10 text-white/50 hover:text-white'
          }`}
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header & Central Crest */}
        <div className="flex flex-col items-center text-center space-y-4 pt-2">
          <div className="relative group">
            {/* Outer Glow Halo */}
            <div
              className={`absolute -inset-3 rounded-full bg-gradient-to-r ${colors.gradient} opacity-40 blur-xl ${
                badge.isUnlocked ? 'animate-pulse' : 'opacity-10'
              }`}
            />
            {/* Badge Medallion */}
            <div
              className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl p-1 bg-gradient-to-br ${colors.gradient} shadow-2xl ${colors.glow} flex items-center justify-center`}
            >
              <div
                className={`w-full h-full rounded-[22px] flex items-center justify-center relative overflow-hidden ${
                  isLight ? 'bg-slate-900 text-white' : 'bg-[#0a0b0f] text-white'
                }`}
              >
                {/* Shimmer line */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-transparent opacity-60 pointer-events-none" />
                {getBadgeIcon(badge.iconName)}
                {!badge.isUnlocked && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center text-white/70">
                    <Lock className="w-8 h-8" />
                  </div>
                )}
              </div>
            </div>
            {badge.isUnlocked && (
              <div className="absolute -bottom-2 -right-1 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold flex items-center gap-1 shadow-lg shadow-emerald-500/40">
                <CheckCircle2 className="w-3 h-3" />
                <span>UNLOCKED</span>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border uppercase tracking-wider ${colors.pill}`}>
                {badge.tier}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  isLight ? 'bg-slate-100 text-slate-700 border-slate-200' : 'bg-white/10 text-white/80 border-white/15'
                }`}
              >
                {badge.rarity}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                +{badge.xpReward} XP
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">{badge.title}</h3>
            <p className={`text-xs sm:text-sm max-w-md ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
              {badge.description}
            </p>
          </div>
        </div>

        {/* Criteria & Milestone Context Box */}
        <div
          className={`mt-6 p-4 rounded-2xl border space-y-3 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className={`font-semibold ${isLight ? 'text-slate-500' : 'text-white/50'}`}>Unlock Criteria</span>
            <span className="font-medium text-right">{badge.criteria}</span>
          </div>

          {badge.milestoneContext && (
            <div className="flex items-center justify-between text-xs border-t pt-2.5 border-dashed border-slate-300 dark:border-white/10">
              <span className={`font-semibold ${isLight ? 'text-slate-500' : 'text-white/50'}`}>Milestone Context</span>
              <span className="font-medium text-right text-blue-500 dark:text-blue-400">{badge.milestoneContext}</span>
            </div>
          )}

          {badge.isUnlocked ? (
            <div className="flex items-center justify-between text-xs border-t pt-2.5 border-dashed border-slate-300 dark:border-white/10">
              <span className={`font-semibold flex items-center gap-1 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                <Calendar className="w-3.5 h-3.5" /> Date Unlocked
              </span>
              <span className="font-mono text-xs">
                {badge.unlockedAt ? new Date(badge.unlockedAt).toLocaleDateString() : 'Active Session'}
              </span>
            </div>
          ) : (
            <div className="space-y-1.5 border-t pt-2.5 border-dashed border-slate-300 dark:border-white/10">
              <div className="flex justify-between text-xs font-semibold">
                <span className={isLight ? 'text-slate-500' : 'text-white/50'}>Milestone Progress</span>
                <span>{badge.progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${colors.gradient}`}
                  style={{ width: `${badge.progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Cryptographic Verification Hash */}
          <div className="flex items-center justify-between text-xs border-t pt-2.5 border-dashed border-slate-300 dark:border-white/10">
            <span className={`font-semibold flex items-center gap-1 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Credential Hash
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-[11px] text-emerald-600 dark:text-emerald-400">
                {badge.verificationHash}
              </span>
              <button
                onClick={handleCopyCode}
                className={`p-1 rounded-lg transition-colors ${
                  isLight ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-white/10 text-white/60'
                }`}
                title="Copy Credential ID"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
          {onAnimateVideo && (
            <button
              id="badge-animate-video-btn"
              onClick={() => {
                onClose();
                onAnimateVideo(badge);
              }}
              className="w-full sm:flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-blue-500/25"
            >
              <Video className="w-4 h-4 text-cyan-300" />
              <span>Animate into Video (Veo AI)</span>
            </button>
          )}

          <button
            onClick={handleCopyCode}
            className={`w-full sm:w-auto py-3 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 border transition-colors ${
              isLight
                ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" />
                <span>Copied Code</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>Share Badge</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

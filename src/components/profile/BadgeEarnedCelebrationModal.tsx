import React, { useEffect, useRef } from 'react';
import {
  Sparkles,
  Award,
  Video,
  ArrowRight,
  X,
  Compass,
  Layers,
  Crown,
  GraduationCap,
  CheckCircle2,
  Flame,
  MessageSquare,
  Flag,
} from 'lucide-react';
import { DigitalBadge } from '../../types.ts';
import { useTheme } from '../../context/ThemeContext.tsx';

interface BadgeEarnedCelebrationModalProps {
  badge: DigitalBadge | null;
  isOpen: boolean;
  onClose: () => void;
  onViewInProfile?: () => void;
  onAnimateVideo?: (badge: DigitalBadge) => void;
}

export const BadgeEarnedCelebrationModal: React.FC<BadgeEarnedCelebrationModalProps> = ({
  badge,
  isOpen,
  onClose,
  onViewInProfile,
  onAnimateVideo,
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Play a celebratory Web Audio chime fanfare
  useEffect(() => {
    if (!isOpen) return;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);
          gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.6);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + i * 0.12);
          osc.stop(ctx.currentTime + i * 0.12 + 0.65);
        });
      }
    } catch {
      // Audio autoplay policy fallback
    }
  }, [isOpen]);

  // Confetti Particle System
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#f97316'];
    const particles = Array.from({ length: 90 }).map(() => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 100,
      y: canvas.height / 2 - 100,
      vx: (Math.random() - 0.5) * 12,
      vy: Math.random() * -12 - 4,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      opacity: 1,
      gravity: 0.35,
    }));

    let animationFrameId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rotation += p.rotSpeed;
        p.opacity -= 0.007;

        if (p.opacity > 0 && p.y < canvas.height + 50) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.globalAlpha = Math.max(0, p.opacity);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      }

      if (alive) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isOpen]);

  if (!isOpen || !badge) return null;

  const getBadgeIcon = (iconName: string) => {
    const props = { className: 'w-12 h-12' };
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

  return (
    <div
      id="badge-celebration-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300"
      onClick={onClose}
    >
      {/* Canvas Confetti */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-10" />

      <div
        id="badge-celebration-container"
        onClick={(e) => e.stopPropagation()}
        className={`relative z-20 w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl border text-center transition-all animate-in zoom-in-95 duration-300 ${
          isLight
            ? 'bg-white border-amber-200 text-slate-900 shadow-amber-500/15'
            : 'bg-[#12141c] border-amber-500/30 text-white shadow-black/80'
        }`}
      >
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-2 rounded-xl transition-colors ${
            isLight ? 'hover:bg-slate-100 text-slate-400 hover:text-slate-700' : 'hover:bg-white/10 text-white/50 hover:text-white'
          }`}
          aria-label="Close celebration"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Eyebrow */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-amber-500/20 text-amber-500 dark:text-amber-400 border border-amber-500/30 mb-4 animate-bounce">
          <Sparkles className="w-3.5 h-3.5" />
          <span>NEW DIGITAL BADGE UNLOCKED!</span>
        </div>

        {/* Holographic Glowing Crest */}
        <div className="relative mx-auto w-28 h-28 sm:w-32 sm:h-32 my-4">
          <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 opacity-50 blur-2xl animate-pulse" />
          <div className="relative w-full h-full rounded-3xl p-1 bg-gradient-to-br from-amber-400 via-yellow-300 to-orange-500 shadow-2xl flex items-center justify-center">
            <div
              className={`w-full h-full rounded-[22px] flex items-center justify-center relative overflow-hidden ${
                isLight ? 'bg-slate-900 text-amber-400' : 'bg-[#0b0c10] text-amber-400'
              }`}
            >
              {getBadgeIcon(badge.iconName)}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Badge Title & Reward */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-500 border border-amber-500/30">
              {badge.tier} Tier
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/20 text-blue-400 border border-blue-500/30">
              +{badge.xpReward} XP EARNED
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black tracking-tight">{badge.title}</h3>
          <p className={`text-xs max-w-sm mx-auto ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
            {badge.description}
          </p>
        </div>

        {/* Milestone Context Box */}
        {badge.milestoneContext && (
          <div
            className={`mt-4 p-3 rounded-2xl border text-xs text-left ${
              isLight ? 'bg-amber-50/50 border-amber-200 text-amber-900' : 'bg-amber-500/10 border-amber-500/20 text-amber-200'
            }`}
          >
            <span className="font-bold block text-[10px] uppercase opacity-70">Milestone Milestone Accomplished</span>
            <span className="font-semibold">{badge.milestoneContext}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          {onAnimateVideo && (
            <button
              onClick={() => {
                onClose();
                onAnimateVideo(badge);
              }}
              className="flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/25 transition-all"
            >
              <Video className="w-4 h-4 text-cyan-300" />
              <span>Animate into Video (Veo)</span>
            </button>
          )}

          {onViewInProfile && (
            <button
              onClick={() => {
                onClose();
                onViewInProfile();
              }}
              className={`py-3 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 border transition-colors ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                  : 'bg-white/10 hover:bg-white/15 text-white border-white/10'
              }`}
            >
              <span>View in Profile</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

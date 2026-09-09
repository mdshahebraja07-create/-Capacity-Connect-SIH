import React, { useState, useEffect } from 'react';
import { Briefcase, Award, CheckCircle, GraduationCap, ArrowRight, ShieldCheck, Star, Sparkles, Home } from 'lucide-react';
import { usersApi } from '../../lib/api.ts';
import { User } from '../../types.ts';
import { TrainerRatingBadge } from '../ratings/TrainerRatingBadge.tsx';
import { RateTrainerModal } from '../ratings/RateTrainerModal.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';

export const TrainerDirectory: React.FC<{
  onNavigateToCourses: () => void;
  onNavigateHome?: () => void;
}> = ({
  onNavigateToCourses,
  onNavigateHome,
}) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [trainers, setTrainers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [ratingTargetTrainer, setRatingTargetTrainer] = useState<User | null>(null);

  const fetchTrainers = async () => {
    setLoading(true);
    try {
      const res = await usersApi
        .getPublicTrainers()
        .catch(() => usersApi.list({ role: 'TRAINER', status: 'APPROVED' }));
      const list = res.trainers || res.users || [];
      setTrainers(list);
    } catch (err: any) {
      console.warn('Unable to load trainers list:', err?.message || err);
      setTrainers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  return (
    <section
      id="trainer-directory-section"
      className={`py-14 transition-colors duration-200 ${
        isLight ? 'bg-transparent text-slate-900' : 'bg-transparent text-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <div className="flex items-center gap-3 mb-2">
            {onNavigateHome && (
              <button
                id="trainer-dir-home-btn"
                onClick={onNavigateHome}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors border ${
                  isLight
                    ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 shadow-xs'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                }`}
              >
                <Home className="w-3.5 h-3.5 text-blue-500" />
                <span>Home</span>
              </button>
            )}
            <div className="inline-flex items-center gap-1.5">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider font-mono">
                Expert Faculty
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              <span className={`text-xs font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                Enterprise Practitioners
              </span>
            </div>
          </div>
          <h2
            className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
              isLight ? 'text-slate-950' : 'text-white'
            }`}
          >
            Industry-Leading Trainer Directory
          </h2>
          <p
            className={`text-sm sm:text-base mt-2 leading-relaxed max-w-2xl ${
              isLight ? 'text-slate-600' : 'text-white/60'
            }`}
          >
            Every instructor undergoes multi-tier verification of their professional credentials, real-world deployment track record, and verified cohort outcomes.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((n) => (
              <div
                key={n}
                className={`h-64 rounded-3xl animate-pulse ${
                  isLight ? 'bg-slate-200/60' : 'bg-white/5 border border-white/10'
                }`}
              />
            ))}
          </div>
        ) : trainers.length === 0 ? (
          <div
            className={`p-12 rounded-3xl text-center border ${
              isLight
                ? 'bg-white border-slate-200/90 text-slate-600 shadow-sm'
                : 'bg-white/5 border-white/10 text-white/50'
            }`}
          >
            <p className="text-sm font-medium">No approved trainers currently listed.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {trainers.map((trainer) => (
              <div
                key={trainer.id}
                id={`trainer-profile-card-${trainer.id}`}
                className={`p-7 rounded-3xl transition-all duration-200 flex flex-col justify-between group hover:-translate-y-1 border ${
                  isLight
                    ? 'bg-white border-slate-200/90 hover:border-blue-300 shadow-lg shadow-slate-900/5 hover:shadow-xl'
                    : 'bg-white/[0.04] border-white/10 hover:border-white/20 hover:bg-white/[0.08] backdrop-blur-xl shadow-xl'
                }`}
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-blue-500/25 shrink-0">
                      {trainer.fullName ? trainer.fullName[0] : 'T'}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3
                          className={`text-base font-bold truncate ${
                            isLight ? 'text-slate-950 group-hover:text-blue-600' : 'text-white group-hover:text-blue-400'
                          }`}
                        >
                          {trainer.fullName}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                            isLight
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          }`}
                        >
                          <ShieldCheck className="w-3 h-3 text-emerald-500" /> Vetted
                        </span>
                      </div>

                      <div className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : 'text-white/60'}`}>
                        {trainer.organization || 'Capacity Connect Expert'} •{' '}
                        <span className={`font-semibold ${isLight ? 'text-slate-800' : 'text-white/90'}`}>
                          {trainer.yearsExperience || 10}+ Yrs Exp
                        </span>
                      </div>

                      <div className="text-xs text-blue-600 dark:text-blue-400 font-semibold mt-1">
                        {trainer.expertise || 'Cloud Infrastructure & Architecture'}
                      </div>
                    </div>
                  </div>

                  {/* Rating & Performance Score Badge */}
                  <div
                    className={`mt-4 pt-3 border-t ${
                      isLight ? 'border-slate-100' : 'border-white/10'
                    }`}
                  >
                    <TrainerRatingBadge
                      trainerId={trainer.id}
                      trainerName={trainer.fullName}
                      size="md"
                      onRateClick={
                        user ? () => setRatingTargetTrainer(trainer) : undefined
                      }
                    />
                  </div>

                  {trainer.bio && (
                    <p
                      className={`text-xs mt-3.5 leading-relaxed line-clamp-3 ${
                        isLight ? 'text-slate-600' : 'text-white/60'
                      }`}
                    >
                      {trainer.bio}
                    </p>
                  )}

                  {trainer.qualifications && (
                    <div
                      className={`mt-3.5 p-3.5 rounded-2xl text-[11px] border ${
                        isLight
                          ? 'bg-slate-50 border-slate-200/80 text-slate-700'
                          : 'bg-white/5 border-white/10 text-white/80'
                      }`}
                    >
                      <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        Credentials:{' '}
                      </span>
                      {trainer.qualifications}
                    </div>
                  )}
                </div>

                <div
                  className={`mt-6 pt-4 border-t flex items-center justify-between ${
                    isLight ? 'border-slate-100' : 'border-white/10'
                  }`}
                >
                  <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                    Active Courses in Platform
                  </span>
                  <button
                    onClick={onNavigateToCourses}
                    className={`py-2 px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md ${
                      isLight
                        ? 'bg-slate-900 hover:bg-blue-600 text-white shadow-slate-900/10'
                        : 'bg-white text-slate-950 hover:bg-slate-200 shadow-white/10'
                    }`}
                  >
                    <span>View Courses</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal to Rate Trainer */}
        {ratingTargetTrainer && (
          <RateTrainerModal
            trainerId={ratingTargetTrainer.id}
            trainerName={ratingTargetTrainer.fullName}
            isOpen={!!ratingTargetTrainer}
            onClose={() => setRatingTargetTrainer(null)}
            onSuccess={() => fetchTrainers()}
          />
        )}
      </div>
    </section>
  );
};


import React, { useState, useEffect } from 'react';
import { Briefcase, Award, CheckCircle, GraduationCap, ArrowRight, ShieldCheck } from 'lucide-react';
import { usersApi } from '../../lib/api.ts';
import { User } from '../../types.ts';

export const TrainerDirectory: React.FC<{ onNavigateToCourses: () => void }> = ({
  onNavigateToCourses,
}) => {
  const [trainers, setTrainers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
    fetchTrainers();
  }, []);

  return (
    <section id="trainer-directory-section" className="py-12 bg-transparent min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-8">
          <span className="text-xs font-bold text-blue-400 uppercase tracking-wider font-mono">
            Verified Educators & Practitioners
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Industry-Leading Trainer Directory
          </h2>
          <p className="text-xs sm:text-sm text-white/60 mt-2 leading-relaxed">
            Every instructor on Capacity Connect undergoes thorough administrative vetting of their academic credentials, enterprise track record, and practical domain qualifications.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((n) => (
              <div key={n} className="h-60 rounded-3xl bg-white/5 border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : trainers.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl text-center">
            <p className="text-xs text-white/50">No approved trainers currently listed.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {trainers.map((trainer) => (
              <div
                key={trainer.id}
                id={`trainer-profile-card-${trainer.id}`}
                className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/[0.08] backdrop-blur-xl shadow-xl transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xl flex items-center justify-center shadow-lg shadow-blue-600/30 shrink-0">
                      {trainer.fullName ? trainer.fullName[0] : 'T'}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-white truncate">
                          {trainer.fullName}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-md">
                          <ShieldCheck className="w-3 h-3" /> Vetted
                        </span>
                      </div>

                      <div className="text-xs text-white/60 mt-0.5">
                        {trainer.organization || 'Capacity Connect Expert'} •{' '}
                        <span className="font-semibold text-white/90">
                          {trainer.yearsExperience || 10}+ Yrs Exp
                        </span>
                      </div>

                      <div className="text-xs text-blue-300 font-medium mt-1">
                        {trainer.expertise || 'Cloud Infrastructure & Architecture'}
                      </div>
                    </div>
                  </div>

                  {trainer.bio && (
                    <p className="text-xs text-white/60 mt-4 leading-relaxed line-clamp-3">
                      {trainer.bio}
                    </p>
                  )}

                  {trainer.qualifications && (
                    <div className="mt-3.5 p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-white/80">
                      <span className="font-bold text-white">Credentials: </span>
                      {trainer.qualifications}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-white/50">
                    Active Courses in Platform
                  </span>
                  <button
                    onClick={onNavigateToCourses}
                    className="py-2 px-4 rounded-xl bg-white text-slate-950 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-lg shadow-white/10"
                  >
                    View Courses <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

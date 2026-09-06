import React, { useState, useEffect } from 'react';
import { Layers, CheckCircle2, Target, BookOpen, UserCheck, ArrowUpRight } from 'lucide-react';
import { competenciesApi } from '../../lib/api.ts';
import { Competency } from '../../types.ts';
import { useAuth } from '../../context/AuthContext.tsx';

export const CompetencyDirectory: React.FC<{ onNavigateToCourses: () => void }> = ({
  onNavigateToCourses,
}) => {
  const { isAuthenticated, user } = useAuth();
  const [competencies, setCompetencies] = useState<Competency[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchCompetencies = async () => {
    setLoading(true);
    try {
      const res = await competenciesApi.list();
      setCompetencies(res.competencies || []);
    } catch (err) {
      console.error('Failed to load competencies:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompetencies();
  }, []);

  const handleSetTarget = async (compId: string, targetLevel: string) => {
    if (!isAuthenticated || user?.role !== 'TRAINEE') {
      alert('Sign in as a Trainee to configure personal competency target levels.');
      return;
    }

    try {
      await competenciesApi.setTargetLevel(compId, targetLevel);
      setFeedback(`Target level updated to ${targetLevel} in your Gap Analysis!`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      alert('Failed to set target: ' + err.message);
    }
  };

  const categories = Array.from(new Set(competencies.map((c) => c.category)));

  const filtered =
    selectedCategory === 'ALL'
      ? competencies
      : competencies.filter((c) => c.category === selectedCategory);

  return (
    <section id="competency-directory-section" className="py-12 bg-transparent min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-8">
          <span className="text-xs font-bold text-blue-400 uppercase tracking-wider font-mono">
            Standardized Framework
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Capacity Connect Competency Framework
          </h2>
          <p className="text-xs sm:text-sm text-white/60 mt-2 leading-relaxed">
            Our multi-disciplinary taxonomy categorizes technical, leadership, compliance, and operational capabilities to establish standardized training pathways and verifiable mastery levels.
          </p>

          {feedback && (
            <div className="mt-3 p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2 backdrop-blur-md animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all backdrop-blur-md ${
              selectedCategory === 'ALL'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 border border-blue-500/50'
                : 'bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            All Categories ({competencies.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all backdrop-blur-md ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 border border-blue-500/50'
                  : 'bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Competencies Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-44 rounded-3xl bg-white/5 border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((comp) => (
              <div
                key={comp.id}
                id={`competency-card-${comp.id}`}
                className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/[0.08] backdrop-blur-xl shadow-xl transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xs font-bold text-blue-300 bg-blue-500/20 px-2.5 py-1 rounded-lg border border-blue-500/30">
                      {comp.code}
                    </span>
                    <span className="text-xs font-semibold text-white/70 bg-white/10 px-2.5 py-1 rounded-lg border border-white/10">
                      {comp.category}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-white leading-snug">
                    {comp.name}
                  </h3>
                  <p className="text-xs text-white/60 mt-2 leading-relaxed">
                    {comp.description}
                  </p>

                  {/* Mastery progression bar indicator */}
                  <div className="mt-5 pt-3 border-t border-white/10">
                    <div className="text-[10px] font-bold text-white/40 uppercase tracking-wider mb-2 font-mono">
                      Standard Mastery Progression:
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-semibold">
                      <span className="py-1 rounded-lg bg-white/5 border border-white/10 text-white/60">Beginner</span>
                      <span className="py-1 rounded-lg bg-blue-500/20 border border-blue-500/30 text-blue-300">Intermediate</span>
                      <span className="py-1 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-300">Advanced</span>
                      <span className="py-1 rounded-lg bg-purple-500/20 border border-purple-500/30 text-purple-300">Expert</span>
                    </div>
                  </div>
                </div>

                {/* Footer action */}
                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-white/50">
                    <span className="flex items-center gap-1 text-[11px]">
                      <BookOpen className="w-3.5 h-3.5 text-white/40" />
                      {comp.mapped_courses || 1} course
                    </span>
                    <span className="flex items-center gap-1 text-[11px]">
                      <UserCheck className="w-3.5 h-3.5 text-white/40" />
                      {comp.mapped_trainers || 1} trainer
                    </span>
                  </div>

                  {user?.role === 'TRAINEE' ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-white/50">Set Goal:</span>
                      <button
                        onClick={() => handleSetTarget(comp.id, 'ADVANCED')}
                        className="px-2.5 py-1 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 text-[11px] font-semibold transition-colors backdrop-blur-md"
                      >
                        Target Advanced
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={onNavigateToCourses}
                      className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                    >
                      Find Courses <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

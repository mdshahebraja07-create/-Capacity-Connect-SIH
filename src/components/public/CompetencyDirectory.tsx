import React, { useState, useEffect, useRef } from 'react';
import {
  Layers,
  CheckCircle2,
  Target,
  BookOpen,
  UserCheck,
  ArrowUpRight,
  Network,
  LayoutGrid,
  Sparkles,
  Search,
  Filter,
  Home,
} from 'lucide-react';
import { competenciesApi } from '../../lib/api.ts';
import { Competency } from '../../types.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';
import { CompetencyGraph } from './CompetencyGraph.tsx';

export const CompetencyDirectory: React.FC<{
  onNavigateToCourses: () => void;
  onNavigateHome?: () => void;
}> = ({
  onNavigateToCourses,
  onNavigateHome,
}) => {
  const { isAuthenticated, user } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [competencies, setCompetencies] = useState<Competency[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'both' | 'graph' | 'grid'>('both');
  const [highlightedCompId, setHighlightedCompId] = useState<string | null>(null);

  const gridContainerRef = useRef<HTMLDivElement>(null);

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

  const handleGraphNodeSelect = (comp: Competency) => {
    setHighlightedCompId(comp.id);
    if (viewMode === 'both') {
      const el = document.getElementById(`competency-card-${comp.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const categories = Array.from(new Set(competencies.map((c) => c.category)));

  const filtered = competencies.filter((c) => {
    const matchesCat = selectedCategory === 'ALL' || c.category === selectedCategory;
    const matchesSearch =
      !searchFilter.trim() ||
      c.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      c.code.toLowerCase().includes(searchFilter.toLowerCase()) ||
      c.description.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <section
      id="competency-directory-section"
      className={`py-12 min-h-screen transition-colors ${
        isLight ? 'bg-slate-50 text-slate-900' : 'bg-transparent text-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-1">
              {onNavigateHome && (
                <button
                  id="competency-home-btn"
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
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider font-mono">
                  Standardized Framework
                </span>
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-md font-mono ${
                    isLight ? 'bg-blue-100 text-blue-700' : 'bg-blue-500/20 text-blue-300'
                  }`}
                >
                  D3.js Topology
                </span>
              </div>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold mt-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Capacity Connect Competency Framework
            </h2>
            <p className={`text-xs sm:text-sm mt-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
              Our multi-disciplinary taxonomy categorizes technical, leadership, compliance, and operational capabilities to establish standardized training pathways and verifiable mastery levels.
            </p>

            {feedback && (
              <div className="mt-3 p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2 backdrop-blur-md animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}
          </div>

          {/* View Switcher Controls */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl border backdrop-blur-md self-start lg:self-auto shrink-0 shadow-sm">
            <button
              id="view-mode-both-btn"
              onClick={() => setViewMode('both')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                viewMode === 'both'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Full View</span>
            </button>
            <button
              id="view-mode-graph-btn"
              onClick={() => setViewMode('graph')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                viewMode === 'graph'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Graph Only</span>
            </button>
            <button
              id="view-mode-grid-btn"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards Grid</span>
            </button>
          </div>
        </div>

        {/* D3.js Force-Directed Graph Section */}
        {(viewMode === 'both' || viewMode === 'graph') && (
          <div className="mb-10">
            <div className="flex items-center justify-between gap-4 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping inline-block" />
                <h3 className={`text-sm font-bold uppercase tracking-wider font-mono ${isLight ? 'text-slate-800' : 'text-white/80'}`}>
                  Competency Relationship Visualizer
                </h3>
              </div>
              <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                Switch between Force, Radial, or Hierarchy Tree layouts • Reset anytime to initial state
              </span>
            </div>

            {loading ? (
              <div className="h-96 w-full rounded-3xl bg-white/5 border border-white/10 animate-pulse flex items-center justify-center text-xs opacity-50">
                Simulating network physics...
              </div>
            ) : (
              <CompetencyGraph
                competencies={competencies}
                onSelectCompetency={handleGraphNodeSelect}
                onNavigateToCourses={onNavigateToCourses}
              />
            )}
          </div>
        )}

        {/* Directory Grid Section */}
        {(viewMode === 'both' || viewMode === 'grid') && (
          <div ref={gridContainerRef}>
            {/* Category Filters & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory('ALL')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all backdrop-blur-md ${
                    selectedCategory === 'ALL'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 border border-blue-500/50'
                      : isLight
                      ? 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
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
                        : isLight
                        ? 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                        : 'bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Quick Search in Grid */}
              <div className="relative w-full sm:w-60">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Filter directory..."
                  className={`w-full pl-8 pr-3 py-1.5 rounded-xl text-xs outline-none transition-all ${
                    isLight
                      ? 'bg-white border border-slate-300 text-slate-900 focus:border-blue-500 placeholder:text-slate-400'
                      : 'bg-white/5 border border-white/10 text-white focus:border-blue-500 placeholder:text-white/40'
                  }`}
                />
              </div>
            </div>

            {/* Competencies Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className={`h-44 rounded-3xl animate-pulse ${
                      isLight ? 'bg-slate-200/80 border border-slate-300' : 'bg-white/5 border border-white/10'
                    }`}
                  />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div
                className={`p-12 text-center rounded-3xl border ${
                  isLight ? 'bg-white border-slate-200 text-slate-500' : 'bg-white/5 border-white/10 text-white/60'
                }`}
              >
                No competencies found matching your selection.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filtered.map((comp) => {
                  const isHighlighted = highlightedCompId === comp.id;
                  return (
                    <div
                      key={comp.id}
                      id={`competency-card-${comp.id}`}
                      className={`p-6 rounded-3xl border backdrop-blur-xl shadow-xl transition-all flex flex-col justify-between ${
                        isHighlighted
                          ? 'ring-2 ring-blue-500 border-blue-500/80 scale-[1.01]'
                          : isLight
                          ? 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-2xl'
                          : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/[0.08]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
                              isLight
                                ? 'text-blue-700 bg-blue-50 border-blue-200'
                                : 'text-blue-300 bg-blue-500/20 border-blue-500/30'
                            }`}
                          >
                            {comp.code}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                              isLight
                                ? 'text-slate-700 bg-slate-100 border-slate-200'
                                : 'text-white/70 bg-white/10 border-white/10'
                            }`}
                          >
                            {comp.category}
                          </span>
                        </div>

                        <h3 className={`text-base font-semibold leading-snug ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          {comp.name}
                        </h3>
                        <p className={`text-xs mt-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
                          {comp.description}
                        </p>

                        {/* Mastery progression bar indicator */}
                        <div className={`mt-5 pt-3 border-t ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
                          <div
                            className={`text-[10px] font-bold uppercase tracking-wider mb-2 font-mono ${
                              isLight ? 'text-slate-400' : 'text-white/40'
                            }`}
                          >
                            Standard Mastery Progression:
                          </div>
                          <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-semibold">
                            <span
                              className={`py-1 rounded-lg border ${
                                isLight
                                  ? 'bg-slate-100 border-slate-200 text-slate-600'
                                  : 'bg-white/5 border border-white/10 text-white/60'
                              }`}
                            >
                              Beginner
                            </span>
                            <span
                              className={`py-1 rounded-lg border ${
                                isLight
                                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                                  : 'bg-blue-500/20 border border-blue-500/30 text-blue-300'
                              }`}
                            >
                              Intermediate
                            </span>
                            <span
                              className={`py-1 rounded-lg border ${
                                isLight
                                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                                  : 'bg-indigo-500/20 border border-indigo-500/30 text-indigo-300'
                              }`}
                            >
                              Advanced
                            </span>
                            <span
                              className={`py-1 rounded-lg border ${
                                isLight
                                  ? 'bg-purple-50 border-purple-200 text-purple-700'
                                  : 'bg-purple-500/20 border border-purple-500/30 text-purple-300'
                              }`}
                            >
                              Expert
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Footer action */}
                      <div className={`mt-5 pt-4 border-t flex items-center justify-between ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
                        <div className={`flex items-center gap-3 text-xs ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                          <span className="flex items-center gap-1 text-[11px]">
                            <BookOpen className="w-3.5 h-3.5 opacity-60" />
                            {comp.mapped_courses || 1} course
                          </span>
                          <span className="flex items-center gap-1 text-[11px]">
                            <UserCheck className="w-3.5 h-3.5 opacity-60" />
                            {comp.mapped_trainers || 1} trainer
                          </span>
                        </div>

                        {user?.role === 'TRAINEE' ? (
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>Set Goal:</span>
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
                            className="text-xs font-semibold text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 transition-colors"
                          >
                            Find Courses <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};


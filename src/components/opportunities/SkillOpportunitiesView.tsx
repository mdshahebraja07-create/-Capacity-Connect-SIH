import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  CheckCircle2,
  TrendingUp,
  MapPin,
  DollarSign,
  Building2,
  Filter,
  Plus,
  BookOpen,
  ArrowUpRight,
  Sparkles,
  Search,
} from 'lucide-react';
import { OpportunityItem, User } from '../../types.ts';
import { opportunitiesApi } from '../../lib/api.ts';
import { useTheme } from '../../context/ThemeContext.tsx';

interface SkillOpportunitiesViewProps {
  currentUser: User | null;
  onNavigateToCourse?: (courseId?: string) => void;
}

export const SkillOpportunitiesView: React.FC<SkillOpportunitiesViewProps> = ({
  currentUser,
  onNavigateToCourse,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [applicationSuccess, setApplicationSuccess] = useState<string | null>(null);

  // Admin New Opportunity Modal State
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newLocation, setNewLocation] = useState('Remote');
  const [newSalary, setNewSalary] = useState('$130,000 - $170,000');
  const [newDesc, setNewDesc] = useState('');
  const [newWorkplace, setNewWorkplace] = useState<'REMOTE' | 'HYBRID' | 'ONSITE'>('REMOTE');
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);

  const fetchOpportunities = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await opportunitiesApi.list();
      setOpportunities(res.opportunities || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch opportunities.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const handleApply = async (oppId: string) => {
    if (!currentUser) {
      setError('Please log in to apply with your competency profile.');
      return;
    }

    setApplyingId(oppId);
    setError(null);

    try {
      const res = await opportunitiesApi.apply(oppId);
      setApplicationSuccess(res.message);
      setOpportunities((prev) =>
        prev.map((o) =>
          o.id === oppId
            ? { ...o, isApplied: true, applicantCount: (o.applicantCount || 0) + 1 }
            : o
        )
      );
      setTimeout(() => setApplicationSuccess(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to submit application.');
    } finally {
      setApplyingId(null);
    }
  };

  const handleCreateOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCompany.trim() || !newDesc.trim()) return;

    setIsSubmittingNew(true);
    try {
      await opportunitiesApi.create({
        title: newTitle.trim(),
        company: newCompany.trim(),
        location: newLocation,
        salaryRange: newSalary,
        workplaceType: newWorkplace,
        description: newDesc.trim(),
        requiredCompetencies: [
          { name: 'Cloud Native Architecture', category: 'Infrastructure', minimumLevel: 'INTERMEDIATE' },
          { name: 'RESTful API Design', category: 'Backend Systems', minimumLevel: 'ADVANCED' },
        ],
      });

      setIsAdminModalOpen(false);
      setNewTitle('');
      setNewCompany('');
      setNewDesc('');
      fetchOpportunities();
    } catch (err: any) {
      setError(err.message || 'Failed to create opportunity.');
    } finally {
      setIsSubmittingNew(false);
    }
  };

  const filteredOpportunities = opportunities.filter((opp) => {
    const matchesFilter =
      filterType === 'ALL' ||
      opp.workplaceType === filterType ||
      (filterType === 'HIGH_MATCH' && opp.matchScore >= 70);

    const matchesSearch =
      opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div id="skill-opportunities-container" className="space-y-6">
      {/* Header Banner */}
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl border transition-colors ${
          isDark
            ? 'bg-gradient-to-r from-amber-500/15 via-[#131722] to-[#131722] border-amber-500/30'
            : 'bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-slate-50 border-amber-500/20'
        }`}
      >
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-amber-500 dark:text-amber-400 flex items-center gap-1.5 font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            Skill-Based Talent Placement
          </span>
          <h1 className={`text-2xl font-black transition-colors ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Opportunity & Career Matching
          </h1>
          <p className={`text-xs mt-1 max-w-2xl leading-relaxed transition-colors ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Real industry openings and technical projects ranked dynamically by your verified competencies. Apply instantly with your tamper-evident Digital Passport.
          </p>
        </div>

        {currentUser?.role === 'ADMIN' && (
          <button
            onClick={() => setIsAdminModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Post Opportunity (Admin)
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {['ALL', 'HIGH_MATCH', 'REMOTE', 'HYBRID'].map((f) => (
            <button
              key={f}
              onClick={() => setFilterType(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                filterType === f
                  ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                  : isDark
                  ? 'border-white/10 bg-[#131722] text-slate-200 hover:border-white/20 hover:text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {f === 'ALL'
                ? 'All Opportunities'
                : f === 'HIGH_MATCH'
                ? '⭐ High Match (70%+)'
                : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-400' : 'text-slate-400'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roles, companies, tech..."
            className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-xl focus:ring-2 focus:ring-amber-500 outline-none border transition ${
              isDark
                ? 'bg-[#131722] border-white/10 text-white placeholder:text-white/40'
                : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'
            }`}
          />
        </div>
      </div>

      {/* Notifications */}
      {applicationSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700/50 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-500" />
          <span>{applicationSuccess}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 text-rose-800 dark:text-rose-200 text-xs">
          {error}
        </div>
      )}

      {/* Opportunity Cards List */}
      {isLoading ? (
        <div className={`text-center py-12 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Analyzing verified competencies and calculating match scores...
        </div>
      ) : filteredOpportunities.length === 0 ? (
        <div
          className={`text-center py-12 rounded-2xl border text-xs ${
            isDark
              ? 'bg-[#131722] border-white/10 text-slate-300'
              : 'bg-white border-slate-200 text-slate-500'
          }`}
        >
          No opportunities match your filter criteria. Try adjusting your search query.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredOpportunities.map((opp) => (
            <div
              key={opp.id}
              className={`p-5 rounded-2xl border shadow-sm transition ${
                isDark
                  ? 'bg-[#131722] border-white/10 hover:border-white/20'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`text-base font-bold transition-colors ${
                        isDark ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {opp.title}
                    </h3>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        isDark
                          ? 'bg-white/10 text-slate-200 border-white/10'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {opp.type.replace('_', ' ')}
                    </span>
                  </div>

                  <div className={`flex flex-wrap items-center gap-3 text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    <span className={`flex items-center gap-1 font-semibold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                      <Building2 className={`w-3.5 h-3.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                      {opp.company}
                    </span>
                    <span className={isDark ? 'text-white/25' : 'text-slate-300'}>•</span>
                    <span className={`flex items-center gap-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      <MapPin className={`w-3.5 h-3.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                      {opp.location} ({opp.workplaceType.toLowerCase()})
                    </span>
                    <span className={isDark ? 'text-white/25' : 'text-slate-300'}>•</span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <DollarSign className="w-3.5 h-3.5" />
                      {opp.salaryRange}
                    </span>
                  </div>
                </div>

                {/* Match Score Indicator */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="text-right">
                    <p className={`text-[10px] uppercase font-bold tracking-wider ${isDark ? 'text-white/50' : 'text-slate-400'}`}>
                      Competency Match
                    </p>
                    <p
                      className={`text-xl font-black ${
                        opp.matchScore >= 80
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : opp.matchScore >= 60
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      {opp.matchScore}%
                    </p>
                  </div>

                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm ${
                      opp.matchScore >= 80
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border dark:border-emerald-500/20'
                        : opp.matchScore >= 60
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 dark:border dark:border-amber-500/20'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:border dark:border-blue-500/20'
                    }`}
                  >
                    {opp.matchScore >= 80 ? '🎯' : '📈'}
                  </div>
                </div>
              </div>

              <p className={`text-xs leading-relaxed mb-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                {opp.description}
              </p>

              {/* Skills Analysis */}
              <div
                className={`grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl border mb-4 text-xs ${
                  isDark
                    ? 'bg-black/30 border-white/10'
                    : 'bg-slate-50 border-slate-200/70'
                }`}
              >
                <div>
                  <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-1.5 flex items-center gap-1 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Verified Skills Matched:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {opp.skillsPossessed?.map((sk, idx) => (
                      <span
                        key={idx}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                          isDark
                            ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/25'
                            : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-1.5 flex items-center gap-1 font-mono">
                    <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
                    Recommended Growth Focus:
                  </p>
                  {opp.skillsToAcquire && opp.skillsToAcquire.length > 0 ? (
                    <div className="space-y-1">
                      {opp.skillsToAcquire.map((gap, gIdx) => (
                        <div
                          key={gIdx}
                          className={`flex items-center justify-between text-[11px] ${
                            isDark ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          <span>{gap.name} (Need: {gap.requiredLevel})</span>
                          {gap.suggestedCourseTitle && (
                            <button
                              onClick={() => onNavigateToCourse?.()}
                              className="text-[10px] font-bold text-amber-500 dark:text-amber-400 hover:underline flex items-center gap-0.5"
                            >
                              <BookOpen className="w-3 h-3" />
                              View Course
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      All required competencies meet or exceed job criteria!
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div
                className={`flex items-center justify-between pt-2 border-t text-xs ${
                  isDark ? 'border-white/10 text-slate-400' : 'border-slate-100 text-slate-400'
                }`}
              >
                <span className="text-[11px]">
                  {opp.applicantCount || 0} applicants • Posted {opp.postedAt}
                </span>

                <div className="flex items-center gap-3">
                  {opp.isApplied ? (
                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-700/50">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Application Submitted
                    </span>
                  ) : (
                    <button
                      onClick={() => handleApply(opp.id)}
                      disabled={applyingId === opp.id}
                      className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
                    >
                      <span>{applyingId === opp.id ? 'Submitting...' : 'Apply with Competency Passport'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admin Post Opportunity Modal */}
      {isAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <form
            onSubmit={handleCreateOpportunity}
            className={`w-full max-w-lg border rounded-2xl shadow-2xl p-6 space-y-4 ${
              isDark
                ? 'bg-[#151926] border-white/15 text-white'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Post New Opportunity (Platform Admin)
            </h3>

            <div>
              <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                Job Title *
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Lead Systems Reliability Engineer"
                className={`w-full px-3 py-2 text-xs rounded-xl outline-none border transition ${
                  isDark
                    ? 'bg-black/30 border-white/15 text-white placeholder:text-white/40'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="e.g. Stripe Distributed"
                  className={`w-full px-3 py-2 text-xs rounded-xl outline-none border transition ${
                    isDark
                      ? 'bg-black/30 border-white/15 text-white placeholder:text-white/40'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  Workplace Model
                </label>
                <select
                  value={newWorkplace}
                  onChange={(e) => setNewWorkplace(e.target.value as any)}
                  className={`w-full px-3 py-2 text-xs rounded-xl outline-none border transition ${
                    isDark
                      ? 'bg-[#131722] border-white/15 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="REMOTE">Remote</option>
                  <option value="HYBRID">Hybrid</option>
                  <option value="ONSITE">On-Site</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  Location
                </label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g. San Francisco / Remote"
                  className={`w-full px-3 py-2 text-xs rounded-xl outline-none border transition ${
                    isDark
                      ? 'bg-black/30 border-white/15 text-white placeholder:text-white/40'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  Salary Range
                </label>
                <input
                  type="text"
                  value={newSalary}
                  onChange={(e) => setNewSalary(e.target.value)}
                  placeholder="e.g. $140,000 - $180,000"
                  className={`w-full px-3 py-2 text-xs rounded-xl outline-none border transition ${
                    isDark
                      ? 'bg-black/30 border-white/15 text-white placeholder:text-white/40'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                Role Description *
              </label>
              <textarea
                rows={3}
                required
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Describe key duties and architectural focus..."
                className={`w-full px-3 py-2 text-xs rounded-xl outline-none border transition ${
                  isDark
                    ? 'bg-black/30 border-white/15 text-white placeholder:text-white/40'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            <div className={`flex items-center justify-end gap-2 pt-2 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
              <button
                type="button"
                onClick={() => setIsAdminModalOpen(false)}
                className={`px-4 py-2 text-xs font-semibold transition ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-800'}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingNew}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition disabled:opacity-50"
              >
                {isSubmittingNew ? 'Publishing...' : 'Publish Opportunity'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

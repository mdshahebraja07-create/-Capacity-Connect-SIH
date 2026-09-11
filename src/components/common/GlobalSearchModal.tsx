import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  BookOpen,
  Target,
  Briefcase,
  Users,
  Award,
  ArrowRight,
  X,
  Sparkles,
  Command,
} from 'lucide-react';
import { coursesApi, competenciesApi, opportunitiesApi } from '../../lib/api.ts';

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'COURSE' | 'COMPETENCY' | 'OPPORTUNITY' | 'TRAINER' | 'ASSESSMENT';
  badge?: string;
  actionView: string;
  extraData?: any;
}

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string, targetId?: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [items, setItems] = useState<SearchResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load searchable data pool on mount or open
  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();

    const loadSearchData = async () => {
      setIsLoading(true);
      try {
        const [courseRes, compRes, oppRes] = await Promise.all([
          coursesApi.list(),
          competenciesApi.list(),
          opportunitiesApi.list().catch(() => ({ opportunities: [] })),
        ]);

        const searchPool: SearchResultItem[] = [];

        // Add Courses
        (courseRes.courses || []).forEach((c) => {
          searchPool.push({
            id: c.id,
            title: c.title,
            subtitle: `${c.category} • ${c.level} • ${c.duration || '6 Weeks'}`,
            category: 'COURSE',
            badge: 'Course',
            actionView: 'courses',
          });
        });

        // Add Competencies
        (compRes.competencies || []).forEach((comp) => {
          searchPool.push({
            id: comp.id,
            title: comp.name,
            subtitle: `${comp.category} • Target: ${comp.target_level || 'INTERMEDIATE'}`,
            category: 'COMPETENCY',
            badge: 'Skill Competency',
            actionView: 'competencies',
          });
        });

        // Add Opportunities
        (oppRes.opportunities || []).forEach((opp) => {
          searchPool.push({
            id: opp.id,
            title: opp.title,
            subtitle: `${opp.company} • ${opp.location} • ${opp.salaryRange}`,
            category: 'OPPORTUNITY',
            badge: `${opp.matchScore}% Match`,
            actionView: 'opportunities',
          });
        });

        // Add Trainers
        searchPool.push({
          id: 'tr_1',
          title: 'Dr. Aris Thorne',
          subtitle: 'Distributed Systems & Cloud Architecture Expert • Former AWS Principal',
          category: 'TRAINER',
          badge: 'Staff Mentor',
          actionView: 'trainers',
        });
        searchPool.push({
          id: 'tr_2',
          title: 'Elena Rostova',
          subtitle: 'DevOps & Site Reliability Engineering Lead • Kubernetes Contributor',
          category: 'TRAINER',
          badge: 'Principal Trainer',
          actionView: 'trainers',
        });

        // Add Assessments
        searchPool.push({
          id: 'ass_smart_1',
          title: 'Cloud Architecture Technical Diagnostic',
          subtitle: 'Timed MCQ, True/False & Fill-in-the-blank assessment • 15 Mins',
          category: 'ASSESSMENT',
          badge: 'Smart Test',
          actionView: 'dashboard',
        });

        setItems(searchPool);
      } catch (err) {
        console.error('Failed to prime search index:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadSearchData();
  }, [isOpen]);

  // Keyboard shortcut listener (Esc to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const filteredItems = items.filter((item) => {
    const matchesCat = activeCategory === 'ALL' || item.category === activeCategory;
    const matchesQuery =
      query.trim() === '' ||
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleSelect = (item: SearchResultItem) => {
    onClose();
    onNavigate(item.actionView, item.id);
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'COURSE':
        return <BookOpen className="w-4 h-4 text-blue-500" />;
      case 'COMPETENCY':
        return <Target className="w-4 h-4 text-emerald-500" />;
      case 'OPPORTUNITY':
        return <Briefcase className="w-4 h-4 text-amber-500" />;
      case 'TRAINER':
        return <Users className="w-4 h-4 text-purple-500" />;
      case 'ASSESSMENT':
        return <Award className="w-4 h-4 text-rose-500" />;
      default:
        return <Sparkles className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div id="global-search-backdrop" className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div
        id="global-search-dialog"
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Search Bar Input */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 gap-3">
          <Search className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, skills, opportunities, mentors, or tests..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none"
          />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
              ESC
            </span>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 overflow-x-auto text-xs">
          {[
            { key: 'ALL', label: 'All Results' },
            { key: 'COURSE', label: 'Courses' },
            { key: 'COMPETENCY', label: 'Competencies' },
            { key: 'OPPORTUNITY', label: 'Opportunities' },
            { key: 'TRAINER', label: 'Trainers' },
            { key: 'ASSESSMENT', label: 'Assessments' },
          ].map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition ${
                activeCategory === cat.key
                  ? 'bg-amber-600 text-white font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-750'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results Stream */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {isLoading ? (
            <div className="text-center py-8 text-xs text-slate-400">
              Indexing platform database...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No matching records found for "{query}".
            </div>
          ) : (
            filteredItems.map((item) => (
              <button
                key={`${item.category}_${item.id}`}
                onClick={() => handleSelect(item)}
                className="w-full text-left p-3 rounded-xl flex items-center justify-between gap-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition group"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                    {getCategoryIcon(item.category)}
                  </div>
                  <div className="truncate">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {item.title}
                      </span>
                      {item.badge && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-400 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all flex-shrink-0" />
              </button>
            ))
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-850 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Tip: Press <kbd className="font-mono bg-white dark:bg-slate-800 px-1 py-0.5 rounded border">Ctrl</kbd> + <kbd className="font-mono bg-white dark:bg-slate-800 px-1 py-0.5 rounded border">K</kbd> to open anytime</span>
          <span>{filteredItems.length} results</span>
        </div>
      </div>
    </div>
  );
};

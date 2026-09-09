import React, { useState, useEffect } from 'react';
import {
  Search,
  BookOpen,
  Clock,
  Layers,
  User,
  CheckCircle,
  Award,
  ChevronRight,
  Filter,
  X,
  PlayCircle,
  Sparkles,
  Home,
} from 'lucide-react';
import { coursesApi } from '../../lib/api.ts';
import { Course } from '../../types.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';

interface CourseCatalogProps {
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onNavigateToPlayer?: (courseId: string) => void;
  onNavigateHome?: () => void;
}

export const CourseCatalog: React.FC<CourseCatalogProps> = ({ onOpenAuth, onNavigateToPlayer, onNavigateHome }) => {
  const { user, isAuthenticated } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');

  // Selected course for preview modal
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollSuccess, setEnrollSuccess] = useState<string | null>(null);
  const [enrollError, setEnrollError] = useState<string | null>(null);

  const categories = [
    'ALL',
    'Technical',
    'DevOps',
    'Compliance',
    'Leadership',
    'Digital Literacy',
  ];

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await coursesApi.list({
        search: search.trim() || undefined,
        category: selectedCategory !== 'ALL' ? selectedCategory : undefined,
        difficulty: selectedDifficulty !== 'ALL' ? selectedDifficulty : undefined,
      });
      setCourses(res.courses || []);
    } catch (err) {
      console.error('Failed to load courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCourses();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, selectedCategory, selectedDifficulty]);

  const handleOpenPreview = async (courseId: string) => {
    try {
      const res = await coursesApi.getById(courseId);
      setPreviewCourse(res.course);
      setEnrollSuccess(null);
      setEnrollError(null);
    } catch (err: any) {
      alert('Failed to load course details: ' + err.message);
    }
  };

  const handleEnroll = async (courseId: string) => {
    if (!isAuthenticated) {
      onOpenAuth('login');
      return;
    }

    if (user?.role !== 'TRAINEE') {
      setEnrollError('Only Trainee accounts can enroll in training courses.');
      return;
    }

    setEnrolling(true);
    setEnrollError(null);
    try {
      await coursesApi.enroll(courseId);
      setEnrollSuccess('Enrolled successfully! You can now start learning this course.');
      // Refresh preview to reflect new enrollment
      const res = await coursesApi.getById(courseId);
      setPreviewCourse(res.course);
    } catch (err: any) {
      setEnrollError(err.message || 'Enrollment failed.');
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <section
      id="course-catalog-section"
      className={`py-14 min-h-screen transition-colors duration-200 ${
        isLight ? 'bg-transparent text-slate-900' : 'bg-transparent text-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                {onNavigateHome && (
                  <button
                    id="catalog-home-btn"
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
                    Curriculum & Pathways
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  <span className="text-xs font-medium text-slate-500 dark:text-white/50">Verified Skills</span>
                </div>
              </div>
              <h2
                className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}
              >
                Accredited Skill Programs & Courses
              </h2>
              <p
                className={`text-sm sm:text-base mt-2 max-w-2xl leading-relaxed ${
                  isLight ? 'text-slate-600' : 'text-white/60'
                }`}
              >
                Master enterprise competencies with structured syllabus modules, hands-on capstones, peer doubt forums, and verifiable digital credentials.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80 shrink-0">
              <Search
                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                  isLight ? 'text-slate-400' : 'text-white/40'
                }`}
              />
              <input
                id="catalog-search-input"
                type="text"
                placeholder="Search courses, skills, topics..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm transition-all focus:outline-none focus:ring-2 backdrop-blur-md shadow-xs ${
                  isLight
                    ? 'bg-white border border-slate-200/90 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500/20'
                    : 'bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:border-blue-500/60 focus:ring-blue-500/40'
                }`}
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-6">
            <div
              className={`flex items-center gap-1.5 text-xs font-bold mr-2 font-mono uppercase tracking-wider ${
                isLight ? 'text-slate-500' : 'text-white/50'
              }`}
            >
              <Filter className="w-3.5 h-3.5" /> Filter:
            </div>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 border border-blue-500'
                    : isLight
                    ? 'bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-950 border border-slate-200/90 shadow-2xs'
                    : 'bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}

            <div className="ml-auto flex items-center gap-2">
              <span className={`text-xs font-medium ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                Level:
              </span>
              <select
                id="catalog-difficulty-select"
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className={`text-xs rounded-xl px-3 py-1.5 font-medium transition-all focus:outline-none focus:ring-2 ${
                  isLight
                    ? 'bg-white border border-slate-200/90 text-slate-800 shadow-2xs focus:border-blue-500 focus:ring-blue-500/20'
                    : 'bg-white/5 border border-white/10 text-white/90 focus:border-blue-500/60'
                }`}
              >
                <option value="ALL" className={isLight ? 'bg-white text-slate-900' : 'bg-[#0c0d12] text-white'}>
                  All Levels
                </option>
                <option value="BEGINNER" className={isLight ? 'bg-white text-slate-900' : 'bg-[#0c0d12] text-white'}>
                  Beginner
                </option>
                <option value="INTERMEDIATE" className={isLight ? 'bg-white text-slate-900' : 'bg-[#0c0d12] text-white'}>
                  Intermediate
                </option>
                <option value="ADVANCED" className={isLight ? 'bg-white text-slate-900' : 'bg-[#0c0d12] text-white'}>
                  Advanced
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Course Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-88 rounded-3xl animate-pulse p-4 ${
                  isLight ? 'bg-slate-200/60' : 'bg-white/5 border border-white/10'
                }`}
              />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div
            className={`p-14 text-center rounded-3xl border ${
              isLight
                ? 'bg-white border-slate-200/90 text-slate-700 shadow-sm'
                : 'bg-white/5 border-white/10 text-white'
            }`}
          >
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <h3 className="text-base font-bold">No courses found matching your criteria</h3>
            <p className="text-xs opacity-60 mt-1">
              Try adjusting your keywords or clearing the category and difficulty filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                id={`course-card-${course.id}`}
                className={`flex flex-col rounded-3xl overflow-hidden shadow-lg transition-all duration-200 group hover:-translate-y-1.5 border ${
                  isLight
                    ? 'bg-white border-slate-200/90 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/10'
                    : 'bg-white/[0.04] border-white/10 hover:border-white/20 hover:bg-white/[0.08] backdrop-blur-xl hover:shadow-2xl hover:shadow-black/40'
                }`}
              >
                {/* Thumbnail */}
                <div className="relative h-48 w-full bg-slate-900/60 overflow-hidden">
                  <img
                    src={
                      course.thumbnail_url ||
                      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80'
                    }
                    alt={course.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
                  <div className="absolute top-3.5 left-3.5 flex gap-2">
                    <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-black/75 text-white backdrop-blur-md border border-white/15 shadow-xs">
                      {course.category}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold backdrop-blur-md border shadow-xs ${
                        course.difficulty === 'BEGINNER'
                          ? 'bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
                          : course.difficulty === 'ADVANCED'
                          ? 'bg-purple-500/30 text-purple-300 border-purple-500/40'
                          : 'bg-blue-500/30 text-blue-300 border-blue-500/40'
                      }`}
                    >
                      {course.difficulty}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3
                      className={`text-lg font-bold leading-snug transition-colors line-clamp-2 ${
                        isLight ? 'text-slate-900 group-hover:text-blue-600' : 'text-white group-hover:text-blue-400'
                      }`}
                    >
                      {course.title}
                    </h3>
                    <p
                      className={`text-xs mt-2 line-clamp-2 leading-relaxed ${
                        isLight ? 'text-slate-600' : 'text-white/60'
                      }`}
                    >
                      {course.description}
                    </p>
                  </div>

                  <div
                    className={`mt-5 pt-4 border-t ${
                      isLight ? 'border-slate-100' : 'border-white/10'
                    }`}
                  >
                    {/* Trainer & Meta info */}
                    <div
                      className={`flex items-center justify-between text-xs mb-3.5 ${
                        isLight ? 'text-slate-500' : 'text-white/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] ${
                            isLight
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-white/10 text-white border border-white/15'
                          }`}
                        >
                          {course.trainer_name ? course.trainer_name[0] : 'T'}
                        </div>
                        <span
                          className={`font-semibold truncate max-w-[120px] ${
                            isLight ? 'text-slate-800' : 'text-white/80'
                          }`}
                        >
                          {course.trainer_name || 'Expert Trainer'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 font-mono">
                        <span className="flex items-center gap-1 text-[11px]">
                          <Clock className="w-3.5 h-3.5 opacity-60" />
                          {course.duration || '4w'}
                        </span>
                        <span className="flex items-center gap-1 text-[11px]">
                          <BookOpen className="w-3.5 h-3.5 opacity-60" />
                          {course.module_count || 0} mods
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenPreview(course.id)}
                      className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all duration-200 group-hover:shadow-md ${
                        isLight
                          ? 'bg-slate-900 hover:bg-blue-600 text-white shadow-slate-900/10'
                          : 'bg-white text-slate-950 hover:bg-slate-200 shadow-white/10'
                      }`}
                    >
                      <span>View Curriculum & Enroll</span>
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Course Detail / Curriculum Modal */}
      {previewCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
          <div
            className={`relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border my-8 transition-all animate-in fade-in zoom-in-95 ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900 shadow-slate-900/25'
                : 'bg-[#0c0d12]/95 border-white/15 text-white shadow-black/60'
            }`}
          >
            <button
              onClick={() => setPreviewCourse(null)}
              className={`absolute top-5 right-5 p-2 rounded-xl transition-colors ${
                isLight ? 'text-slate-400 hover:text-slate-900 hover:bg-slate-100' : 'text-white/50 hover:text-white hover:bg-white/10'
              }`}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header info */}
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-blue-500/20 text-blue-600 dark:text-blue-300 border border-blue-500/30">
                {previewCourse.category}
              </span>
              <span
                className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                  isLight
                    ? 'bg-slate-100 text-slate-700 border-slate-200'
                    : 'bg-white/10 text-white/80 border-white/10'
                }`}
              >
                {previewCourse.difficulty}
              </span>
              <span className={`text-xs ml-auto flex items-center gap-1 font-mono ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                <Clock className="w-3.5 h-3.5" /> {previewCourse.duration}
              </span>
            </div>

            <h2 className={`text-2xl font-black leading-tight ${isLight ? 'text-slate-950' : 'text-white'}`}>
              {previewCourse.title}
            </h2>
            <p className={`text-xs sm:text-sm mt-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
              {previewCourse.description}
            </p>

            {/* Trainer card */}
            <div
              className={`mt-5 p-4 rounded-2xl border flex items-center justify-between ${
                isLight ? 'bg-slate-50 border-slate-200/90' : 'bg-white/5 border-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-blue-500/20">
                  {previewCourse.trainer_name ? previewCourse.trainer_name[0] : 'T'}
                </div>
                <div>
                  <div className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {previewCourse.trainer_name}
                  </div>
                  <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                    {previewCourse.trainer_expertise || 'Senior Technical Trainer'}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-xs font-bold font-mono ${isLight ? 'text-slate-900' : 'text-white/90'}`}>
                  {previewCourse.trainer_experience || 10}+ Years
                </div>
                <div className={`text-[10px] ${isLight ? 'text-slate-400' : 'text-white/40'}`}>Experience</div>
              </div>
            </div>

            {/* Mapped Competencies */}
            {previewCourse.competencies && previewCourse.competencies.length > 0 && (
              <div className="mt-5">
                <h4
                  className={`text-xs font-bold uppercase tracking-wider mb-2 font-mono ${
                    isLight ? 'text-slate-500' : 'text-white/70'
                  }`}
                >
                  Mapped Competencies:
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {previewCourse.competencies.map((comp) => (
                    <span
                      key={comp.id}
                      className="px-2.5 py-1 rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30 text-xs font-semibold"
                    >
                      {comp.name} ({comp.code})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Modules List */}
            <div className="mt-5">
              <h4
                className={`text-xs font-bold uppercase tracking-wider mb-2 font-mono ${
                  isLight ? 'text-slate-500' : 'text-white/70'
                }`}
              >
                Course Curriculum ({previewCourse.modules?.length || 0} Modules):
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {previewCourse.modules && previewCourse.modules.length > 0 ? (
                  previewCourse.modules.map((mod, idx) => (
                    <div
                      key={mod.id}
                      className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                        isLight
                          ? 'bg-slate-50/80 border-slate-200/80 hover:bg-slate-100'
                          : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-[10px] shrink-0 ${
                            isLight
                              ? 'bg-white text-slate-800 border border-slate-200 shadow-2xs'
                              : 'bg-white/10 text-white border border-white/15'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div>
                          <div className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            {mod.title}
                          </div>
                          <div className={`text-[11px] line-clamp-1 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                            {mod.description || 'Structured learning module and activities.'}
                          </div>
                        </div>
                      </div>
                      <span className={`text-[11px] whitespace-nowrap font-mono ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                        {mod.duration_minutes} min
                      </span>
                    </div>
                  ))
                ) : (
                  <div
                    className={`text-xs p-3 rounded-xl border ${
                      isLight ? 'bg-slate-50 text-slate-500 border-slate-200' : 'bg-white/5 text-white/40 border-white/10'
                    }`}
                  >
                    Modules being finalized by trainer.
                  </div>
                )}
              </div>
            </div>

            {/* Status & Feedback alerts */}
            {enrollSuccess && (
              <div className="mt-4 p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-500" />
                <span>{enrollSuccess}</span>
              </div>
            )}

            {enrollError && (
              <div className="mt-4 p-3.5 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                {enrollError}
              </div>
            )}

            {/* Action Buttons */}
            <div
              className={`mt-6 pt-5 border-t flex items-center justify-between ${
                isLight ? 'border-slate-200' : 'border-white/10'
              }`}
            >
              {previewCourse.enrollment ? (
                <div className="flex items-center gap-3 w-full justify-between">
                  <div className="text-xs">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">Already Enrolled</span>
                    <span className={`ml-2 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                      ({previewCourse.enrollment.progress}% complete)
                    </span>
                  </div>
                  {onNavigateToPlayer && (
                    <button
                      onClick={() => {
                        setPreviewCourse(null);
                        onNavigateToPlayer(previewCourse.id);
                      }}
                      className="py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 transition-colors shadow-lg shadow-blue-600/30"
                    >
                      <PlayCircle className="w-4 h-4" />
                      Open Course Player
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between w-full">
                  <div className={`text-xs ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                    Self-paced verified certificate on completion.
                  </div>
                  <button
                    id="catalog-enroll-submit-btn"
                    onClick={() => handleEnroll(previewCourse.id)}
                    disabled={enrolling}
                    className={`py-2.5 px-6 rounded-xl text-xs font-bold transition-all shadow-lg disabled:opacity-50 ${
                      isLight
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25'
                        : 'bg-white text-slate-950 hover:bg-slate-200 shadow-white/10'
                    }`}
                  >
                    {enrolling
                      ? 'Enrolling...'
                      : isAuthenticated
                      ? 'Enroll Now'
                      : 'Sign In to Enroll'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

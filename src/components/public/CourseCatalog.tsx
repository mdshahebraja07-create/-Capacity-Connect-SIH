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
} from 'lucide-react';
import { coursesApi } from '../../lib/api.ts';
import { Course } from '../../types.ts';
import { useAuth } from '../../context/AuthContext.tsx';

interface CourseCatalogProps {
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onNavigateToPlayer?: (courseId: string) => void;
}

export const CourseCatalog: React.FC<CourseCatalogProps> = ({ onOpenAuth, onNavigateToPlayer }) => {
  const { user, isAuthenticated } = useAuth();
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
    <section id="course-catalog-section" className="py-12 bg-transparent min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider font-mono">
                Explore Curriculum
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
                Verified Skill Programs & Courses
              </h2>
              <p className="text-xs sm:text-sm text-white/60 mt-1">
                Master industry competencies with structured modules, real assessments, and digital certificates.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="catalog-search-input"
                type="text"
                placeholder="Search courses, topics, keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 backdrop-blur-md shadow-sm"
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-6">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white/50 mr-2">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </div>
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

            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs text-white/50 font-medium">Difficulty:</span>
              <select
                id="catalog-difficulty-select"
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="bg-white/5 border border-white/10 text-xs rounded-xl px-3 py-1.5 text-white/90 focus:outline-none focus:border-blue-500/60 backdrop-blur-md"
              >
                <option value="ALL" className="bg-[#0c0d12] text-white">All Levels</option>
                <option value="BEGINNER" className="bg-[#0c0d12] text-white">Beginner</option>
                <option value="INTERMEDIATE" className="bg-[#0c0d12] text-white">Intermediate</option>
                <option value="ADVANCED" className="bg-[#0c0d12] text-white">Advanced</option>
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
                className="h-80 rounded-3xl bg-white/5 border border-white/10 animate-pulse p-4"
              />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
            <BookOpen className="w-8 h-8 text-white/40 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-white">No courses found</h3>
            <p className="text-xs text-white/50 mt-1">
              Try adjusting your search terms or category filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                id={`course-card-${course.id}`}
                className="flex flex-col rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/[0.08] backdrop-blur-xl overflow-hidden shadow-xl transition-all group"
              >
                {/* Thumbnail */}
                <div className="relative h-44 w-full bg-slate-900/60 overflow-hidden">
                  <img
                    src={
                      course.thumbnail_url ||
                      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80'
                    }
                    alt={course.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-[#0c0d12]/80 text-white backdrop-blur-md border border-white/10">
                      {course.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold backdrop-blur-md border ${
                        course.difficulty === 'BEGINNER'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : course.difficulty === 'ADVANCED'
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                          : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                      }`}
                    >
                      {course.difficulty}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-white leading-snug group-hover:text-blue-400 transition-colors line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-white/60 mt-2 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10">
                    {/* Trainer & Meta info */}
                    <div className="flex items-center justify-between text-xs text-white/50 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-white/10 border border-white/15 flex items-center justify-center font-bold text-[10px] text-white overflow-hidden">
                          {course.trainer_name ? course.trainer_name[0] : 'T'}
                        </div>
                        <span className="font-medium text-white/80 truncate max-w-[120px]">
                          {course.trainer_name || 'Expert Trainer'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-[11px]">
                          <Clock className="w-3.5 h-3.5 text-white/40" />
                          {course.duration || '4w'}
                        </span>
                        <span className="flex items-center gap-1 text-[11px]">
                          <BookOpen className="w-3.5 h-3.5 text-white/40" />
                          {course.module_count || 0} mods
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenPreview(course.id)}
                      className="w-full py-2.5 px-3 rounded-xl bg-white text-slate-950 hover:bg-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-white/10"
                    >
                      View Curriculum & Enroll
                      <ChevronRight className="w-3.5 h-3.5" />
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
          <div className="relative w-full max-w-2xl rounded-3xl bg-[#0c0d12]/95 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl border border-white/15 my-8 text-white animate-in fade-in zoom-in-95">
            <button
              onClick={() => setPreviewCourse(null)}
              className="absolute top-5 right-5 text-white/50 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header info */}
            <div className="flex items-center gap-2 mb-2.5">
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {previewCourse.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-white/10 text-white/80 border border-white/10">
                {previewCourse.difficulty}
              </span>
              <span className="text-xs text-white/50 ml-auto flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {previewCourse.duration}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-semibold text-white leading-tight">
              {previewCourse.title}
            </h2>
            <p className="text-xs text-white/60 mt-2 leading-relaxed">
              {previewCourse.description}
            </p>

            {/* Trainer card */}
            <div className="mt-5 p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-blue-500/20">
                  {previewCourse.trainer_name ? previewCourse.trainer_name[0] : 'T'}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {previewCourse.trainer_name}
                  </div>
                  <div className="text-[11px] text-white/50">
                    {previewCourse.trainer_expertise || 'Senior Technical Trainer'}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-semibold text-white/90">
                  {previewCourse.trainer_experience || 10}+ Years
                </div>
                <div className="text-[10px] text-white/40">Experience</div>
              </div>
            </div>

            {/* Mapped Competencies */}
            {previewCourse.competencies && previewCourse.competencies.length > 0 && (
              <div className="mt-5">
                <h4 className="text-xs font-bold text-white/70 uppercase tracking-wider mb-2 font-mono">
                  Mapped Competencies:
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {previewCourse.competencies.map((comp) => (
                    <span
                      key={comp.id}
                      className="px-2.5 py-1 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-medium"
                    >
                      {comp.name} ({comp.code})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Modules List */}
            <div className="mt-5">
              <h4 className="text-xs font-bold text-white/70 uppercase tracking-wider mb-2 font-mono">
                Course Curriculum ({previewCourse.modules?.length || 0} Modules):
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {previewCourse.modules && previewCourse.modules.length > 0 ? (
                  previewCourse.modules.map((mod, idx) => (
                    <div
                      key={mod.id}
                      className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-white/10 text-white font-bold flex items-center justify-center text-[10px] border border-white/15">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-semibold text-white">{mod.title}</div>
                          <div className="text-[11px] text-white/50 line-clamp-1">
                            {mod.description || 'Structured learning module and activities.'}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] text-white/40 whitespace-nowrap font-mono">
                        {mod.duration_minutes} min
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-white/40 p-3 bg-white/5 border border-white/10 rounded-xl">
                    Modules being finalized by trainer.
                  </div>
                )}
              </div>
            </div>

            {/* Status & Feedback alerts */}
            {enrollSuccess && (
              <div className="mt-4 p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{enrollSuccess}</span>
              </div>
            )}

            {enrollError && (
              <div className="mt-4 p-3.5 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs">
                {enrollError}
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between">
              {previewCourse.enrollment ? (
                <div className="flex items-center gap-3 w-full justify-between">
                  <div className="text-xs">
                    <span className="font-bold text-emerald-400">Already Enrolled</span>
                    <span className="text-white/50 ml-2">
                      ({previewCourse.enrollment.progress}% complete)
                    </span>
                  </div>
                  {onNavigateToPlayer && (
                    <button
                      onClick={() => {
                        setPreviewCourse(null);
                        onNavigateToPlayer(previewCourse.id);
                      }}
                      className="py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-lg shadow-blue-600/30"
                    >
                      <PlayCircle className="w-4 h-4" />
                      Open Course Player
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between w-full">
                  <div className="text-xs text-white/50">
                    Self-paced verified certificate on completion.
                  </div>
                  <button
                    id="catalog-enroll-submit-btn"
                    onClick={() => handleEnroll(previewCourse.id)}
                    disabled={enrolling}
                    className="py-2.5 px-6 rounded-xl bg-white text-slate-950 hover:bg-slate-200 text-xs font-semibold transition-all shadow-lg shadow-white/10 disabled:opacity-50"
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

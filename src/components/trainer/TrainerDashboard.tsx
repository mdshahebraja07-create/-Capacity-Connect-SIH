import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Users,
  Award,
  Upload,
  FileText,
  Clock,
  CheckCircle,
  HelpCircle,
  Layers,
  History,
  AlertCircle,
  TrendingUp,
  Video,
  Play,
  Sparkles,
  Eye,
  Download,
  Star,
  MessageSquare,
  Home,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  coursesApi,
  assessmentsApi,
  resourcesApi,
  competenciesApi,
  analyticsApi,
} from '../../lib/api.ts';
import { Course, Assessment, ResourceItem, Competency } from '../../types.ts';
import { QuizGeneratorModal, QuizData } from '../common/QuizGeneratorModal.tsx';
import { ResourceViewerModal } from '../common/ResourceViewerModal.tsx';
import { TrainerRatingsView } from './TrainerRatingsView.tsx';
import { DoubtDiscussionHub } from '../doubts/DoubtDiscussionHub.tsx';

interface TrainerDashboardProps {
  onNavigateHome?: () => void;
}

export const TrainerDashboard: React.FC<TrainerDashboardProps> = ({ onNavigateHome }) => {
  const { user } = useAuth();
  const isPending = user?.status === 'PENDING';

  const [activeTab, setActiveTab] = useState<
    'courses' | 'assessments' | 'resources' | 'doubts' | 'ratings'
  >('courses');
  const [trainerStats, setTrainerStats] = useState<any>(null);

  // Courses
  const [courses, setCourses] = useState<Course[]>([]);
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDescription, setNewCourseDescription] = useState('');
  const [newCourseCategory, setNewCourseCategory] = useState('Technical');
  const [newCourseDifficulty, setNewCourseDifficulty] = useState('INTERMEDIATE');
  const [newCourseDuration, setNewCourseDuration] = useState('4 Weeks');
  const [selectedCompetencies, setSelectedCompetencies] = useState<string[]>([]);
  const [availableCompetencies, setAvailableCompetencies] = useState<Competency[]>([]);

  // Module addition modal
  const [selectedCourseForModule, setSelectedCourseForModule] = useState<Course | null>(null);
  const [modTitle, setModTitle] = useState('');
  const [modDescription, setModDescription] = useState('');
  const [modDuration, setModDuration] = useState(20);
  const [modContent, setModContent] = useState('');
  const [modVideoUrl, setModVideoUrl] = useState('');

  // Assessments
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [showCreateAssessment, setShowCreateAssessment] = useState(false);
  const [assTitle, setAssTitle] = useState('');
  const [assCourseId, setAssCourseId] = useState('');
  const [assType, setAssType] = useState('POST_TEST');
  const [assPassScore, setAssPassScore] = useState(70);
  const [assQuestions, setAssQuestions] = useState<
    { question: string; options: string[]; correct_option: number; explanation: string }[]
  >([
    {
      question: 'What is the primary objective of this module?',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correct_option: 0,
      explanation: 'Option A demonstrates understanding of foundational principles.',
    },
  ]);

  // Resources
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [resourceFile, setResourceFile] = useState<File | null>(null);
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceCourseId, setResourceCourseId] = useState('');
  const [resourceCategory, setResourceCategory] = useState<'DOCUMENT' | 'VIDEO'>('DOCUMENT');
  const [resourceDescription, setResourceDescription] = useState('');

  // Modals for Quiz Generator and Resource Viewer
  const [showQuizGenerator, setShowQuizGenerator] = useState(false);
  const [selectedResourceForViewer, setSelectedResourceForViewer] = useState<any | null>(null);
  const [prefilledNotesForQuiz, setPrefilledNotesForQuiz] = useState<string>('');

  // Resource versioning modal
  const [versionTargetResource, setVersionTargetResource] = useState<ResourceItem | null>(null);
  const [newVersionFile, setNewVersionFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showFeedback = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadData = async () => {
    if (isPending) return;
    setLoading(true);
    try {
      const [statsRes, myCoursesRes, assessRes, compRes, resRes] = await Promise.all([
        analyticsApi.getTrainerStats().catch(() => null),
        coursesApi.list({ trainerId: user?.id }),
        assessmentsApi.list(),
        competenciesApi.list(),
        resourcesApi.list(),
      ]);

      setTrainerStats(statsRes);
      setCourses(myCoursesRes.courses || []);
      setAssessments(assessRes.assessments || []);
      setAvailableCompetencies(compRes.competencies || []);
      setResources(resRes.resources || []);
      if (myCoursesRes.courses?.length > 0 && !assCourseId) {
        setAssCourseId(myCoursesRes.courses[0].id);
        setResourceCourseId(myCoursesRes.courses[0].id);
      }
    } catch (err: any) {
      console.error('Failed to load trainer studio data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Handle course create
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await coursesApi.create({
        title: newCourseTitle,
        description: newCourseDescription,
        category: newCourseCategory,
        difficulty: newCourseDifficulty,
        duration: newCourseDuration,
        competencyIds: selectedCompetencies,
      });
      showFeedback('Course created successfully!');
      setShowCreateCourse(false);
      setNewCourseTitle('');
      setNewCourseDescription('');
      setSelectedCompetencies([]);
      loadData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    }
  };

  // Handle add module
  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseForModule) return;
    try {
      await coursesApi.addModule(selectedCourseForModule.id, {
        title: modTitle,
        description: modDescription,
        durationMinutes: modDuration,
        content: modContent,
        videoUrl: modVideoUrl,
      });
      showFeedback('Module added to curriculum!');
      setSelectedCourseForModule(null);
      setModTitle('');
      setModDescription('');
      setModContent('');
      setModVideoUrl('');
      loadData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    }
  };

  // Handle create assessment
  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await assessmentsApi.create({
        courseId: assCourseId,
        title: assTitle,
        type: assType,
        passingScore: assPassScore,
        questions: assQuestions,
      });
      showFeedback('Assessment created and published!');
      setShowCreateAssessment(false);
      setAssTitle('');
      loadData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    }
  };

  // Handle resource upload (Video lectures or Notes PDF)
  const handleUploadResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceFile) {
      showFeedback('Please select a file to upload.', 'error');
      return;
    }
    const formData = new FormData();
    formData.append('file', resourceFile);
    formData.append('title', resourceTitle || resourceFile.name);
    if (resourceCourseId) formData.append('courseId', resourceCourseId);
    if (resourceDescription) formData.append('description', resourceDescription);

    try {
      await resourcesApi.upload(formData);
      showFeedback(
        resourceFile.type.startsWith('video/')
          ? 'Video lecture uploaded successfully!'
          : 'Lecture notes PDF uploaded successfully!'
      );
      setResourceFile(null);
      setResourceTitle('');
      setResourceDescription('');
      loadData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    }
  };

  const handleSaveQuizAsAssessment = async (quiz: QuizData) => {
    try {
      const courseId = resourceCourseId || (courses[0] ? courses[0].id : null);
      if (!courseId) {
        showFeedback('Please select a course to attach this assessment to.', 'error');
        return;
      }
      await assessmentsApi.create({
        courseId,
        title: quiz.title,
        description: quiz.summary,
        type: 'PRACTICE_QUIZ',
        timeLimitMinutes: quiz.questions.length * 2,
        passPercentage: 70,
        maxAttempts: 5,
        status: 'PUBLISHED',
        questions: quiz.questions.map((q) => ({
          questionText: q.question,
          points: 1,
          explanation: q.explanation,
          options: q.options.map((opt, oIdx) => ({
            optionText: opt,
            isCorrect: oIdx === q.correctIndex,
          })),
        })),
      });
      showFeedback('AI Quiz successfully saved as an official course assessment!', 'success');
      setShowQuizGenerator(false);
      loadData();
    } catch (err: any) {
      showFeedback('Failed to save assessment: ' + (err.message || 'Unknown error'), 'error');
    }
  };

  // Handle upload new version
  const handleUploadNewVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!versionTargetResource || !newVersionFile) return;
    const formData = new FormData();
    formData.append('file', newVersionFile);

    try {
      const res = await resourcesApi.uploadNewVersion(versionTargetResource.id, formData);
      showFeedback(`Updated to Version ${res.version}!`);
      setVersionTargetResource(null);
      setNewVersionFile(null);
      loadData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    }
  };

  // If trainer account is pending administrative approval
  if (isPending) {
    return (
      <div className="py-12 bg-[#0c0d12] text-white min-h-screen relative overflow-hidden flex items-center justify-center">
        {/* Background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 w-full">
          <div className="rounded-3xl bg-white/5 border border-amber-500/30 p-8 shadow-2xl backdrop-blur-xl text-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-500/20">
              <Clock className="w-8 h-8" />
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 font-mono">
              Application Under Review
            </span>
            <h2 className="text-2xl font-bold text-white mt-4">
              Welcome to Capacity Connect, {user?.fullName}!
            </h2>
            <p className="text-xs sm:text-sm text-white/60 mt-3 max-w-lg mx-auto leading-relaxed">
              Your instructor application and credentials have been received and are currently undergoing administrative vetting. You will receive full access to course authoring, module publishing, and assessment grading as soon as an Administrator approves your profile.
            </p>

            <div className="mt-8 p-5 rounded-2xl bg-white/5 border border-white/10 text-left text-xs space-y-2.5 max-w-md mx-auto backdrop-blur-md">
              <div className="font-bold text-white text-sm mb-1 font-mono">Application Summary:</div>
              <div>
                <span className="text-white/40">Registered Email: </span>
                <span className="font-semibold text-white/90">{user?.email}</span>
              </div>
              <div>
                <span className="text-white/40">Discipline / Expertise: </span>
                <span className="font-semibold text-white/90">{user?.expertise || 'Cloud Infrastructure'}</span>
              </div>
              <div>
                <span className="text-white/40">Status: </span>
                <span className="font-bold text-amber-300 font-mono">PENDING_ADMIN_APPROVAL</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              {onNavigateHome && (
                <button
                  id="pending-trainer-home-btn"
                  onClick={onNavigateHome}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors border border-white/15"
                >
                  <Home className="w-4 h-4 text-blue-400" />
                  <span>Return to Home</span>
                </button>
              )}
              <div className="text-xs text-white/40">
                Need immediate access for evaluation? Switch to the{' '}
                <span className="font-bold text-white">Admin Portal</span> or{' '}
                <span className="font-bold text-white">Approved Trainer</span> via the demo menu in the navbar.
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="trainer-studio" className="py-8 bg-[#0c0d12] text-white min-h-screen relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-[450px] h-[450px] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                Verified Trainer Studio
              </span>
              <span className="text-xs text-white/40 font-mono">Curriculum & Assessment Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Course Creator & Instructor Hub
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {onNavigateHome && (
              <button
                id="trainer-home-btn"
                onClick={onNavigateHome}
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors border border-white/15"
                title="Return to Home"
              >
                <Home className="w-4 h-4 text-blue-400" />
                <span>Home</span>
              </button>
            )}
            <button
              id="trainer-new-course-btn"
              onClick={() => setShowCreateCourse(true)}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-white/10 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create New Course
            </button>
          </div>
        </div>

        {/* Feedback alert */}
        {feedback && (
          <div
            className={`mb-6 p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-in fade-in backdrop-blur-md border ${
              feedback.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-200 border-emerald-500/30'
                : 'bg-rose-500/10 text-rose-200 border-rose-500/30'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Trainer Stats Ribbon */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
            <div className="text-xs text-white/50 font-medium">My Courses</div>
            <div className="text-2xl font-bold text-white mt-1 font-mono">{courses.length}</div>
            <div className="text-[11px] text-white/40 mt-0.5">Published curricula</div>
          </div>

          <div className="p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
            <div className="text-xs text-white/50 font-medium">Total Enrolled Trainees</div>
            <div className="text-2xl font-bold text-blue-400 mt-1 font-mono">
              {trainerStats?.myTraineeCount || 12}
            </div>
            <div className="text-[11px] text-white/40 mt-0.5">Active learners</div>
          </div>

          <div className="p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
            <div className="text-xs text-white/50 font-medium">Avg. Pass Rate</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1 font-mono">
              {trainerStats?.averageScore || 86}%
            </div>
            <div className="text-[11px] text-white/40 mt-0.5">Across assessments</div>
          </div>

          <div className="p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
            <div className="text-xs text-white/50 font-medium">Resources Shared</div>
            <div className="text-2xl font-bold text-indigo-400 mt-1 font-mono">{resources.length}</div>
            <div className="text-[11px] text-white/40 mt-0.5">Files & slide decks</div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-white/10 mb-8 space-x-2">
          <button
            onClick={() => setActiveTab('courses')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'courses'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            My Courses & Modules ({courses.length})
          </button>
          <button
            onClick={() => setActiveTab('assessments')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'assessments'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            Assessment Studio ({assessments.length})
          </button>
          <button
            onClick={() => setActiveTab('resources')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'resources'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            Resource Library & Versioning ({resources.length})
          </button>
          <button
            onClick={() => setActiveTab('doubts')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'doubts'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Doubt Discussions</span>
          </button>
          <button
            onClick={() => setActiveTab('ratings')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'ratings'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Ratings & Performance Score</span>
          </button>
        </div>

        {/* TAB 1: COURSES & MODULES */}
        {activeTab === 'courses' && (
          <div className="space-y-6 animate-in fade-in">
            {courses.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
                <BookOpen className="w-8 h-8 text-white/40 mx-auto mb-2" />
                <h3 className="text-sm font-semibold text-white">No courses authored yet</h3>
                <p className="text-xs text-white/50 mt-1 mb-4">
                  Create your first competency-aligned course to start instructing trainees.
                </p>
                <button
                  onClick={() => setShowCreateCourse(true)}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-bold transition-colors shadow-lg shadow-white/10"
                >
                  Create Course
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                          {course.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-white/80 border border-white/10 font-mono">
                          {course.difficulty}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white leading-snug">
                        {course.title}
                      </h3>
                      <p className="text-xs text-white/60 mt-2 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>

                      {/* Modules Summary */}
                      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/50">
                        <span>Duration: {course.duration}</span>
                        <span className="font-semibold text-white font-mono">
                          {course.module_count || 0} Modules Published
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                      <button
                        onClick={() => setSelectedCourseForModule(course)}
                        className="px-3.5 py-1.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-blue-500/30"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Module
                      </button>
                      <button
                        onClick={() => {
                          setAssCourseId(course.id);
                          setShowCreateAssessment(true);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-indigo-500/30"
                      >
                        <Award className="w-3.5 h-3.5" /> Attach Test
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ASSESSMENTS STUDIO */}
        {activeTab === 'assessments' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-white">Created Assessments</h3>
                <p className="text-xs text-white/50">
                  Pre-tests (baseline diagnosis) and Post-tests (qualification grading).
                </p>
              </div>
              <button
                onClick={() => setShowCreateAssessment(true)}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-lg shadow-white/10"
              >
                <Plus className="w-4 h-4" /> Create Assessment
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {assessments.map((a) => (
                <div
                  key={a.id}
                  className="p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                          a.type === 'PRE_TEST'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {a.type}
                      </span>
                      <span className="text-xs font-bold text-white/60 font-mono">
                        Pass Mark: {a.passing_score}%
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white">{a.title}</h4>
                    <div className="text-xs text-white/40 mt-1 font-mono">
                      Course ID: {a.course_id?.slice(0, 15)}...
                    </div>
                    <div className="text-xs text-white/60 mt-2">
                      {a.questions?.length || 0} Questions configured
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10 text-right text-xs text-white/40 font-mono">
                    Auto-graded server-side
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: RESOURCES & VERSIONING (VIDEO LECTURES & NOTES PDF) */}
        {activeTab === 'resources' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Upload form */}
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
                    <span>Upload Video Lecture or Notes PDF</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 font-mono">
                      Educational Media Hub
                    </span>
                  </h3>
                  <p className="text-xs text-white/50">
                    Provide lecture recordings, structured notes, slide decks, or code templates. Trainees can study and generate instant practice quizzes.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowQuizGenerator(true)}
                  className="py-2 px-3.5 bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" /> AI Quiz Generator
                </button>
              </div>

              {/* Resource Type Selector */}
              <div className="flex p-1 bg-white/5 border border-white/10 rounded-xl max-w-sm mb-4">
                <button
                  type="button"
                  onClick={() => setResourceCategory('DOCUMENT')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                    resourceCategory === 'DOCUMENT'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" /> Lecture Notes / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setResourceCategory('VIDEO')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                    resourceCategory === 'VIDEO'
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" /> Video Lecture (MP4)
                </button>
              </div>

              <form onSubmit={handleUploadResource} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder={
                      resourceCategory === 'VIDEO'
                        ? 'Video title (e.g. Distributed Consensus Explained)'
                        : 'Notes title (e.g. Kubernetes SRE Architecture Guide)'
                    }
                    value={resourceTitle}
                    onChange={(e) => setResourceTitle(e.target.value)}
                    className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                  />

                  <select
                    value={resourceCourseId}
                    onChange={(e) => setResourceCourseId(e.target.value)}
                    className="p-2.5 bg-slate-800 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500/50"
                  >
                    <option value="">Attach to Course (Optional)</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>

                  <input
                    type="file"
                    required
                    accept={
                      resourceCategory === 'VIDEO'
                        ? 'video/mp4,video/webm,video/quicktime'
                        : '.pdf,.txt,.docx,.md,application/pdf'
                    }
                    onChange={(e) => setResourceFile(e.target.files?.[0] || null)}
                    className="p-1.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white/70 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:bg-white/10 file:text-white file:hover:bg-white/20 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <input
                    type="text"
                    placeholder="Brief description, chapter breakdown, or key takeaways..."
                    value={resourceDescription}
                    onChange={(e) => setResourceDescription(e.target.value)}
                    className="flex-1 w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                  />

                  <button
                    type="submit"
                    className="w-full sm:w-auto py-2.5 px-5 bg-white hover:bg-slate-200 text-slate-950 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-white/10 shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload {resourceCategory === 'VIDEO' ? 'Video Lecture' : 'Notes PDF'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Resources list */}
            <div className="rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Lecture & Document Library ({resources.length})
                </h4>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-white/5 border-b border-white/10 text-white/40 uppercase font-semibold font-mono">
                    <tr>
                      <th className="py-3 px-4">Title / File</th>
                      <th className="py-3 px-3">Type</th>
                      <th className="py-3 px-3">Associated Course</th>
                      <th className="py-3 px-3">Version</th>
                      <th className="py-3 px-3">Uploaded</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {resources.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-white/40 text-xs">
                          No educational materials uploaded yet. Upload your first video lecture or notes PDF above.
                        </td>
                      </tr>
                    ) : (
                      resources.map((res) => {
                        const isVideo =
                          res.file_type === 'video' ||
                          (res.file_name && /\.(mp4|webm|mov)$/i.test(res.file_name));
                        const isPdf =
                          res.file_type === 'pdf' ||
                          (res.file_name && /\.pdf$/i.test(res.file_name));

                        return (
                          <tr key={res.id} className="hover:bg-white/5 transition-colors">
                            <td className="py-3 px-4">
                              <div className="font-bold text-white flex items-center gap-2">
                                {isVideo ? (
                                  <Video className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                                ) : (
                                  <FileText className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                                )}
                                <span>{res.title}</span>
                              </div>
                              <div className="text-[11px] text-white/50 font-mono mt-0.5">
                                {res.file_name} {res.file_size ? `• ${(res.file_size / (1024 * 1024)).toFixed(1)} MB` : ''}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                                  isVideo
                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                    : isPdf
                                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                    : 'bg-white/10 text-white/70'
                                }`}
                              >
                                {isVideo ? 'VIDEO LECTURE' : isPdf ? 'NOTES PDF' : res.file_type || 'DOCUMENT'}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-white/60 text-[11px]">
                              {res.course_title || 'General Resource'}
                            </td>
                            <td className="py-3 px-3">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white/80 font-mono">
                                v{res.current_version || 1}.0
                              </span>
                            </td>
                            <td className="py-3 px-3 text-white/40 text-[11px] font-mono">
                              {new Date(res.created_at).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedResourceForViewer(res)}
                                  title="View / Play"
                                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-[11px] inline-flex items-center gap-1 transition-colors border border-white/10"
                                >
                                  {isVideo ? <Play className="w-3 h-3 text-rose-400" /> : <Eye className="w-3 h-3 text-blue-400" />}
                                  <span>{isVideo ? 'Watch' : 'View'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setPrefilledNotesForQuiz(res.description || res.title);
                                    setShowQuizGenerator(true);
                                  }}
                                  title="Generate Quiz"
                                  className="px-2.5 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 font-semibold text-[11px] inline-flex items-center gap-1 transition-colors border border-blue-500/30"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>Quiz</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setVersionTargetResource(res)}
                                  title="Update Revision"
                                  className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                                >
                                  <History className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DOUBT DISCUSSIONS */}
        {activeTab === 'doubts' && <DoubtDiscussionHub />}

        {/* TAB 5: RATINGS & PERFORMANCE SCORE */}
        {activeTab === 'ratings' && user && <TrainerRatingsView trainerId={user.id} />}
      </div>

      {/* CREATE COURSE MODAL */}
      {showCreateCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
          <div className="bg-[#0c0d12]/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border border-white/15 my-8 text-white">
            <h3 className="text-lg font-bold text-white mb-4">Create New Training Course</h3>
            <form onSubmit={handleCreateCourse} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-white/80 mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  placeholder="e.g. Advanced Site Reliability Engineering"
                  className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-white/80 mb-1">Description & Scope</label>
                <textarea
                  rows={3}
                  required
                  value={newCourseDescription}
                  onChange={(e) => setNewCourseDescription(e.target.value)}
                  placeholder="Detailed learning objectives and outcomes..."
                  className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-semibold text-white/80 mb-1">Category</label>
                  <select
                    value={newCourseCategory}
                    onChange={(e) => setNewCourseCategory(e.target.value)}
                    className="w-full p-2 bg-[#14161f] border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                  >
                    <option value="Technical">Technical</option>
                    <option value="DevOps">DevOps</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Leadership">Leadership</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-white/80 mb-1">Difficulty</label>
                  <select
                    value={newCourseDifficulty}
                    onChange={(e) => setNewCourseDifficulty(e.target.value)}
                    className="w-full p-2 bg-[#14161f] border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-white/80 mb-1">Duration</label>
                  <input
                    type="text"
                    value={newCourseDuration}
                    onChange={(e) => setNewCourseDuration(e.target.value)}
                    className="w-full p-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>

              {/* Competency Mapping checkboxes */}
              <div>
                <label className="block font-semibold text-white/80 mb-1.5 font-mono">
                  Mapped Competencies
                </label>
                <div className="max-h-32 overflow-y-auto p-2.5 border border-white/10 rounded-xl space-y-1.5 bg-white/5">
                  {availableCompetencies.map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center gap-2 text-[11px] text-white/80 cursor-pointer hover:text-white"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCompetencies.includes(c.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCompetencies([...selectedCompetencies, c.id]);
                          } else {
                            setSelectedCompetencies(selectedCompetencies.filter((id) => id !== c.id));
                          }
                        }}
                      />
                      <span>
                        <strong className="text-white font-mono">{c.code}:</strong> {c.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCreateCourse(false)}
                  className="px-4 py-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-950 font-bold shadow-lg shadow-white/10 transition-colors"
                >
                  Publish Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MODULE MODAL */}
      {selectedCourseForModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
          <div className="bg-[#0c0d12]/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-white/15 my-8 text-white">
            <h3 className="text-lg font-bold text-white mb-1">
              Add Module to Curriculum
            </h3>
            <div className="text-xs text-white/50 mb-4 font-mono">
              Course: {selectedCourseForModule.title}
            </div>

            <form onSubmit={handleAddModule} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-white/80 mb-1">Module Title</label>
                <input
                  type="text"
                  required
                  value={modTitle}
                  onChange={(e) => setModTitle(e.target.value)}
                  placeholder="e.g. Infrastructure as Code Automation"
                  className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-white/80 mb-1">Estimated Minutes</label>
                <input
                  type="number"
                  required
                  min="5"
                  value={modDuration}
                  onChange={(e) => setModDuration(parseInt(e.target.value, 10))}
                  className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-white/80 mb-1">Overview / Description</label>
                <textarea
                  rows={2}
                  value={modDescription}
                  onChange={(e) => setModDescription(e.target.value)}
                  className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-white/80 mb-1">Lesson Content / Instructions</label>
                <textarea
                  rows={4}
                  required
                  value={modContent}
                  onChange={(e) => setModContent(e.target.value)}
                  placeholder="Full lesson content, documentation, exercises..."
                  className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-white/80 mb-1">Video Resource Link (Optional)</label>
                <input
                  type="url"
                  value={modVideoUrl}
                  onChange={(e) => setModVideoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedCourseForModule(null)}
                  className="px-4 py-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-950 font-bold shadow-lg shadow-white/10 transition-colors"
                >
                  Add Module
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE ASSESSMENT MODAL */}
      {showCreateAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
          <div className="bg-[#0c0d12]/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border border-white/15 my-8 text-white">
            <h3 className="text-lg font-bold text-white mb-4">Author Assessment Test</h3>
            <form onSubmit={handleCreateAssessment} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-white/80 mb-1">Assessment Title</label>
                <input
                  type="text"
                  required
                  value={assTitle}
                  onChange={(e) => setAssTitle(e.target.value)}
                  placeholder="e.g. Cloud Security Post-Evaluation"
                  className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-white/80 mb-1">Type</label>
                  <select
                    value={assType}
                    onChange={(e) => setAssType(e.target.value)}
                    className="w-full p-2 bg-[#14161f] border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                  >
                    <option value="PRE_TEST">Pre-Test (Baseline Assessment)</option>
                    <option value="POST_TEST">Post-Test (Course Qualification)</option>
                    <option value="STANDALONE">Standalone Assessment</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-white/80 mb-1">Passing Score (%)</label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={assPassScore}
                    onChange={(e) => setAssPassScore(parseInt(e.target.value, 10))}
                    className="w-full p-2 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>

              {/* Sample Question config */}
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                <div className="font-semibold text-white mb-1.5 font-mono">Question 1 Configuration:</div>
                <input
                  type="text"
                  value={assQuestions[0]?.question || ''}
                  onChange={(e) => {
                    const copy = [...assQuestions];
                    copy[0].question = e.target.value;
                    setAssQuestions(copy);
                  }}
                  className="w-full p-2.5 bg-white/5 border border-white/10 rounded-xl text-xs mb-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                  placeholder="Question text..."
                />
                <div className="grid grid-cols-2 gap-2">
                  {assQuestions[0]?.options.map((opt, i) => (
                    <input
                      key={i}
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const copy = [...assQuestions];
                        copy[0].options[i] = e.target.value;
                        setAssQuestions(copy);
                      }}
                      className="p-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
                      placeholder={`Option ${i + 1}`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCreateAssessment(false)}
                  className="px-4 py-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-950 font-bold shadow-lg shadow-white/10 transition-colors"
                >
                  Save Assessment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW VERSION MODAL */}
      {versionTargetResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#0c0d12]/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-white/15 text-white">
            <h3 className="text-lg font-bold text-white mb-2">Upload New Version</h3>
            <p className="text-xs text-white/60 mb-4">
              Uploading a new revision of <strong className="text-white">{versionTargetResource.title}</strong> will preserve all historical versions in the audit trail.
            </p>
            <form onSubmit={handleUploadNewVersion} className="space-y-4 text-xs">
              <input
                type="file"
                required
                onChange={(e) => setNewVersionFile(e.target.files?.[0] || null)}
                className="w-full p-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white/70 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:bg-white/10 file:text-white file:hover:bg-white/20 cursor-pointer"
              />
              <div className="flex justify-end gap-2.5 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setVersionTargetResource(null)}
                  className="px-4 py-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-950 font-bold shadow-lg shadow-white/10 transition-colors"
                >
                  Publish Revision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* RESOURCE VIEWER MODAL (VIDEO & PDF) */}
      <ResourceViewerModal
        isOpen={!!selectedResourceForViewer}
        onClose={() => setSelectedResourceForViewer(null)}
        resource={selectedResourceForViewer}
        onGenerateQuiz={(res) => {
          setSelectedResourceForViewer(null);
          setPrefilledNotesForQuiz(res.description || res.title || '');
          setShowQuizGenerator(true);
        }}
      />

      {/* AI MCQ QUIZ GENERATOR MODAL */}
      <QuizGeneratorModal
        isOpen={showQuizGenerator}
        onClose={() => setShowQuizGenerator(false)}
        defaultNotes={prefilledNotesForQuiz}
        defaultCourseId={resourceCourseId}
        onSaveAsAssessment={handleSaveQuizAsAssessment}
      />
    </div>
  );
};

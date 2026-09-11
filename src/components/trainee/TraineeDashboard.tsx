import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Award,
  TrendingUp,
  Target,
  CheckCircle2,
  PlayCircle,
  Clock,
  Calendar,
  Flame,
  UserCheck,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Printer,
  QrCode,
  X,
  FileCheck,
  Zap,
  Video,
  FileText,
  Eye,
  Download,
  MessageSquare,
  Compass,
  Star,
  Trophy,
  Home,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  coursesApi,
  competenciesApi,
  certificatesApi,
  assessmentsApi,
  analyticsApi,
  resourcesApi,
} from '../../lib/api.ts';
import { QuizGeneratorModal } from '../common/QuizGeneratorModal.tsx';
import { ResourceViewerModal } from '../common/ResourceViewerModal.tsx';
import { PersonalizedLearningPathView } from './PersonalizedLearningPathView.tsx';
import { CompetencyGapAnalysisView } from './CompetencyGapAnalysisView.tsx';
import { TraineeProgressStudyAnalytics } from './TraineeProgressStudyAnalytics.tsx';
import { TraineeRechartsProgressVisualizer } from './TraineeRechartsProgressVisualizer.tsx';
import { DoubtDiscussionHub } from '../doubts/DoubtDiscussionHub.tsx';
import { LectureRatingWidget } from '../ratings/LectureRatingWidget.tsx';
import { RateTrainerModal } from '../ratings/RateTrainerModal.tsx';
import { TrainerRatingBadge } from '../ratings/TrainerRatingBadge.tsx';
import { UserProfileArea } from '../profile/UserProfileArea.tsx';
import { Leaderboard } from '../dashboard/Leaderboard.tsx';
import {
  Course,
  CompetencyGap,
  Certificate,
  AssessmentAttempt,
  MatchedTrainer,
  TraineeAnalyticsData,
} from '../../types.ts';

interface TraineeDashboardProps {
  onNavigateToCourses: () => void;
  onNavigateToVerify: (certNumber?: string) => void;
  onNavigateHome?: () => void;
}

export const TraineeDashboard: React.FC<TraineeDashboardProps> = ({
  onNavigateToCourses,
  onNavigateToVerify,
  onNavigateHome,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'analytics' | 'learning_path' | 'profile_badges' | 'leaderboard' | 'gaps' | 'doubts' | 'courses' | 'assessments' | 'passport' | 'quiz_generator'
  >('overview');

  const [ratingTrainerModalUser, setRatingTrainerModalUser] = useState<{
    id: string;
    name: string;
    courseId?: string;
    courseTitle?: string;
  } | null>(null);

  const [doubtContext, setDoubtContext] = useState<{
    courseId?: string;
    moduleId?: string;
    trainerId?: string;
    prefillQuestion?: string;
  } | null>(null);

  const [analytics, setAnalytics] = useState<TraineeAnalyticsData | null>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [gaps, setGaps] = useState<CompetencyGap[]>([]);
  const [learningPath, setLearningPath] = useState<any[]>([]);
  const [matchedTrainers, setMatchedTrainers] = useState<MatchedTrainer[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [assessmentHistory, setAssessmentHistory] = useState<AssessmentAttempt[]>([]);
  const [availableAssessments, setAvailableAssessments] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);

  // Modals for Quiz Generator and Resource Viewer
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [selectedResourceForViewer, setSelectedResourceForViewer] = useState<any | null>(null);
  const [prefilledNotesForQuiz, setPrefilledNotesForQuiz] = useState<string>('');

  // Course Player Modal
  const [activePlayerCourse, setActivePlayerCourse] = useState<Course | null>(null);
  const [activeModuleIndex, setActiveModuleIndex] = useState<number>(0);
  const [completingModule, setCompletingModule] = useState<boolean>(false);

  // Taking Assessment Modal
  const [activeAssessment, setActiveAssessment] = useState<any | null>(null);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, string>>({});
  const [assessmentResult, setAssessmentResult] = useState<any | null>(null);
  const [submittingAssessment, setSubmittingAssessment] = useState(false);

  // Skill Passport Modal
  const [showPassport, setShowPassport] = useState(false);
  const [passportData, setPassportData] = useState<any | null>(null);

  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [
        analyticsRes,
        enrollRes,
        gapsRes,
        pathRes,
        matchRes,
        certRes,
        historyRes,
        availAssessRes,
        resourcesRes,
      ] = await Promise.all([
        analyticsApi.getTraineeStats().catch(() => null),
        coursesApi.getMyEnrollments().catch(() => ({ enrollments: [] })),
        competenciesApi.getTraineeGaps().catch(() => ({ gaps: [] })),
        competenciesApi.getLearningPath().catch(() => ({ learningPath: [] })),
        competenciesApi.getMatchedTrainers().catch(() => ({ matchedTrainers: [] })),
        certificatesApi.getMyCertificates().catch(() => ({ certificates: [] })),
        assessmentsApi.getMyHistory().catch(() => ({ attempts: [] })),
        assessmentsApi.list().catch(() => ({ assessments: [] })),
        resourcesApi.list().catch(() => ({ resources: [] })),
      ]);

      setAnalytics(analyticsRes);
      setEnrollments(enrollRes.enrollments || []);
      setGaps(gapsRes.gaps || []);
      setLearningPath(pathRes.learningPath || []);
      setMatchedTrainers(matchRes.matchedTrainers || []);
      setCertificates(certRes.certificates || []);
      setAssessmentHistory(historyRes.attempts || []);
      setAvailableAssessments(availAssessRes.assessments || []);
      setResources(resourcesRes.resources || []);
    } catch (err: any) {
      console.error('Failed to load trainee data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Open Course Player
  const handleOpenPlayer = async (courseId: string) => {
    try {
      const res = await coursesApi.getById(courseId);
      setActivePlayerCourse(res.course);
      setActiveModuleIndex(0);
    } catch (err: any) {
      alert('Failed to load course player: ' + err.message);
    }
  };

  // Complete module in player
  const handleCompleteModule = async () => {
    if (!activePlayerCourse) return;
    const currentMod = activePlayerCourse.modules?.[activeModuleIndex];
    if (!currentMod) return;

    setCompletingModule(true);
    try {
      const res = await coursesApi.completeModule(
        activePlayerCourse.id,
        currentMod.id,
        currentMod.duration_minutes || 20
      );

      // If finished, refresh course details
      const refreshed = await coursesApi.getById(activePlayerCourse.id);
      setActivePlayerCourse(refreshed.course);

      // Advance to next module if available
      if (
        activePlayerCourse.modules &&
        activeModuleIndex < activePlayerCourse.modules.length - 1
      ) {
        setActiveModuleIndex(activeModuleIndex + 1);
      }

      await loadData();
    } catch (err: any) {
      alert('Error completing module: ' + err.message);
    } finally {
      setCompletingModule(false);
    }
  };

  // Claim Certificate when complete
  const handleClaimCertificate = async (courseId: string) => {
    try {
      const res = await certificatesApi.issue(courseId);
      alert(`Certificate issued! Certificate Number: ${res.certificateNumber}`);
      await loadData();
    } catch (err: any) {
      alert('Certificate issue failed: ' + err.message);
    }
  };

  // Open Assessment
  const handleStartAssessment = async (assessmentId: string) => {
    try {
      const res = await assessmentsApi.getForTaking(assessmentId);
      setActiveAssessment(res.assessment);
      setAssessmentAnswers({});
      setAssessmentResult(null);
    } catch (err: any) {
      alert('Failed to launch assessment: ' + err.message);
    }
  };

  // Submit Assessment
  const handleSubmitAssessment = async () => {
    if (!activeAssessment) return;
    setSubmittingAssessment(true);
    try {
      const res = await assessmentsApi.submit(activeAssessment.id, assessmentAnswers);
      setAssessmentResult(res.result);
      await loadData();
    } catch (err: any) {
      alert('Submission failed: ' + err.message);
    } finally {
      setSubmittingAssessment(false);
    }
  };

  // Load Passport
  const handleOpenPassport = async () => {
    if (!user) return;
    try {
      const res = await certificatesApi.getPassport(user.id);
      setPassportData(res.passport);
      setShowPassport(true);
    } catch (err: any) {
      alert('Failed to load skill passport: ' + err.message);
    }
  };

  return (
    <div id="trainee-learning-hub" className="py-8 min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hub Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                Learner Workspace
              </span>
              <span className="text-xs text-white/50 font-mono">Continuous Upskilling Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1 tracking-tight">
              Welcome back, {user?.fullName}!
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {onNavigateHome && (
              <button
                id="trainee-home-btn"
                onClick={onNavigateHome}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 backdrop-blur-md shadow-lg flex items-center gap-1.5 transition-colors"
                title="Return to Home"
              >
                <Home className="w-4 h-4 text-blue-400" />
                <span>Home</span>
              </button>
            )}
            <button
              id="trainee-view-leaderboard-btn"
              onClick={() => setActiveTab('leaderboard')}
              className="px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-semibold border border-amber-500/30 backdrop-blur-md shadow-lg flex items-center gap-1.5 transition-colors"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Leaderboard</span>
            </button>
            <button
              id="trainee-view-profile-badges-btn"
              onClick={() => setActiveTab('profile_badges')}
              className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold border border-amber-500/30 backdrop-blur-md shadow-lg flex items-center gap-1.5 transition-colors"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Digital Badges & Profile</span>
            </button>
            <button
              id="trainee-view-passport-btn"
              onClick={handleOpenPassport}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold border border-white/10 backdrop-blur-md shadow-lg flex items-center gap-1.5 transition-colors"
            >
              <Award className="w-4 h-4 text-blue-400" />
              Digital Skill Passport
            </button>
            <button
              id="trainee-explore-more-btn"
              onClick={onNavigateToCourses}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-semibold shadow-lg shadow-white/10 transition-colors"
            >
              Browse Catalog
            </button>
          </div>
        </div>

        {/* Learning Streak & Momentum Bar */}
        <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl text-white shadow-xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Flame className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold text-white tracking-tight">
                  {analytics?.learningStreakDays || 4} Days Streak!
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30 font-mono">
                  ACTIVE
                </span>
              </div>
              <p className="text-xs text-white/60 mt-0.5">
                Keep the momentum going! You've logged{' '}
                <strong className="text-white">{analytics?.totalMinutesLearned || 140} minutes</strong>{' '}
                of focused training this month.
              </p>
            </div>
          </div>

          {/* Quick Weekly Streak Dots */}
          <div className="flex items-center gap-2 bg-white/5 p-3 rounded-2xl border border-white/10 backdrop-blur-md">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => (
              <div key={day} className="flex flex-col items-center gap-1">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    idx < 4
                      ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30'
                      : 'bg-white/10 text-white/40'
                  }`}
                >
                  {idx < 4 ? '✓' : ''}
                </div>
                <span className="text-[9px] text-white/40 font-mono">{day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/10 mb-8 space-x-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'overview'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            My Learning ({enrollments.length})
          </button>
          <button
            id="trainee-tab-analytics"
            onClick={() => setActiveTab('analytics')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'analytics'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
            <span>Course Progress & Skill Trends</span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-blue-500/20 text-blue-300 font-mono">
              Recharts
            </span>
          </button>
          <button
            onClick={() => setActiveTab('learning_path')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'learning_path'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-blue-400" />
            <span>Personalized Learning Path</span>
          </button>
          <button
            id="trainee-tab-profile-badges"
            onClick={() => setActiveTab('profile_badges')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'profile_badges'
                ? 'border-amber-400 text-amber-300 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Profile & Digital Badges</span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 font-mono">
              Veo AI
            </span>
          </button>
          <button
            id="trainee-tab-leaderboard"
            onClick={() => setActiveTab('leaderboard')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'leaderboard'
                ? 'border-amber-400 text-amber-300 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Leaderboard</span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 font-mono">
              Top Ranks
            </span>
          </button>
          <button
            onClick={() => setActiveTab('gaps')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'gaps'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <Target className="w-3.5 h-3.5 text-blue-400" />
            <span>Competency Gap Analysis ({gaps.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('doubts')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'doubts'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
            <span>Doubt Discussions & Mentors</span>
          </button>
          <button
            onClick={() => setActiveTab('assessments')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'assessments'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            Assessment Center
          </button>
          <button
            onClick={() => setActiveTab('quiz_generator')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'quiz_generator'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>AI Quiz Generator</span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-blue-500/20 text-blue-300 font-mono">
              PDF & Notes
            </span>
          </button>
          <button
            onClick={() => setActiveTab('passport')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'passport'
                ? 'border-blue-400 text-blue-400 font-bold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            Certificates & Credentials ({certificates.length})
          </button>
        </div>

        {/* TAB 1: OVERVIEW & ENROLLED COURSES */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in">
            {/* AI MCQ Quiz Generator Feature Banner */}
            <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-950/60 via-indigo-950/40 to-slate-900/80 border border-blue-500/30 backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  <span>Free AI Quiz Generator</span>
                </div>
                <h3 className="text-base sm:text-xl font-bold text-white leading-snug">
                  Generate Practice MCQ Quizzes from Any PDF or Study Notes
                </h3>
                <p className="text-xs text-white/70 leading-relaxed">
                  Upload lecture slides, PDF study guides, or paste lecture notes. Our AI analyzes the material, synthesizes multiple-choice questions with answer keys, and provides instant diagnostic explanations.
                </p>
              </div>

              <div className="flex sm:flex-col gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setPrefilledNotesForQuiz('');
                    setShowQuizModal(true);
                  }}
                  className="py-2.5 px-5 bg-white hover:bg-slate-200 text-slate-950 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-white/10"
                >
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>Generate Quiz</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('quiz_generator')}
                  className="py-2.5 px-5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-white/10"
                >
                  <span>Open Quiz Hub</span>
                </button>
              </div>
            </div>

            {/* Recharts Progress Visualization: Course Completion % and Skill Growth Trends */}
            <TraineeRechartsProgressVisualizer
              enrollments={enrollments}
              analytics={analytics}
              gaps={gaps}
              onOpenPlayer={handleOpenPlayer}
              onNavigateToCourses={onNavigateToCourses}
            />

            {/* Trainee Progress and Study Hours Line & Column Graphs */}
            <TraineeProgressStudyAnalytics
              analytics={analytics}
              enrolledCoursesCount={enrollments.length}
              onNavigateToCourses={onNavigateToCourses}
            />

            {/* Achievement Leaderboard Compact Preview Card */}
            <Leaderboard
              compact={true}
              onViewFullLeaderboard={() => setActiveTab('leaderboard')}
              onNavigateToLearningPath={() => setActiveTab('learning_path')}
              onNavigateToProfile={() => setActiveTab('profile_badges')}
              onNavigateToCourses={onNavigateToCourses}
            />

            {/* Courses section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white">Enrolled Courses</h3>
                <span className="text-xs text-white/50 font-mono">
                  Interactive Module Player
                </span>
              </div>

              {enrollments.length === 0 ? (
                <div className="p-12 text-center rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
                  <BookOpen className="w-8 h-8 text-white/40 mx-auto mb-2" />
                  <h4 className="text-sm font-semibold text-white">No active enrollments</h4>
                  <p className="text-xs text-white/50 mt-1 mb-4">
                    Explore the catalog to register for high-impact training programs.
                  </p>
                  <button
                    onClick={onNavigateToCourses}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-semibold transition-colors"
                  >
                    Explore Courses
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {enrollments.map((enr) => (
                    <div
                      key={enr.id}
                      className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/[0.08] backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                            {enr.course_category || 'Technical'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                              enr.status === 'COMPLETED'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : 'bg-white/10 text-white/70 border-white/15'
                            }`}
                          >
                            {enr.status}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-white leading-snug">
                          {enr.course_title}
                        </h4>
                        <div className="text-xs text-white/50 mt-1 font-mono">
                          Instructor: {enr.trainer_name || 'Dr. Elena Rostova'}
                        </div>

                        {/* Trainer rating & performance score badge */}
                        {enr.trainer_id && (
                          <div className="mt-2.5">
                            <TrainerRatingBadge
                              trainerId={enr.trainer_id}
                              trainerName={enr.trainer_name || 'Trainer'}
                              size="sm"
                              onRateClick={() =>
                                setRatingTrainerModalUser({
                                  id: enr.trainer_id,
                                  name: enr.trainer_name || 'Trainer',
                                  courseId: enr.course_id,
                                  courseTitle: enr.course_title,
                                })
                              }
                            />
                          </div>
                        )}

                        {/* Progress bar */}
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs font-semibold mb-1">
                            <span className="text-white/60">Progress</span>
                            <span className="text-blue-400 font-mono">{enr.progress}%</span>
                          </div>
                          <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                              style={{ width: `${enr.progress}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                        {enr.status === 'COMPLETED' ? (
                          <div className="flex items-center justify-between w-full">
                            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" /> Curriculum Finished!
                            </span>
                            <button
                              onClick={() => handleClaimCertificate(enr.course_id)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold shadow-lg shadow-emerald-500/20 transition-colors"
                            >
                              View / Claim Certificate
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between w-full">
                            <span className="text-xs text-white/40 font-mono">
                              {enr.progress === 0 ? 'Not started yet' : 'In progress'}
                            </span>
                            <button
                              id={`resume-course-${enr.course_id}`}
                              onClick={() => handleOpenPlayer(enr.course_id)}
                              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-white/10 transition-colors"
                            >
                              <PlayCircle className="w-4 h-4" />
                              Continue Learning
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Video Lectures & Notes PDF Materials */}
            {resources.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-400" />
                      Video Lectures & Lecture Notes
                    </h3>
                    <p className="text-xs text-white/50 mt-0.5">
                      Stream trainer lectures or download PDF notes. Generate custom MCQ quizzes from any lecture.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPrefilledNotesForQuiz('');
                      setShowQuizModal(true);
                    }}
                    className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Launch Quiz on My Notes
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resources.map((res) => {
                    const isVideo =
                      res.file_type === 'video' ||
                      (res.file_name && /\.(mp4|webm|mov)$/i.test(res.file_name));
                    const isPdf =
                      res.file_type === 'pdf' ||
                      (res.file_name && /\.pdf$/i.test(res.file_name));

                    return (
                      <div
                        key={res.id}
                        className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/[0.08] backdrop-blur-xl shadow-lg flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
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
                            <span className="text-[10px] text-white/40 font-mono">
                              v{res.current_version || 1}.0
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-white line-clamp-1">
                            {res.title}
                          </h4>
                          {res.description && (
                            <p className="text-[11px] text-white/60 mt-1 line-clamp-2">
                              {res.description}
                            </p>
                          )}
                          <div className="text-[10px] text-white/40 mt-2 font-mono">
                            {res.course_title || 'General Resource'}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-3 mt-3 border-t border-white/10">
                          <button
                            type="button"
                            onClick={() => setSelectedResourceForViewer(res)}
                            className="flex-1 py-1.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors border border-white/10"
                          >
                            {isVideo ? <PlayCircle className="w-3.5 h-3.5 text-rose-400" /> : <Eye className="w-3.5 h-3.5 text-blue-400" />}
                            <span>{isVideo ? 'Watch' : 'Read'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setPrefilledNotesForQuiz(res.description || res.title);
                              setShowQuizModal(true);
                            }}
                            title="Generate Quiz from this resource"
                            className="py-1.5 px-2.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors border border-blue-500/30"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Quiz</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Smart Trainer Recommendations */}
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    Personalized Instructor Matches
                  </h3>
                  <p className="text-xs text-white/50 mt-0.5">
                    Recommended mentors based on your identified skill gaps and active learning objectives.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matchedTrainers.map((match: any, index: number) => {
                  const trainerName = match.fullName || match.trainer?.fullName || match.name || match.full_name || 'Expert Trainer';
                  const trainerId = match.trainerId || match.trainer?.id || match.id || `trainer-${index}`;
                  const expertise = match.expertise || match.trainer?.expertise || 'Technical Expert';
                  const expYears = match.experienceYears ?? match.yearsExperience ?? match.trainer?.yearsExperience ?? 5;
                  const score = match.matchScore ?? match.matchPercentage ?? 85;
                  const reason = match.matchReason || match.matchReasons?.[0] || match.reasons?.[0] || 'High skill compatibility';

                  return (
                    <div
                      key={trainerId}
                      className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-3.5 backdrop-blur-md"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-md shadow-blue-600/30">
                        {trainerName ? trainerName[0] : 'T'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="font-bold text-xs text-white truncate">
                            {trainerName}
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px] border border-emerald-500/30 font-mono">
                            {score}% Match
                          </span>
                        </div>
                        <div className="text-[11px] text-white/50 mt-0.5 font-mono">
                          {expertise} • {expYears}+ yrs exp
                        </div>
                        <div className="text-[11px] text-blue-300 mt-1">
                          Reason: {reason}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: PROGRESS & STUDY HOURS ANALYTICS (DEDICATED VIEW) */}
        {activeTab === 'analytics' && (
          <div className="animate-in fade-in space-y-8">
            <TraineeRechartsProgressVisualizer
              enrollments={enrollments}
              analytics={analytics}
              gaps={gaps}
              onOpenPlayer={handleOpenPlayer}
              onNavigateToCourses={onNavigateToCourses}
            />

            <TraineeProgressStudyAnalytics
              analytics={analytics}
              enrolledCoursesCount={enrollments.length}
              onNavigateToCourses={onNavigateToCourses}
            />
          </div>
        )}

        {/* TAB: PERSONALIZED LEARNING PATH */}
        {activeTab === 'learning_path' && (
          <PersonalizedLearningPathView
            onNavigateToCourses={onNavigateToCourses}
            onOpenCourse={handleOpenPlayer}
            onNavigateToProfile={() => setActiveTab('profile_badges')}
          />
        )}

        {/* TAB: USER PROFILE & DIGITAL ACHIEVEMENTS (VEO AI VIDEO ANIMATOR) */}
        {activeTab === 'profile_badges' && (
          <UserProfileArea
            onNavigateToLearningPath={() => setActiveTab('learning_path')}
            onNavigateToCourses={onNavigateToCourses}
            onNavigateToLeaderboard={() => setActiveTab('leaderboard')}
          />
        )}

        {/* TAB: ACHIEVEMENT LEADERBOARD & TOP PERFORMERS */}
        {activeTab === 'leaderboard' && (
          <Leaderboard
            onNavigateToLearningPath={() => setActiveTab('learning_path')}
            onNavigateToProfile={() => setActiveTab('profile_badges')}
            onNavigateToCourses={onNavigateToCourses}
          />
        )}

        {/* TAB 2: COMPETENCY GAP ANALYSIS */}
        {activeTab === 'gaps' && (
          <CompetencyGapAnalysisView
            gaps={gaps}
            matchedTrainers={matchedTrainers}
            onRefreshGaps={loadData}
            onNavigateToCourses={onNavigateToCourses}
            onNavigateToLearningPath={() => setActiveTab('learning_path')}
          />
        )}

        {/* TAB: DOUBT DISCUSSIONS & MENTORS */}
        {activeTab === 'doubts' && (
          <DoubtDiscussionHub
            initialCourseId={doubtContext?.courseId}
            initialModuleId={doubtContext?.moduleId}
            initialTrainerId={doubtContext?.trainerId}
            initialPrefillQuestion={doubtContext?.prefillQuestion}
          />
        )}

        {/* TAB 3: ASSESSMENT CENTER */}
        {activeTab === 'assessments' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Available to take */}
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl">
              <h3 className="text-base font-bold text-white mb-1">Available Assessments</h3>
              <p className="text-xs text-white/50 mb-4">
                Diagnostic baseline tests and qualification evaluations.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availableAssessments.map((a) => (
                  <div
                    key={a.id}
                    className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between backdrop-blur-md"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                          {a.type}
                        </span>
                        <span className="text-[11px] font-semibold text-white/50 font-mono">
                          Pass: {a.passing_score}%
                        </span>
                      </div>
                      <h4 className="font-bold text-white text-xs">{a.title}</h4>
                      <div className="text-[11px] text-white/50 mt-1">
                        {a.questions?.length || 5} Questions • Untimed Practice or Evaluation
                      </div>
                    </div>

                    <button
                      onClick={() => handleStartAssessment(a.id)}
                      className="mt-4 w-full py-2 bg-white hover:bg-slate-200 text-slate-950 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-white/10"
                    >
                      <Zap className="w-3.5 h-3.5" /> Start Assessment
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Assessment History */}
            <div className="rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-white/10">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Assessment History & Verified Scores
                </h4>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-white/5 border-b border-white/10 text-white/40 uppercase font-semibold font-mono">
                    <tr>
                      <th className="py-3 px-4">Assessment Title</th>
                      <th className="py-3 px-3">Type</th>
                      <th className="py-3 px-3">Score</th>
                      <th className="py-3 px-3">Result</th>
                      <th className="py-3 px-4 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {assessmentHistory.map((h) => (
                      <tr key={h.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4 font-semibold text-white">
                          {h.assessment_title}
                        </td>
                        <td className="py-3 px-3">
                          <span className="text-[10px] font-semibold bg-white/10 text-white/80 px-2 py-0.5 rounded-full border border-white/10 font-mono">
                            {h.assessment_type}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-bold text-white font-mono">{h.score}%</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                              h.is_passed
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            }`}
                          >
                            {h.is_passed ? 'PASSED' : 'RETAKE REQUIRED'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-white/40 text-[11px] font-mono">
                          {new Date(h.completed_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PASSPORT & CERTIFICATES */}
        {activeTab === 'passport' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/[0.08] backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-blue-400" />
                        <span className="font-bold text-xs text-white">Capacity Connect</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                        {cert.status}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white leading-snug">
                      {cert.course_title}
                    </h4>
                    <div className="font-mono text-xs text-white/50 mt-1">
                      No: {cert.certificate_number}
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
                      <span>Trainer: {cert.trainer_name}</span>
                      <span className="font-mono">{new Date(cert.issue_date).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                    <button
                      onClick={() => onNavigateToVerify(cert.certificate_number)}
                      className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                    >
                      Public Verification <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleOpenPassport}
                      className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors border border-white/10"
                    >
                      View in Passport
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: AI QUIZ GENERATOR HUB */}
        {activeTab === 'quiz_generator' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Interactive Practice Hub</span>
                </div>
                <h3 className="text-lg font-bold text-white">
                  Generate Custom MCQ Quizzes from Any PDF or Study Notes
                </h3>
                <p className="text-xs text-white/60 max-w-xl leading-relaxed">
                  Upload a PDF document, lecture slides, or paste lecture notes from your classes. Our smart AI extractor formulates questions, options, correct answers, and thorough explanations.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPrefilledNotesForQuiz('');
                  setShowQuizModal(true);
                }}
                className="py-3 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20 shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Launch Quiz Generator</span>
              </button>
            </div>

            {/* Quick Practice from Uploaded Materials */}
            {resources.length > 0 && (
              <div className="rounded-3xl bg-white/5 border border-white/10 p-6 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                    Available Course Materials for Instant Quiz Practice ({resources.length})
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resources.map((res) => (
                    <div
                      key={res.id}
                      className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between"
                    >
                      <div>
                        <div className="text-[10px] font-mono font-bold text-blue-400 mb-1">
                          {res.file_type || 'DOCUMENT'}
                        </div>
                        <h5 className="text-xs font-bold text-white line-clamp-1">{res.title}</h5>
                        <p className="text-[11px] text-white/50 mt-1 line-clamp-2">
                          {res.description || 'Lecture material available for study and instant evaluation.'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-3 mt-3 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => setSelectedResourceForViewer(res)}
                          className="flex-1 py-1.5 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                        >
                          <Eye className="w-3 h-3" /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPrefilledNotesForQuiz(res.description || res.title);
                            setShowQuizModal(true);
                          }}
                          className="flex-1 py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                        >
                          <Sparkles className="w-3 h-3" /> Practice Quiz
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* INTERACTIVE COURSE PLAYER MODAL */}
      {activePlayerCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-4xl rounded-3xl bg-[#0c0d12]/95 backdrop-blur-2xl shadow-2xl border border-white/15 overflow-hidden my-8 flex flex-col md:flex-row max-h-[90vh] text-white">
            {/* Sidebar: Modules list */}
            <div className="w-full md:w-80 bg-white/5 border-r border-white/10 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-bold text-white/40 uppercase tracking-wider font-mono">
                    Curriculum Roadmap
                  </span>
                  <span className="text-xs font-bold text-blue-400 font-mono">
                    {activePlayerCourse.enrollment?.progress || 0}% Done
                  </span>
                </div>

                <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
                  {activePlayerCourse.modules?.map((m, idx) => {
                    const isDone = activePlayerCourse.enrollment?.completed_modules?.includes(m.id);
                    const isCurrent = idx === activeModuleIndex;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setActiveModuleIndex(idx)}
                        className={`w-full text-left p-2.5 rounded-xl text-xs transition-all flex items-start gap-2.5 ${
                          isCurrent
                            ? 'bg-white/15 shadow-md border border-white/20 font-bold text-white ring-1 ring-blue-500/50'
                            : 'text-white/60 hover:bg-white/5'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5 shrink-0 ${
                            isDone
                              ? 'bg-emerald-500 text-white'
                              : isCurrent
                              ? 'bg-blue-500 text-white'
                              : 'bg-white/10 text-white/50'
                          }`}
                        >
                          {isDone ? '✓' : idx + 1}
                        </div>
                        <div className="truncate">
                          <div className="truncate">{m.title}</div>
                          <div className="text-[10px] font-normal text-white/40 font-mono">
                            {m.duration_minutes} mins
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 text-xs text-white/40 truncate">
                Course: {activePlayerCourse.title}
              </div>
            </div>

            {/* Main Stage: Lesson Content & Action */}
            <div className="flex-1 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-blue-400 uppercase font-mono">
                    Module {activeModuleIndex + 1} of {activePlayerCourse.modules?.length || 1}
                  </span>
                  <button
                    onClick={() => setActivePlayerCourse(null)}
                    className="text-white/40 hover:text-white p-1 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <h3 className="text-xl font-bold text-white">
                  {activePlayerCourse.modules?.[activeModuleIndex]?.title || 'Lesson Overview'}
                </h3>
                <p className="text-xs text-white/50 mt-1 font-mono">
                  Estimated completion time:{' '}
                  {activePlayerCourse.modules?.[activeModuleIndex]?.duration_minutes || 20} minutes
                </p>

                {/* Lesson text content */}
                <div className="mt-6 p-5 rounded-2xl bg-white/5 border border-white/10 text-xs text-white/80 leading-relaxed space-y-3 font-normal backdrop-blur-md">
                  <p>
                    {activePlayerCourse.modules?.[activeModuleIndex]?.content ||
                      'Welcome to this instructional unit. Review the guidelines, complete the required reading and exercises, and confirm your completion below to record progress towards certification.'}
                  </p>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-[11px] text-white/70">
                    <strong className="text-white">Practical Exercise:</strong> Implement and
                    verify the architectural patterns discussed in this module. Ensure all compliance
                    checkpoints and latency SLAs meet specified standards.
                  </div>
                </div>

                {/* Lecture Rating & Feedback */}
                {activePlayerCourse.modules?.[activeModuleIndex] && (
                  <div className="mt-5">
                    <LectureRatingWidget
                      moduleId={activePlayerCourse.modules[activeModuleIndex].id}
                      courseId={activePlayerCourse.id}
                      moduleTitle={activePlayerCourse.modules[activeModuleIndex].title}
                    />
                  </div>
                )}

                {/* Ask Doubt about this lecture */}
                <div className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">Have a doubt regarding this lesson?</div>
                    <div className="text-[10px] text-white/50">
                      Discuss directly with your trainer or guidance providers.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const mod = activePlayerCourse.modules?.[activeModuleIndex];
                      setActivePlayerCourse(null);
                      setDoubtContext({
                        courseId: activePlayerCourse.id,
                        moduleId: mod?.id,
                        trainerId: activePlayerCourse.trainer_id,
                        prefillQuestion: `Question on lecture "${mod?.title || ''}": `,
                      });
                      setActiveTab('doubts');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-lg shadow-blue-600/20"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Ask Doubt</span>
                  </button>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                <button
                  onClick={() =>
                    setActiveModuleIndex(Math.max(0, activeModuleIndex - 1))
                  }
                  disabled={activeModuleIndex === 0}
                  className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-white/60 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-colors"
                >
                  Previous
                </button>

                <button
                  id="complete-module-btn"
                  onClick={handleCompleteModule}
                  disabled={completingModule}
                  className="px-6 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-bold transition-all shadow-lg shadow-white/10 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  {completingModule ? 'Recording...' : 'Mark Module Complete & Next'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ASSESSMENT TAKING MODAL */}
      {activeAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
          <div className="bg-[#0c0d12]/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border border-white/15 my-8 text-white">
            <div className="flex items-center justify-between mb-4">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                {activeAssessment.type}
              </span>
              <button
                onClick={() => setActiveAssessment(null)}
                className="text-white/40 hover:text-white p-1 rounded-xl hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-lg font-bold text-white">{activeAssessment.title}</h3>
            <p className="text-xs text-white/50 mt-1 mb-6">
              Pass criteria: {activeAssessment.passing_score}% • Select the single best answer for each question.
            </p>

            {assessmentResult ? (
              <div className="space-y-4">
                <div
                  className={`p-6 rounded-2xl text-center border ${
                    assessmentResult.isPassed
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                  }`}
                >
                  <div className="text-3xl font-extrabold mb-1 font-mono">{assessmentResult.score}%</div>
                  <div className="text-xs font-bold uppercase tracking-wider font-mono">
                    {assessmentResult.isPassed
                      ? 'Assessment Passed! Competency Verified.'
                      : 'Did Not Meet Passing Standard'}
                  </div>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {assessmentResult.breakdown?.map((b: any, i: number) => (
                    <div
                      key={i}
                      className="p-3 bg-white/5 border border-white/10 rounded-xl text-xs"
                    >
                      <div className="font-semibold text-white">{b.question}</div>
                      <div className="text-[11px] text-white/60 mt-1">{b.explanation}</div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setActiveAssessment(null)}
                  className="w-full py-2.5 bg-white hover:bg-slate-200 text-slate-950 rounded-xl text-xs font-semibold transition-colors"
                >
                  Close Results
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                  {activeAssessment.questions?.map((q: any, qIdx: number) => (
                    <div
                      key={q.id}
                      className="p-4 bg-white/5 border border-white/10 rounded-2xl text-xs"
                    >
                      <div className="font-bold text-white mb-3">
                        {qIdx + 1}. {q.question}
                      </div>

                      <div className="space-y-2">
                        {q.options?.map((opt: string, optIdx: number) => (
                          <label
                            key={optIdx}
                            className="flex items-center gap-2.5 p-2 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/[0.08] cursor-pointer transition-colors"
                          >
                            <input
                              type="radio"
                              name={`question-${q.id}`}
                              checked={assessmentAnswers[q.id] === String(optIdx)}
                              onChange={() =>
                                setAssessmentAnswers({
                                  ...assessmentAnswers,
                                  [q.id]: String(optIdx),
                                bag: undefined,
                                })
                              }
                            />
                            <span className="text-white/80">{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  id="submit-assessment-answers-btn"
                  onClick={handleSubmitAssessment}
                  disabled={submittingAssessment}
                  className="w-full py-3 bg-white hover:bg-slate-200 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-white/10 transition-colors disabled:opacity-50"
                >
                  {submittingAssessment ? 'Grading Answers...' : 'Submit Assessment'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SKILL PASSPORT MODAL */}
      {showPassport && passportData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#0c0d12]/95 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl border border-white/15 my-8 text-white">
            <button
              onClick={() => setShowPassport(false)}
              className="absolute top-5 right-5 text-white/40 hover:text-white p-1 rounded-xl hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Passport Header */}
            <div className="flex items-center gap-3 border-b border-white/10 pb-5 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-600/30">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-blue-400 font-mono">
                  Capacity Connect
                </div>
                <h3 className="text-xl font-extrabold text-white">
                  Verified Digital Skill Passport
                </h3>
              </div>
            </div>

            {/* Trainee Profile Badge */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 mb-6 flex items-center justify-between backdrop-blur-md">
              <div>
                <div className="text-xs text-white/40 font-medium">Passport Holder:</div>
                <div className="text-base font-bold text-white">
                  {passportData.trainee?.fullName || user?.fullName || 'Capacity Trainee'}
                </div>
                <div className="text-xs text-white/60">
                  {passportData.trainee?.organization || user?.organization || 'Capacity Connect'} • {passportData.trainee?.department || user?.department || 'Operations'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/40 font-medium">Status:</div>
                <div className="text-xs font-bold text-emerald-300 font-mono">VERIFIED SPECIALIST</div>
              </div>
            </div>

            {/* Competency Matrix Table */}
            <div className="mb-6">
              <h4 className="text-xs font-bold text-white/80 uppercase tracking-wider mb-2 font-mono">
                Demonstrated Competencies:
              </h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {passportData.competencies?.map((c: any) => (
                  <div
                    key={c.id}
                    className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-white font-mono">{c.code}: </span>
                      <span className="text-white/80">{c.name}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                      {c.level}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Credentials & QR */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div className="text-xs text-white/50 font-mono">
                {passportData.certificates?.length || 0} Cryptographically Audited Certificates
              </div>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors border border-white/10"
              >
                <Printer className="w-4 h-4" /> Print Passport
              </button>
            </div>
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
          setShowQuizModal(true);
        }}
      />

      {/* AI MCQ QUIZ GENERATOR MODAL */}
      <QuizGeneratorModal
        isOpen={showQuizModal}
        onClose={() => setShowQuizModal(false)}
        defaultNotes={prefilledNotesForQuiz}
      />

      {/* RATE TRAINER MODAL */}
      {ratingTrainerModalUser && (
        <RateTrainerModal
          trainerId={ratingTrainerModalUser.id}
          trainerName={ratingTrainerModalUser.name}
          courseId={ratingTrainerModalUser.courseId}
          courseTitle={ratingTrainerModalUser.courseTitle}
          isOpen={!!ratingTrainerModalUser}
          onClose={() => setRatingTrainerModalUser(null)}
          onSuccess={() => loadData()}
        />
      )}
    </div>
  );
};

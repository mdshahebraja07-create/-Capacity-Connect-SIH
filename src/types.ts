export type UserRole = 'ADMIN' | 'TRAINER' | 'TRAINEE';
export type UserStatus = 'PENDING' | 'APPROVED' | 'SUSPENDED' | 'REJECTED';
export type CourseDifficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type CourseStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type CompetencyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
export type AssessmentType = 'PRE_TEST' | 'POST_TEST' | 'STANDALONE';
export type CertificateStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  fullName: string;
  avatarUrl?: string | null;
  phone?: string | null;
  location?: string | null;
  bio?: string | null;
  qualifications?: string | null;
  education?: string | null;
  workExperience?: string | null;
  skills?: string[] | null;
  interests?: string | null;
  careerGoals?: string | null;
  expertise?: string | null;
  subjects?: string[] | null;
  yearsExperience?: number | null;
  organization?: string | null;
  department?: string | null;
  rejectionReason?: string | null;
  isEmailVerified?: boolean;
  createdAt?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  subject: string;
  difficulty: CourseDifficulty;
  trainer_id: string;
  trainer_name?: string;
  trainer_avatar?: string | null;
  trainer_bio?: string | null;
  trainer_expertise?: string | null;
  trainer_experience?: number | null;
  duration: string;
  objectives?: string | null;
  prerequisites?: string | null;
  thumbnail_url?: string | null;
  status: CourseStatus;
  organization?: string | null;
  created_at: string;
  module_count?: number;
  enrollment_count?: number;
  modules?: CourseModule[];
  competencies?: Competency[];
  assessments?: Assessment[];
  enrollment?: CourseEnrollment | null;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description?: string | null;
  order_index: number;
  learning_objectives?: string | null;
  content?: string | null;
  video_url?: string | null;
  duration_minutes: number;
}

export interface CourseEnrollment {
  id: string;
  course_id: string;
  trainee_id: string;
  progress: number;
  completedModules: string[];
  is_completed: boolean;
  completed_at?: string | null;
  enrolled_at: string;
  course_title?: string;
  course_category?: string;
  course_difficulty?: CourseDifficulty;
  trainer_name?: string;
  total_modules?: number;
}

export interface Competency {
  id: string;
  name: string;
  code: string;
  category: string;
  description: string;
  level_provided?: CompetencyLevel;
  mapped_courses?: number;
  mapped_trainers?: number;
}

export interface TraineeCompetencyGap {
  id: string;
  name: string;
  code: string;
  category: string;
  currentLevel: CompetencyLevel;
  targetLevel: CompetencyLevel;
  currentLevelIndex: number;
  targetLevelIndex: number;
  gapScore: number;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  lastAssessedAt: string | null;
  recommendedCourses: Array<{
    id: string;
    title: string;
    category: string;
    difficulty: string;
    trainerName: string;
  }>;
  recommendedTrainers: Array<{
    id: string;
    fullName: string;
    expertise: string;
    experience: number;
  }>;
}

export interface MatchedTrainer {
  trainerId: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  expertise: string;
  experienceYears: number;
  organization: string;
  matchScore: number;
  matchPercentage: number;
  matchedCompetencies: string[];
  reasons: string[];
}

export interface Assessment {
  id: string;
  course_id?: string | null;
  course_title?: string;
  title: string;
  description?: string | null;
  type: AssessmentType;
  time_limit_minutes: number;
  pass_percentage: number;
  max_attempts: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  deadline?: string | null;
  question_count?: number;
  questions?: AssessmentQuestion[];
  completedAttempts?: number;
}

export interface AssessmentQuestion {
  id: string;
  questionText: string;
  orderIndex: number;
  points: number;
  explanation?: string | null;
  options: AssessmentOption[];
}

export interface AssessmentOption {
  id: string;
  option_text: string;
  order_index: number;
}

export interface AssessmentAttempt {
  id: string;
  assessment_id: string;
  assessment_title: string;
  assessment_type: AssessmentType;
  attempt_number: number;
  submitted_at: string;
  score_percentage: number;
  is_passed: boolean;
  total_questions: number;
  correct_answers: number;
  pass_percentage: number;
  course_id?: string | null;
  course_title?: string | null;
}

export interface Certificate {
  id: string;
  certificate_number: string;
  issue_date: string;
  expiry_date?: string | null;
  status: CertificateStatus;
  issuing_organization: string;
  verification_url: string;
  qr_code_data: string;
  trainee_id?: string;
  trainee_name: string;
  trainee_email?: string;
  course_id?: string;
  course_title: string;
  course_category?: string;
  course_difficulty?: string;
  trainer_name: string;
  revocation_reason?: string | null;
  revoked_at?: string | null;
}

export interface ResourceItem {
  id: string;
  title: string;
  description?: string | null;
  trainer_id: string;
  trainer_name?: string;
  course_id?: string | null;
  course_title?: string | null;
  module_id?: string | null;
  file_type: string;
  file_size: number;
  file_name: string;
  storage_path: string;
  version: number;
  is_active: boolean;
  visibility: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'APPROVAL' | 'CERTIFICATE' | 'COURSE_ASSIGNMENT' | 'COMPETENCY_UPDATE' | string;
  is_read: boolean;
  link_url?: string | null;
  created_at: string;
}

export interface AuditLogItem {
  id: string;
  actor_id: string;
  actor_email: string;
  actor_role: UserRole;
  action: string;
  target_type: string;
  target_id?: string | null;
  ip_address?: string | null;
  metadata?: any;
  created_at: string;
}

export interface AdminAnalyticsData {
  overview: {
    totalTrainees: number;
    approvedTrainers: number;
    pendingTrainers: number;
    totalCourses: number;
    publishedCourses: number;
    totalEnrollments: number;
    completedEnrollments: number;
    completionRate: number;
    avgProgress: number;
    totalAttempts: number;
    passedAttempts: number;
    avgAssessmentScore: number;
    totalCertificates: number;
  };
  competencyHeatmap: Array<{
    category: string;
    beginner_count: string | number;
    intermediate_count: string | number;
    advanced_count: string | number;
    expert_count: string | number;
    total_assessed: string | number;
  }>;
  skillShortages: Array<{
    name: string;
    code: string;
    category: string;
    learners_count: string | number;
    critical_gap_count: string | number;
  }>;
  improvementTrends: Array<{
    courseTitle: string;
    preScore: number;
    postScore: number;
    delta: number;
  }>;
}

export interface TraineeStreakData {
  currentStreak: number;
  longestStreak: number;
  totalActivitiesCount: number;
  totalLearningMinutes: number;
  isActiveToday: boolean;
  recentActivityDays: string[];
}

export type CompetencyGap = TraineeCompetencyGap | any;

export interface TraineeStudyDay {
  date: string;
  day: string;
  hours: number;
  cumulativeHours: number;
  progressPercentage: number;
  modulesCompleted?: number;
}

export interface TraineeCourseProgressItem {
  courseId: string;
  courseTitle: string;
  category: string;
  progress: number;
  hoursStudied: number;
  totalHours: number;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'NOT_STARTED';
}

export interface TraineeAnalyticsData {
  learningStreakDays?: number;
  totalMinutesLearned?: number;
  totalHoursLearned?: number;
  completedCoursesCount?: number;
  inProgressCoursesCount?: number;
  certificatesCount?: number;
  averageScore?: number;
  overallProgress?: number;
  weeklyGoalHours?: number;
  weeklyHoursLogged?: number;
  studyHoursHistory?: TraineeStudyDay[];
  courseProgressBreakdown?: TraineeCourseProgressItem[];
  courses?: {
    enrolled: number;
    completed: number;
    avgProgress: number;
  };
  streak?: {
    currentStreak: number;
    totalDays: number;
    totalDurationMinutes: number;
    lastActiveDate: string | null;
  };
  assessments?: {
    totalTaken: number;
    passed: number;
    avgScore: number;
  };
  certificatesEarned?: number;
}

export interface GuidanceProvider {
  id: string;
  name: string;
  email: string;
  title: string;
  expertise: string;
  department?: string;
  bio?: string | null;
  avatar_url?: string | null;
  avatarUrl?: string | null;
  availability?: string;
  status: 'ACTIVE' | 'INACTIVE';
  doubtsCount?: number;
  resolvedDoubtsCount?: number;
  createdAt?: string;
}

export interface TrainerPerformanceScore {
  performanceScore: number;
  overallRating: string;
  totalReviews: number;
  breakdown: {
    satisfaction: number;
    lectureExcellence: number;
    completionRate: number;
    doubtResponsiveness: number;
  };
  metrics: {
    communicationRating: string;
    knowledgeRating: string;
    supportRating: string;
    totalLectureReviews: number;
    avgLectureRating: string;
  };
  distribution: Record<number, number>;
  reviews?: TrainerReview[];
  userReview?: TrainerReview | null;
}

export interface TrainerReview {
  id: string;
  rating: number;
  communication_rating: number;
  knowledge_rating: number;
  support_rating: number;
  comment?: string | null;
  created_at: string;
  trainee_name: string;
  trainee_avatar?: string | null;
  course_title?: string | null;
}

export interface LectureRating {
  moduleId: string;
  totalReviews: number;
  avgRating: string;
  avgClarity: string;
  avgPace: string;
  reviews: Array<{
    id: string;
    rating: number;
    clarity_rating: number;
    pace_rating: number;
    comment?: string | null;
    created_at: string;
    author_name: string;
    author_avatar?: string | null;
  }>;
  userRating?: {
    id: string;
    rating: number;
    clarity_rating: number;
    pace_rating: number;
    comment?: string | null;
    created_at: string;
  } | null;
}

export interface Doubt {
  id: string;
  trainee_id: string;
  target_type: 'TRAINER' | 'GUIDANCE_PROVIDER';
  trainer_id?: string | null;
  guidance_provider_id?: string | null;
  course_id?: string | null;
  module_id?: string | null;
  title: string;
  description: string;
  priority: 'LOW' | 'NORMAL' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'ANSWERED' | 'RESOLVED';
  created_at: string;
  updated_at: string;
  trainee_name?: string;
  trainee_avatar?: string | null;
  trainer_name?: string | null;
  trainer_avatar?: string | null;
  guidance_provider_name?: string | null;
  guidance_provider_title?: string | null;
  guidance_provider_avatar?: string | null;
  course_title?: string | null;
  module_title?: string | null;
  repliesCount?: number;
}

export interface DoubtReply {
  id: string;
  doubt_id: string;
  author_id: string;
  author_name: string;
  author_role: UserRole | 'GUIDANCE_PROVIDER';
  author_avatar?: string | null;
  content: string;
  is_solution: boolean;
  created_at: string;
}

export interface LearningPathStep {
  id: string;
  stepNumber: number;
  phase: 'FOUNDATION' | 'CORE' | 'MASTERY';
  competencyId: string;
  competencyName: string;
  code: string;
  category: string;
  currentLevel: CompetencyLevel;
  targetLevel: CompetencyLevel;
  gapScore: number;
  priority: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  estimatedHours: number;
  rationale?: string;
  practicalProject?: string;
  keyTopics?: string[];
  verificationCriteria?: string;
  matchedCourseId?: string | null;
  course?: {
    id: string;
    title: string;
    category?: string;
    difficulty?: CourseDifficulty;
  } | null;
  trainer?: {
    id: string;
    fullName: string;
    expertise?: string;
  } | null;
  status: 'RECOMMENDED' | 'IN_PROGRESS' | 'COMPLETED';
  progress: number;
}

export interface AiLearningPathPlan {
  id?: string;
  title: string;
  targetRole: string;
  pace: 'FAST_TRACK' | 'BALANCED' | 'IN_DEPTH';
  weeklyHours: number;
  pedagogicalRationale: string;
  summary: string;
  totalEstimatedHours: number;
  estimatedWeeks: number;
  generatedBy: 'gemini_ai' | 'smart_sequencer';
  milestones: LearningPathStep[];
  createdAt?: string;
  isActive?: boolean;
}

// Digital Badge & Achievement Types
export type BadgeTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';
export type BadgeCategory = 'LEARNING_PATH' | 'MILESTONES' | 'COURSES' | 'ASSESSMENTS' | 'STREAKS' | 'COMMUNITY';

export interface DigitalBadge {
  id: string;
  title: string;
  description: string;
  category: BadgeCategory;
  tier: BadgeTier;
  iconName: string;
  criteria: string;
  xpReward: number;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  unlockedAt?: string | null;
  isUnlocked: boolean;
  progress: number; // 0 - 100
  targetCount: number;
  currentCount: number;
  milestoneContext?: string;
  verificationHash: string;
  colorScheme: {
    accent: string;
    border: string;
    bg: string;
    gradient: string;
  };
}

export interface UserAchievementSummary {
  totalBadges: number;
  unlockedCount: number;
  totalXp: number;
  rankTitle: string;
  nextTierBadges: DigitalBadge[];
  recentUnlocks: DigitalBadge[];
  badges: DigitalBadge[];
}

export interface VeoVideoGenerationRequest {
  imageBase64: string;
  prompt?: string;
  aspectRatio: '16:9' | '9:16';
}

export interface VeoGeneratedVideoItem {
  id: string;
  videoUrl: string;
  prompt?: string;
  aspectRatio: '16:9' | '9:16';
  thumbnailUrl?: string;
  badgeId?: string;
  badgeTitle?: string;
  createdAt: string;
}

export interface LeaderboardEntry {
  userId: string;
  fullName: string;
  avatarUrl?: string;
  email?: string;
  organization?: string;
  department?: string;
  rank: number;
  previousRank?: number;
  totalBadges: number;
  totalXp: number;
  rankTitle: string;
  completedMilestones: number;
  streakDays: number;
  topBadge?: {
    id: string;
    title: string;
    iconName: string;
    tier: BadgeTier;
  };
  badgeBreakdown: {
    diamond: number;
    platinum: number;
    gold: number;
    silver: number;
    bronze: number;
  };
  isCurrentUser: boolean;
  highlightAchievement?: string;
}

export interface LeaderboardResponse {
  timeframe: 'all_time' | 'monthly' | 'weekly';
  leaderboard: LeaderboardEntry[];
  currentUserRank: (LeaderboardEntry & {
    percentile?: string;
    aheadOfCount?: number;
    xpToNextRank?: number;
    nextRankUser?: string;
  }) | null;
  cohortStats: {
    totalTrainees: number;
    totalAchievementsEarned: number;
    averageBadgesPerTrainee: number;
    topCategory: string;
  };
}

// Question & Smart Assignment Types
export type SmartQuestionType = 'MCQ' | 'TRUE_FALSE' | 'FILL_BLANK';

export interface SmartQuestionReviewItem {
  id: string;
  type: SmartQuestionType;
  questionText: string;
  options: string[]; // For MCQ: 4 options, For TRUE_FALSE: ['True', 'False'], For FILL_BLANK: empty or accepted answers
  correctIndex?: number; // For MCQ & TRUE_FALSE
  fillBlankAnswer?: string; // For FILL_BLANK
  explanation: string;
  points: number;
  topic?: string;
}

export interface PublishAssessmentPayload {
  courseId: string;
  title: string;
  description?: string;
  type: AssessmentType;
  timeLimitMinutes: number;
  passPercentage: number;
  maxAttempts: number;
  questions: SmartQuestionReviewItem[];
}

// Advanced Trainer Dashboard Analytics
export interface WeakestTopicStat {
  topic: string;
  averageScore: number;
  failCount: number;
  recommendation: string;
}

export interface AtRiskTraineeItem {
  traineeId: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  courseTitle: string;
  progress: number;
  averageScore: number;
  lastActiveDaysAgo: number;
  riskFactor: string;
  riskLevel: 'HIGH' | 'MEDIUM';
}

export interface FeedbackReviewItem {
  id: string;
  traineeName: string;
  traineeAvatar?: string | null;
  courseTitle: string;
  rating: number;
  comment: string;
  date: string;
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'CRITICAL';
}

export interface AdvancedTrainerDashboardData {
  // Core 9 requested metrics
  totalTrainees: number;
  activeTrainees: number;
  courseCompletionRate: number;
  averageAssignmentScore: number;
  weakestTopics: WeakestTopicStat[];
  atRiskTrainees: AtRiskTraineeItem[];
  assignmentCompletionRate: number;
  questionnaireParticipationRate: number;
  feedbackAnalysis: {
    averageRating: number;
    totalReviews: number;
    positiveSentimentRate: number;
    ratingBreakdown: { stars: number; count: number; percentage: number }[];
    recentFeedback: FeedbackReviewItem[];
  };
  // Course and system summaries
  courses: Course[];
  assessmentPerformance: any[];
  resourcesCount: number;
  totalResourceBytes: number;
}

// AI Skill Gap Analysis
export interface AiSkillGapAnalysisResult {
  targetRole: string;
  overallReadiness: number; // e.g. 68%
  executiveSummary: string;
  strengths: {
    name: string;
    level: string;
    description: string;
  }[];
  criticalGaps: {
    name: string;
    currentLevel: string;
    requiredLevel: string;
    gapScore: number;
    severity: 'CRITICAL' | 'MODERATE' | 'LOW';
    pedagogicalRationale: string;
    recommendedCourse?: {
      id: string;
      title: string;
      category: string;
      duration: string;
    };
  }[];
  strategicActionPlan: {
    phase: string;
    focus: string;
    estimatedWeeks: number;
    actionItems: string[];
  }[];
  industryDemandBenchmark: {
    demandLevel: 'VERY_HIGH' | 'HIGH' | 'STEADY';
    averageSalaryRange: string;
    topHiringSectors: string[];
  };
}

// Skill-Based Opportunity Matching
export interface OpportunityItem {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  type: 'FULL_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'PROJECT';
  workplaceType: 'REMOTE' | 'HYBRID' | 'ONSITE';
  salaryRange: string;
  description: string;
  requiredCompetencies: {
    competencyId: string;
    name: string;
    category: string;
    minimumLevel: CompetencyLevel;
  }[];
  postedAt: string;
  deadline?: string;
  applicantCount: number;
  matchScore?: number; // Calculated 0-100%
  skillsPossessed?: string[];
  skillsToAcquire?: {
    name: string;
    currentLevel: string;
    requiredLevel: string;
    suggestedCourseId?: string;
    suggestedCourseTitle?: string;
  }[];
  isApplied?: boolean;
}


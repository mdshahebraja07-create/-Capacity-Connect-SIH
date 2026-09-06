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
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'APPROVAL' | 'CERTIFICATE';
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

export interface TraineeAnalyticsData {
  learningStreakDays?: number;
  totalMinutesLearned?: number;
  completedCoursesCount?: number;
  inProgressCoursesCount?: number;
  certificatesCount?: number;
  averageScore?: number;
}

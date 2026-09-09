import { pgTable, text, integer, boolean, timestamp } from 'drizzle-orm/pg-core';

// 1. Users / Profiles
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull(), // 'ADMIN' | 'TRAINER' | 'TRAINEE'
  status: text('status').notNull().default('PENDING'), // 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED'
  isEmailVerified: boolean('is_email_verified').notNull().default(false),
  emailVerificationToken: text('email_verification_token'),
  passwordResetToken: text('password_reset_token'),
  passwordResetExpires: timestamp('password_reset_expires'),
  
  // Profile Information
  fullName: text('full_name').notNull(),
  avatarUrl: text('avatar_url'),
  phone: text('phone'),
  location: text('location'),
  bio: text('bio'),
  qualifications: text('qualifications'),
  education: text('education'),
  workExperience: text('work_experience'),
  skills: text('skills'), // JSON string array
  interests: text('interests'),
  careerGoals: text('career_goals'),
  expertise: text('expertise'), // for trainers
  subjects: text('subjects'), // JSON string array for trainers
  yearsExperience: integer('years_experience').default(0),
  rejectionReason: text('rejection_reason'),
  organization: text('organization').default('Capacity Connect Hub'),
  department: text('department').default('General'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// 2. Courses
export const courses = pgTable('courses', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  subject: text('subject').notNull(),
  difficulty: text('difficulty').notNull().default('INTERMEDIATE'), // 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
  trainerId: text('trainer_id').notNull().references(() => users.id),
  duration: text('duration').notNull(),
  objectives: text('objectives').notNull(),
  prerequisites: text('prerequisites'),
  thumbnailUrl: text('thumbnail_url'),
  status: text('status').notNull().default('DRAFT'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  organization: text('organization').default('Capacity Connect Hub'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// 3. Course Modules
export const courseModules = pgTable('course_modules', {
  id: text('id').primaryKey(),
  courseId: text('course_id').notNull().references(() => courses.id),
  title: text('title').notNull(),
  description: text('description'),
  orderIndex: integer('order_index').notNull().default(0),
  learningObjectives: text('learning_objectives'),
  content: text('content'),
  videoUrl: text('video_url'),
  durationMinutes: integer('duration_minutes').default(20),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 4. Enrollments
export const courseEnrollments = pgTable('course_enrollments', {
  id: text('id').primaryKey(),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  courseId: text('course_id').notNull().references(() => courses.id),
  progress: integer('progress').notNull().default(0),
  completedModules: text('completed_modules').default('[]'), // JSON array of module IDs
  isCompleted: boolean('is_completed').notNull().default(false),
  completedAt: timestamp('completed_at'),
  enrolledAt: timestamp('enrolled_at').notNull().defaultNow(),
});

// 5. Trainer Resource Library
export const resources = pgTable('resources', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  trainerId: text('trainer_id').notNull().references(() => users.id),
  courseId: text('course_id').references(() => courses.id),
  moduleId: text('module_id').references(() => courseModules.id),
  fileType: text('file_type').notNull(), // 'video' | 'pdf' | 'presentation' | 'document' | 'image'
  fileSize: integer('file_size').notNull(),
  fileName: text('file_name').notNull(),
  storagePath: text('storage_path').notNull(),
  version: integer('version').notNull().default(1),
  isActive: boolean('is_active').notNull().default(true),
  visibility: text('visibility').notNull().default('COURSE_ONLY'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 6. Resource Versions (Audit & History)
export const resourceVersions = pgTable('resource_versions', {
  id: text('id').primaryKey(),
  resourceId: text('resource_id').notNull().references(() => resources.id),
  versionNumber: integer('version_number').notNull(),
  fileName: text('file_name').notNull(),
  storagePath: text('storage_path').notNull(),
  fileSize: integer('file_size').notNull(),
  uploadedBy: text('uploaded_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 7. Assessments
export const assessments = pgTable('assessments', {
  id: text('id').primaryKey(),
  courseId: text('course_id').references(() => courses.id),
  title: text('title').notNull(),
  description: text('description'),
  type: text('type').notNull().default('STANDALONE'), // 'PRE_TEST' | 'POST_TEST' | 'STANDALONE' | 'QUESTIONNAIRE'
  timeLimitMinutes: integer('time_limit_minutes').notNull().default(30),
  passPercentage: integer('pass_percentage').notNull().default(70),
  maxAttempts: integer('max_attempts').notNull().default(3),
  status: text('status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  deadline: timestamp('deadline'),
  createdBy: text('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 8. Assessment Questions
export const assessmentQuestions = pgTable('assessment_questions', {
  id: text('id').primaryKey(),
  assessmentId: text('assessment_id').notNull().references(() => assessments.id),
  questionText: text('question_text').notNull(),
  orderIndex: integer('order_index').notNull().default(0),
  explanation: text('explanation'),
  points: integer('points').default(1),
});

// 9. Assessment Options
export const assessmentOptions = pgTable('assessment_options', {
  id: text('id').primaryKey(),
  questionId: text('question_id').notNull().references(() => assessmentQuestions.id),
  optionText: text('option_text').notNull(),
  isCorrect: boolean('is_correct').notNull().default(false),
  orderIndex: integer('order_index').notNull().default(0),
});

// 10. Assessment Attempts
export const assessmentAttempts = pgTable('assessment_attempts', {
  id: text('id').primaryKey(),
  assessmentId: text('assessment_id').notNull().references(() => assessments.id),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  attemptNumber: integer('attempt_number').notNull().default(1),
  startedAt: timestamp('started_at').notNull().defaultNow(),
  submittedAt: timestamp('submitted_at'),
  scorePercentage: integer('score_percentage'),
  isPassed: boolean('is_passed'),
  totalQuestions: integer('total_questions').notNull().default(0),
  correctAnswers: integer('correct_answers').notNull().default(0),
  userAnswers: text('user_answers'), // JSON string: { questionId: optionId }
});

// 11. Competency Framework
export const competencies = pgTable('competencies', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  code: text('code').notNull().unique(),
  category: text('category').notNull(), // 'Technical' | 'Leadership' | 'Operational' | 'Compliance' | 'Digital Literacy'
  description: text('description').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 12. Trainee Competencies (Level tracking & target)
export const traineeCompetencies = pgTable('trainee_competencies', {
  id: text('id').primaryKey(),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  competencyId: text('competency_id').notNull().references(() => competencies.id),
  currentLevel: text('current_level').notNull().default('BEGINNER'), // 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
  targetLevel: text('target_level').notNull().default('ADVANCED'),
  lastAssessedAt: timestamp('last_assessed_at').defaultNow(),
});

// 13. Course Competency Mapping
export const courseCompetencies = pgTable('course_competencies', {
  id: text('id').primaryKey(),
  courseId: text('course_id').notNull().references(() => courses.id),
  competencyId: text('competency_id').notNull().references(() => competencies.id),
  levelProvided: text('level_provided').notNull().default('INTERMEDIATE'),
});

// 14. Trainer Competencies (Expertise mapping)
export const trainerCompetencies = pgTable('trainer_competencies', {
  id: text('id').primaryKey(),
  trainerId: text('trainer_id').notNull().references(() => users.id),
  competencyId: text('competency_id').notNull().references(() => competencies.id),
  expertiseLevel: text('expertise_level').notNull().default('EXPERT'),
});

// 15. Digital Certificates
export const certificates = pgTable('certificates', {
  id: text('id').primaryKey(),
  certificateNumber: text('certificate_number').notNull().unique(),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  courseId: text('course_id').notNull().references(() => courses.id),
  trainerId: text('trainer_id').notNull().references(() => users.id),
  issuingOrganization: text('issuing_organization').notNull().default('Capacity Connect'),
  issueDate: timestamp('issue_date').notNull().defaultNow(),
  expiryDate: timestamp('expiry_date'),
  status: text('status').notNull().default('ACTIVE'), // 'ACTIVE' | 'REVOKED' | 'EXPIRED'
  revocationReason: text('revocation_reason'),
  revokedAt: timestamp('revoked_at'),
  revokedBy: text('revoked_by').references(() => users.id),
  verificationUrl: text('verification_url').notNull(),
  qrCodeData: text('qr_code_data'),
});

// 16. Announcements
export const announcements = pgTable('announcements', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  category: text('category').notNull().default('GENERAL'), // 'GENERAL' | 'ACHIEVEMENT' | 'COURSE_LAUNCH' | 'MAINTENANCE'
  status: text('status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  authorId: text('author_id').notNull().references(() => users.id),
  publishedAt: timestamp('published_at').defaultNow(),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 17. Achievements
export const achievements = pgTable('achievements', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  icon: text('icon').notNull().default('Award'),
  criteria: text('criteria').notNull(),
  category: text('category').notNull().default('MILESTONE'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 18. Trainee Achievements
export const traineeAchievements = pgTable('trainee_achievements', {
  id: text('id').primaryKey(),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  achievementId: text('achievement_id').notNull().references(() => achievements.id),
  earnedAt: timestamp('earned_at').defaultNow(),
});

// 19. Learning Activity (Streak & Time tracking)
export const learningActivity = pgTable('learning_activity', {
  id: text('id').primaryKey(),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  activityDate: text('activity_date').notNull(), // 'YYYY-MM-DD'
  durationMinutes: integer('duration_minutes').notNull().default(0),
  activityType: text('activity_type').notNull(), // 'MODULE' | 'ASSESSMENT' | 'RESOURCE_VIEW'
  createdAt: timestamp('created_at').defaultNow(),
});

// 20. Notifications
export const notifications = pgTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: text('type').notNull().default('INFO'), // 'INFO' | 'SUCCESS' | 'WARNING' | 'APPROVAL' | 'CERTIFICATE'
  isRead: boolean('is_read').notNull().default(false),
  linkUrl: text('link_url'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 21. Course Feedback & Ratings
export const courseFeedback = pgTable('course_feedback', {
  id: text('id').primaryKey(),
  courseId: text('course_id').notNull().references(() => courses.id),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  rating: integer('rating').notNull(), // 1 - 5
  comment: text('comment'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 22. Course Discussions / Q&A
export const courseDiscussions = pgTable('course_discussions', {
  id: text('id').primaryKey(),
  courseId: text('course_id').notNull().references(() => courses.id),
  userId: text('user_id').notNull().references(() => users.id),
  parentId: text('parent_id'),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 23. Audit Logs
export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),
  actorId: text('actor_id').notNull(),
  actorEmail: text('actor_email').notNull(),
  actorRole: text('actor_role').notNull(),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id'),
  ipAddress: text('ip_address'),
  metadata: text('metadata'), // JSON string
  createdAt: timestamp('created_at').defaultNow(),
});

// 24. System Settings
export const systemSettings = pgTable('system_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 25. Guidance Providers (Added & Managed by Admin)
export const guidanceProviders = pgTable('guidance_providers', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  title: text('title').notNull(), // e.g., 'Senior Cloud Architect & Career Mentor'
  expertise: text('expertise').notNull(), // e.g., 'Distributed Systems, DevOps, Career Guidance'
  department: text('department').default('General'),
  bio: text('bio'),
  avatarUrl: text('avatar_url'),
  availability: text('availability').default('Mon-Fri 9:00 AM - 5:00 PM EST'),
  status: text('status').notNull().default('ACTIVE'), // 'ACTIVE' | 'INACTIVE'
  createdBy: text('created_by').references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// 26. Trainer Ratings & Reviews
export const trainerRatings = pgTable('trainer_ratings', {
  id: text('id').primaryKey(),
  trainerId: text('trainer_id').notNull().references(() => users.id),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  courseId: text('course_id').references(() => courses.id),
  rating: integer('rating').notNull(), // 1 - 5
  communicationRating: integer('communication_rating').default(5),
  knowledgeRating: integer('knowledge_rating').default(5),
  supportRating: integer('support_rating').default(5),
  comment: text('comment'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 27. Lecture (Module) Ratings
export const lectureRatings = pgTable('lecture_ratings', {
  id: text('id').primaryKey(),
  moduleId: text('module_id').notNull().references(() => courseModules.id),
  courseId: text('course_id').notNull().references(() => courses.id),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  rating: integer('rating').notNull(), // 1 - 5
  clarityRating: integer('clarity_rating').default(5),
  paceRating: integer('pace_rating').default(5),
  comment: text('comment'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 28. Doubts (Discussion with Trainer or Guidance Provider)
export const doubts = pgTable('doubts', {
  id: text('id').primaryKey(),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  targetType: text('target_type').notNull(), // 'TRAINER' | 'GUIDANCE_PROVIDER'
  trainerId: text('trainer_id').references(() => users.id),
  guidanceProviderId: text('guidance_provider_id').references(() => guidanceProviders.id),
  courseId: text('course_id').references(() => courses.id),
  moduleId: text('module_id').references(() => courseModules.id),
  title: text('title').notNull(),
  description: text('description').notNull(),
  priority: text('priority').notNull().default('NORMAL'), // 'LOW' | 'NORMAL' | 'URGENT'
  status: text('status').notNull().default('OPEN'), // 'OPEN' | 'IN_PROGRESS' | 'ANSWERED' | 'RESOLVED'
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// 29. Doubt Replies (Threaded discussions)
export const doubtReplies = pgTable('doubt_replies', {
  id: text('id').primaryKey(),
  doubtId: text('doubt_id').notNull().references(() => doubts.id),
  authorId: text('author_id').notNull(),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull(), // 'TRAINEE' | 'TRAINER' | 'ADMIN' | 'GUIDANCE_PROVIDER'
  content: text('content').notNull(),
  isSolution: boolean('is_solution').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 30. Trainee Learning Path Milestones
export const traineeLearningMilestones = pgTable('trainee_learning_milestones', {
  id: text('id').primaryKey(),
  traineeId: text('trainee_id').notNull().references(() => users.id),
  milestoneIndex: integer('milestone_index').notNull(),
  phase: text('phase').notNull().default('FOUNDATION'), // 'FOUNDATION' | 'CORE' | 'MASTERY'
  title: text('title').notNull(),
  description: text('description'),
  competencyId: text('competency_id').references(() => competencies.id),
  courseId: text('course_id').references(() => courses.id),
  estimatedHours: integer('estimated_hours').default(10),
  isCompleted: boolean('is_completed').notNull().default(false),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 31. User Digital Badges & Achievements
export const userBadges = pgTable('user_badges', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  badgeId: text('badge_id').notNull(),
  unlockedAt: timestamp('unlocked_at').notNull().defaultNow(),
  progress: integer('progress').notNull().default(100),
  milestoneContext: text('milestone_context'),
  verificationHash: text('verification_hash').notNull(),
});

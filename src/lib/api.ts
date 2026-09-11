const API_BASE = '/api';

export function getStoredToken(): string | null {
  return localStorage.getItem('cc_auth_token');
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem('cc_auth_token', token);
  } else {
    localStorage.removeItem('cc_auth_token');
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data as T;
}

// Auth APIs
export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<{ message: string; token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: any) =>
    apiRequest<{ message: string; user: any; token?: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  googleAuth: (payload: {
    credential?: string;
    email?: string;
    fullName?: string;
    avatarUrl?: string;
    role?: string;
    googleId?: string;
  }) =>
    apiRequest<{ message: string; token: string; user: any }>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: () => apiRequest<{ user: any }>('/auth/profile'),

  updateProfile: (data: any) =>
    apiRequest<{ message: string; user: any }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  forgotPassword: (email: string) =>
    apiRequest<{ success: boolean; message: string; resetUrl?: string; token?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  verifyResetToken: (token: string) =>
    apiRequest<{ valid: boolean; email?: string; fullName?: string; error?: string }>(
      `/auth/verify-reset-token?token=${encodeURIComponent(token)}`
    ),

  resetPassword: (token: string, newPassword: string) =>
    apiRequest<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    }),
};

// Users APIs
export const usersApi = {
  list: (params?: { search?: string; role?: string; status?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.role) q.set('role', params.role);
    if (params?.status) q.set('status', params.status);
    if (params?.limit) q.set('limit', String(params.limit));
    return apiRequest<{ users: any[]; trainers?: any[]; total: number }>(`/users?${q.toString()}`);
  },

  getPublicTrainers: (params?: { search?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.limit) q.set('limit', String(params.limit));
    return apiRequest<{ trainers: any[]; users: any[]; total: number }>(`/users/trainers?${q.toString()}`);
  },

  getPendingTrainers: () =>
    apiRequest<{ pendingTrainers: any[]; count: number }>('/users/pending-approvals'),

  approve: (id: string) =>
    apiRequest<{ message: string }>(`/users/${id}/approve`, { method: 'POST' }),

  reject: (id: string, reason: string) =>
    apiRequest<{ message: string }>(`/users/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  suspend: (id: string) =>
    apiRequest<{ message: string }>(`/users/${id}/suspend`, { method: 'POST' }),

  restore: (id: string) =>
    apiRequest<{ message: string }>(`/users/${id}/restore`, { method: 'POST' }),
};

// Courses APIs
export const coursesApi = {
  list: (params?: { category?: string; difficulty?: string; search?: string; status?: string; trainerId?: string }) => {
    const q = new URLSearchParams();
    if (params?.category) q.set('category', params.category);
    if (params?.difficulty) q.set('difficulty', params.difficulty);
    if (params?.search) q.set('search', params.search);
    if (params?.status) q.set('status', params.status);
    if (params?.trainerId) q.set('trainerId', params.trainerId);
    return apiRequest<{ courses: any[] }>(`/courses?${q.toString()}`);
  },

  getById: (id: string) => apiRequest<{ course: any }>(`/courses/${id}`),

  create: (data: any) =>
    apiRequest<{ message: string; courseId: string }>('/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: any) =>
    apiRequest<{ message: string }>(`/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  addModule: (courseId: string, moduleData: any) =>
    apiRequest<{ message: string; moduleId: string }>(`/courses/${courseId}/modules`, {
      method: 'POST',
      body: JSON.stringify(moduleData),
    }),

  enroll: (courseId: string) =>
    apiRequest<{ message: string; enrollmentId: string }>(`/courses/${courseId}/enroll`, {
      method: 'POST',
    }),

  completeModule: (courseId: string, moduleId: string, durationMinutes: number = 20) =>
    apiRequest<{ message: string; progress: number; isCompleted: boolean; completedModules: string[] }>(
      `/courses/${courseId}/complete-module`,
      {
        method: 'POST',
        body: JSON.stringify({ moduleId, durationMinutes }),
      }
    ),

  getMyEnrollments: () =>
    apiRequest<{ enrollments: any[] }>('/courses/trainee/my-enrollments'),
};

// Competency & Gap Analysis APIs
export const competenciesApi = {
  list: () => apiRequest<{ competencies: any[] }>('/competencies'),

  getTraineeGaps: () =>
    apiRequest<{ gaps: any[] }>('/competencies/trainee/gaps'),

  setTargetLevel: (competencyId: string, targetLevel: string) =>
    apiRequest<{ message: string }>('/competencies/trainee/set-target', {
      method: 'POST',
      body: JSON.stringify({ competencyId, targetLevel }),
    }),

  getMatchedTrainers: () =>
    apiRequest<{ matchedTrainers: any[] }>('/competencies/trainer-matching'),

  getLearningPath: () =>
    apiRequest<{
      learningPath: import('../types.ts').LearningPathStep[];
      plan?: import('../types.ts').AiLearningPathPlan;
      summary?: any;
      isAiGenerated?: boolean;
    }>('/competencies/learning-path'),

  generateLearningPath: (params?: {
    targetRole?: string;
    weeklyHours?: number;
    pace?: 'FAST_TRACK' | 'BALANCED' | 'IN_DEPTH';
    focusCompetencyIds?: string[];
    customGoalPrompt?: string;
  }) =>
    apiRequest<{
      plan: import('../types.ts').AiLearningPathPlan;
      learningPath: import('../types.ts').LearningPathStep[];
      summary: any;
      generatedBy: 'gemini_ai' | 'smart_sequencer';
    }>('/competencies/learning-path/generate', {
      method: 'POST',
      body: JSON.stringify(params || {}),
    }),

  resetLearningPath: () =>
    apiRequest<{ message: string }>('/competencies/learning-path/reset', {
      method: 'POST',
    }),

  toggleMilestone: (stepId: string, isCompleted: boolean) =>
    apiRequest<{
      message: string;
      isCompleted: boolean;
      newlyUnlockedBadges?: import('../types.ts').DigitalBadge[];
    }>(`/competencies/learning-path/milestones/${stepId}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ isCompleted }),
    }),

  create: (data: any) =>
    apiRequest<{ message: string; id: string }>('/competencies', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  analyzeSkillGapsWithAi: (targetRole?: string) =>
    apiRequest<{
      success: boolean;
      analysis: import('../types.ts').AiSkillGapAnalysisResult;
    }>('/competencies/ai-gap-analysis', {
      method: 'POST',
      body: JSON.stringify({ targetRole }),
    }),
};

// Assessment APIs
export const assessmentsApi = {
  list: (params?: { courseId?: string; type?: string }) => {
    const q = new URLSearchParams();
    if (params?.courseId) q.set('courseId', params.courseId);
    if (params?.type) q.set('type', params.type);
    return apiRequest<{ assessments: any[] }>(`/assessments?${q.toString()}`);
  },

  getForTaking: (id: string) =>
    apiRequest<{ assessment: any }>(`/assessments/${id}/take`),

  submit: (id: string, answers: Record<string, string>, startedAt?: string) =>
    apiRequest<{ message: string; result: any }>(`/assessments/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers, startedAt }),
    }),

  getMyHistory: () =>
    apiRequest<{ attempts: any[]; prePostComparisons: any[] }>('/assessments/trainee/history'),

  create: (data: any) =>
    apiRequest<{ message: string; assessmentId: string }>('/assessments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  aiGenerateQuestions: (params: {
    topic: string;
    courseTitle?: string;
    difficulty?: string;
    questionCount?: number;
    types?: string[];
    contextNotes?: string;
  }) =>
    apiRequest<{
      success: boolean;
      questions: import('../types.ts').SmartQuestionReviewItem[];
      generatedBy: 'gemini_ai' | 'smart_template';
      topic: string;
    }>('/assessments/ai-generate-questions', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  publishReviewed: (payload: import('../types.ts').PublishAssessmentPayload) =>
    apiRequest<{ message: string; assessmentId: string }>('/assessments/publish-reviewed', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateQuiz: (formData: FormData) =>
    apiRequest<{
      success: boolean;
      quiz: {
        title: string;
        sourceType: 'pdf' | 'notes';
        sourceName?: string;
        summary: string;
        questions: Array<{
          id: string;
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
          topic?: string;
        }>;
        generatedBy: 'gemini_ai' | 'smart_extractor';
      };
    }>('/assessments/generate-quiz', {
      method: 'POST',
      body: formData,
    }),
};

// Certificates APIs
export const certificatesApi = {
  verify: (id: string) =>
    apiRequest<{ certificate: any; isValid: boolean }>(`/certificates/verify/${id}`),

  issue: (courseId: string, traineeId?: string) =>
    apiRequest<{ message: string; certificateId: string; certificateNumber: string; verificationUrl: string }>(
      '/certificates/issue',
      {
        method: 'POST',
        body: JSON.stringify({ courseId, traineeId }),
      }
    ),

  getMyCertificates: () =>
    apiRequest<{ certificates: any[] }>('/certificates/trainee/my-certificates'),

  listAll: () =>
    apiRequest<{ certificates: any[] }>('/certificates'),

  revoke: (id: string, reason: string) =>
    apiRequest<{ message: string }>(`/certificates/${id}/revoke`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  getPassport: (traineeId: string) =>
    apiRequest<{ passport: any }>(`/certificates/passport/${traineeId}`),
};

// Resources APIs
export const resourcesApi = {
  list: (params?: { courseId?: string; trainerId?: string }) => {
    const q = new URLSearchParams();
    if (params?.courseId) q.set('courseId', params.courseId);
    if (params?.trainerId) q.set('trainerId', params.trainerId);
    return apiRequest<{ resources: any[] }>(`/resources?${q.toString()}`);
  },

  upload: (formData: FormData) =>
    apiRequest<{ message: string; resource: any }>('/resources/upload', {
      method: 'POST',
      body: formData,
    }),

  uploadNewVersion: (resourceId: string, formData: FormData) =>
    apiRequest<{ message: string; version: number; fileName: string }>(`/resources/${resourceId}/version`, {
      method: 'POST',
      body: formData,
    }),

  getVersionHistory: (resourceId: string) =>
    apiRequest<{ versions: any[] }>(`/resources/${resourceId}/versions`),
};

// Analytics APIs
export const analyticsApi = {
  getAdminStats: () => apiRequest<any>('/analytics/admin'),
  getTrainerStats: () => apiRequest<import('../types.ts').AdvancedTrainerDashboardData>('/analytics/trainer'),
  getTraineeStats: () => apiRequest<any>('/analytics/trainee'),
};

// Skill-Based Opportunity Matching APIs
export const opportunitiesApi = {
  list: () =>
    apiRequest<{ opportunities: import('../types.ts').OpportunityItem[]; totalCount: number }>('/opportunities'),

  apply: (id: string) =>
    apiRequest<{ success: boolean; message: string; applicantCount: number }>(`/opportunities/${id}/apply`, {
      method: 'POST',
    }),

  create: (data: any) =>
    apiRequest<{ message: string; opportunity: any }>('/opportunities', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Notifications APIs
export const notificationsApi = {
  list: () => apiRequest<{ notifications: any[]; unreadCount: number }>('/notifications'),
  markRead: (id: string) => apiRequest<{ success: boolean }>(`/notifications/${id}/read`, { method: 'POST' }),
  markAllRead: () => apiRequest<{ success: boolean; message: string }>('/notifications/mark-all-read', { method: 'POST' }),
  simulate: (type?: 'COURSE_ASSIGNMENT' | 'COMPETENCY_UPDATE') =>
    apiRequest<{ success: boolean; notification: any }>('/notifications/simulate', {
      method: 'POST',
      body: JSON.stringify({ type: type || 'COURSE_ASSIGNMENT' }),
    }),
};

// Audit Logs APIs (Admin)
export const auditApi = {
  list: (params?: { action?: string; targetType?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.action) q.set('action', params.action);
    if (params?.targetType) q.set('targetType', params.targetType);
    if (params?.limit) q.set('limit', String(params.limit));
    return apiRequest<{ logs: any[] }>(`/audit-logs?${q.toString()}`);
  },
};

// Announcements APIs
export const announcementsApi = {
  list: () => apiRequest<{ announcements: any[] }>('/announcements'),
  create: (data: any) => apiRequest<{ message: string; id: string }>('/announcements', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// Ratings & Reviews APIs (Trainer, Lecture, Course)
export const ratingsApi = {
  getTrainerRating: (trainerId: string) =>
    apiRequest<import('../types.ts').TrainerPerformanceScore>(`/ratings/trainers/${trainerId}`),

  submitTrainerRating: (
    trainerId: string,
    data: {
      rating: number;
      communicationRating?: number;
      knowledgeRating?: number;
      supportRating?: number;
      comment?: string;
      courseId?: string;
    }
  ) =>
    apiRequest<{ message: string; trainerPerformanceScore: number; overallRating: string }>(
      `/ratings/trainers/${trainerId}`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    ),

  getLectureRating: (moduleId: string) =>
    apiRequest<import('../types.ts').LectureRating>(`/ratings/lectures/${moduleId}`),

  submitLectureRating: (
    moduleId: string,
    data: {
      courseId?: string;
      rating: number;
      clarityRating?: number;
      paceRating?: number;
      comment?: string;
    }
  ) =>
    apiRequest<{ message: string; moduleId: string }>(`/ratings/lectures/${moduleId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  submitCourseRating: (courseId: string, data: { rating: number; comment?: string }) =>
    apiRequest<{ message: string }>(`/ratings/courses/${courseId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

export const trainerRatingsApi = ratingsApi;

// Guidance Providers APIs (Admin Added & Managed Mentors)
export const guidanceApi = {
  list: (status?: string) => {
    const q = status ? `?status=${status}` : '';
    return apiRequest<{ guidanceProviders: import('../types.ts').GuidanceProvider[] }>(`/guidance-providers${q}`);
  },

  getById: (id: string) =>
    apiRequest<{ guidanceProvider: import('../types.ts').GuidanceProvider }>(`/guidance-providers/${id}`),

  create: (data: {
    name: string;
    email: string;
    title: string;
    expertise: string;
    department?: string;
    bio?: string;
    avatarUrl?: string;
    availability?: string;
    status?: 'ACTIVE' | 'INACTIVE';
  }) =>
    apiRequest<{ message: string; id: string }>('/guidance-providers', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<import('../types.ts').GuidanceProvider>) =>
    apiRequest<{ message: string }>(`/guidance-providers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiRequest<{ message: string }>(`/guidance-providers/${id}`, {
      method: 'DELETE',
    }),
};

// Doubt Discussion APIs (With Trainer or Guidance Provider)
export const doubtsApi = {
  list: (params?: { status?: string; targetType?: string; courseId?: string }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.targetType) q.set('targetType', params.targetType);
    if (params?.courseId) q.set('courseId', params.courseId);
    return apiRequest<{ doubts: import('../types.ts').Doubt[] }>(`/doubts?${q.toString()}`);
  },

  getById: (id: string) =>
    apiRequest<{ doubt: import('../types.ts').Doubt; replies: import('../types.ts').DoubtReply[] }>(`/doubts/${id}`),

  create: (data: {
    targetType: 'TRAINER' | 'GUIDANCE_PROVIDER';
    trainerId?: string | null;
    guidanceProviderId?: string | null;
    courseId?: string | null;
    moduleId?: string | null;
    title: string;
    description: string;
    priority?: 'LOW' | 'NORMAL' | 'URGENT';
  }) =>
    apiRequest<{ message: string; doubtId: string }>('/doubts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  postReply: (doubtId: string, content: string) =>
    apiRequest<{ message: string; replyId: string; status: string }>(`/doubts/${doubtId}/replies`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  updateStatus: (doubtId: string, status: string, solutionReplyId?: string) =>
    apiRequest<{ message: string; status: string }>(`/doubts/${doubtId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, solutionReplyId }),
    }),
};

// Digital Achievements & Badges APIs
export const achievementsApi = {
  getMyBadges: () =>
    apiRequest<{
      summary: import('../types.ts').UserAchievementSummary;
      newlyUnlocked: import('../types.ts').DigitalBadge[];
    }>('/achievements/my-badges'),

  evaluate: () =>
    apiRequest<{
      newlyUnlockedBadges: import('../types.ts').DigitalBadge[];
      totalXp: number;
      unlockedCount: number;
      rankTitle: string;
    }>('/achievements/evaluate', {
      method: 'POST',
    }),

  claimDemo: (badgeId: string) =>
    apiRequest<{ message: string; badge: import('../types.ts').DigitalBadge }>('/achievements/claim-demo', {
      method: 'POST',
      body: JSON.stringify({ badgeId }),
    }),

  getLeaderboard: (timeframe: 'all_time' | 'monthly' | 'weekly' = 'all_time') =>
    apiRequest<import('../types.ts').LeaderboardResponse>(`/achievements/leaderboard?timeframe=${timeframe}`),
};

// Veo Video Generation APIs (Model: veo-3.1-fast-generate-preview)
export const veoApi = {
  // Step 1: Start long-running generation
  generateVideo: (data: { imageBase64: string; prompt?: string; aspectRatio?: '16:9' | '9:16' }) =>
    apiRequest<{ operationName: string; status: string; aspectRatio: string }>('/generate-video', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Step 2: Poll operation status
  checkStatus: (operationName: string) =>
    apiRequest<{ done: boolean; error?: any; operationName: string }>('/video-status', {
      method: 'POST',
      body: JSON.stringify({ operationName }),
    }),

  // Step 3: Stream and download the generated MP4
  downloadVideo: async (operationName: string): Promise<Blob> => {
    const res = await fetch('/api/video-download', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ operationName }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({ error: 'Failed to download video stream' }));
      throw new Error(errJson.error || `Failed to download video (${res.status})`);
    }

    return await res.blob();
  },
};

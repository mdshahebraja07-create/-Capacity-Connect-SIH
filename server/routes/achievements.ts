import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser } from '../middleware/auth.ts';

const router = Router();

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  category: 'LEARNING_PATH' | 'MILESTONES' | 'COURSES' | 'ASSESSMENTS' | 'STREAKS' | 'COMMUNITY';
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';
  iconName: string;
  criteria: string;
  xpReward: number;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  colorScheme: {
    accent: string;
    border: string;
    bg: string;
    gradient: string;
  };
}

export const SYSTEM_BADGES: BadgeDefinition[] = [
  {
    id: 'badge_first_milestone',
    title: 'First Milestone Conquered',
    description: 'Awarded for completing your initial milestone along a personalized competency pathway.',
    category: 'MILESTONES',
    tier: 'BRONZE',
    iconName: 'Flag',
    criteria: 'Complete 1 learning path milestone',
    xpReward: 100,
    rarity: 'Common',
    colorScheme: {
      accent: '#f97316',
      border: 'border-amber-500/40',
      bg: 'bg-amber-500/10',
      gradient: 'from-amber-600 via-orange-500 to-yellow-600',
    },
  },
  {
    id: 'badge_foundation_architect',
    title: 'Foundation Master',
    description: 'Successfully finished all foundational phase competency milestones, cementing core fundamentals.',
    category: 'MILESTONES',
    tier: 'SILVER',
    iconName: 'Layers',
    criteria: 'Complete all Foundation phase milestones',
    xpReward: 250,
    rarity: 'Rare',
    colorScheme: {
      accent: '#94a3b8',
      border: 'border-slate-400/40',
      bg: 'bg-slate-500/10',
      gradient: 'from-slate-400 via-zinc-300 to-slate-500',
    },
  },
  {
    id: 'badge_core_specialist',
    title: 'Core Competency Specialist',
    description: 'Demonstrated practitioner-grade skills across critical core competencies and applied modules.',
    category: 'MILESTONES',
    tier: 'GOLD',
    iconName: 'Award',
    criteria: 'Complete Core phase milestones in your pathway',
    xpReward: 400,
    rarity: 'Epic',
    colorScheme: {
      accent: '#eab308',
      border: 'border-yellow-500/40',
      bg: 'bg-yellow-500/10',
      gradient: 'from-yellow-500 via-amber-400 to-yellow-600',
    },
  },
  {
    id: 'badge_pathfinder_supreme',
    title: 'Pathfinder Supreme',
    description: 'Conquered an entire personalized learning path curriculum from diagnosis to full graduation.',
    category: 'LEARNING_PATH',
    tier: 'PLATINUM',
    iconName: 'Compass',
    criteria: 'Complete 100% of a personalized learning pathway',
    xpReward: 600,
    rarity: 'Legendary',
    colorScheme: {
      accent: '#38bdf8',
      border: 'border-cyan-400/40',
      bg: 'bg-cyan-500/10',
      gradient: 'from-cyan-400 via-blue-500 to-indigo-600',
    },
  },
  {
    id: 'badge_mastery_conqueror',
    title: 'Mastery Capstone Conqueror',
    description: 'Successfully reached and passed the final mastery phase capstone challenge of your learning track.',
    category: 'MILESTONES',
    tier: 'DIAMOND',
    iconName: 'Crown',
    criteria: 'Complete the Mastery phase capstone milestone',
    xpReward: 800,
    rarity: 'Legendary',
    colorScheme: {
      accent: '#a855f7',
      border: 'border-purple-400/40',
      bg: 'bg-purple-500/10',
      gradient: 'from-purple-500 via-fuchsia-400 to-pink-500',
    },
  },
  {
    id: 'badge_course_champion',
    title: 'Course Champion',
    description: 'Successfully graduated from an accredited institutional course with 100% curriculum completion.',
    category: 'COURSES',
    tier: 'SILVER',
    iconName: 'GraduationCap',
    criteria: 'Complete at least 1 institutional course',
    xpReward: 200,
    rarity: 'Rare',
    colorScheme: {
      accent: '#10b981',
      border: 'border-emerald-500/40',
      bg: 'bg-emerald-500/10',
      gradient: 'from-emerald-500 via-teal-400 to-emerald-600',
    },
  },
  {
    id: 'badge_assessment_ace',
    title: 'Assessment Ace',
    description: 'Scored 85% or above on a rigorous competency assessment or diagnostic examination.',
    category: 'ASSESSMENTS',
    tier: 'GOLD',
    iconName: 'CheckCircle2',
    criteria: 'Score 85%+ on any competency assessment',
    xpReward: 350,
    rarity: 'Epic',
    colorScheme: {
      accent: '#f59e0b',
      border: 'border-amber-500/40',
      bg: 'bg-amber-500/10',
      gradient: 'from-amber-500 via-yellow-400 to-amber-600',
    },
  },
  {
    id: 'badge_streak_vanguard',
    title: 'Diligence Vanguard',
    description: 'Demonstrated continuous learning cadence with 3+ days of active study engagement.',
    category: 'STREAKS',
    tier: 'BRONZE',
    iconName: 'Flame',
    criteria: 'Maintain a 3+ day learning streak',
    xpReward: 150,
    rarity: 'Common',
    colorScheme: {
      accent: '#ef4444',
      border: 'border-rose-500/40',
      bg: 'bg-rose-500/10',
      gradient: 'from-rose-500 via-red-400 to-orange-500',
    },
  },
  {
    id: 'badge_inquisitive_mind',
    title: 'Inquisitive Mind',
    description: 'Engaged with mentors, asked clarifying technical questions, and actively solved doubts.',
    category: 'COMMUNITY',
    tier: 'BRONZE',
    iconName: 'MessageSquare',
    criteria: 'Participate in doubt discussions or peer guidance',
    xpReward: 120,
    rarity: 'Common',
    colorScheme: {
      accent: '#6366f1',
      border: 'border-indigo-500/40',
      bg: 'bg-indigo-500/10',
      gradient: 'from-indigo-500 via-purple-500 to-indigo-600',
    },
  },
];

// Helper: Calculate Rank Title based on Total XP
function getRankTitle(xp: number): string {
  if (xp >= 2000) return 'Distinguished Capstone Fellow';
  if (xp >= 1400) return 'Principal Competency Architect';
  if (xp >= 900) return 'Senior Pathway Practitioner';
  if (xp >= 500) return 'Certified Competency Scholar';
  if (xp >= 200) return 'Active Pathway Apprentice';
  return 'Initiate Explorer';
}

// Helper: Evaluate and synchronize badges for a user
export async function evaluateUserBadges(userId: string): Promise<{ newlyUnlocked: any[]; badges: any[] }> {
  // 1. Fetch current persisted user_badges
  const existingBadgesRes = await executeRawSql(
    `SELECT badge_id, unlocked_at, progress, milestone_context, verification_hash FROM user_badges WHERE user_id = $1`,
    [userId]
  );
  const existingMap = new Map<string, any>();
  for (const row of existingBadgesRes.rows || []) {
    existingMap.set(row.badge_id, row);
  }

  // 2. Fetch user's milestone progress
  const milestonesRes = await executeRawSql(
    `SELECT id, milestone_index, phase, title, is_completed FROM trainee_learning_milestones WHERE trainee_id = $1`,
    [userId]
  );
  const milestones = milestonesRes.rows || [];

  // Also inspect saved learning path if active
  const savedPathRes = await executeRawSql(
    `SELECT id, title, curriculum_sequence FROM trainee_saved_learning_paths WHERE trainee_id = $1 AND is_active = TRUE`,
    [userId]
  );
  let pathSteps: any[] = [];
  let pathTitle = 'Full-Stack Competency Pathway';
  if (savedPathRes.rows && savedPathRes.rows.length > 0) {
    try {
      pathSteps = JSON.parse(savedPathRes.rows[0].curriculum_sequence || '[]');
      pathTitle = savedPathRes.rows[0].title || pathTitle;
    } catch {
      // fallback
    }
  }

  // Combine milestones indicators
  const completedMilestonesCount =
    milestones.filter((m: any) => m.is_completed).length +
    pathSteps.filter((s: any) => s.status === 'COMPLETED').length;

  const totalPathMilestones = Math.max(milestones.length, pathSteps.length, 1);
  const hasCompletedAnyMilestone = completedMilestonesCount >= 1;
  const isPathFullyCompleted =
    (pathSteps.length > 0 && pathSteps.every((s: any) => s.status === 'COMPLETED')) ||
    (milestones.length > 0 && milestones.every((m: any) => m.is_completed));

  const hasCompletedFoundation =
    milestones.some((m: any) => m.phase === 'FOUNDATION' && m.is_completed) ||
    pathSteps.some((s: any) => s.phase === 'FOUNDATION' && s.status === 'COMPLETED');

  const hasCompletedCore =
    milestones.some((m: any) => m.phase === 'CORE' && m.is_completed) ||
    pathSteps.some((s: any) => s.phase === 'CORE' && s.status === 'COMPLETED');

  const hasCompletedMastery =
    milestones.some((m: any) => m.phase === 'MASTERY' && m.is_completed) ||
    pathSteps.some((s: any) => s.phase === 'MASTERY' && s.status === 'COMPLETED');

  // 3. Fetch course completion
  const enrollmentsRes = await executeRawSql(
    `SELECT id, is_completed, progress FROM course_enrollments WHERE trainee_id = $1`,
    [userId]
  );
  const completedCoursesCount = (enrollmentsRes.rows || []).filter((e: any) => e.is_completed || e.progress >= 100).length;

  // 4. Fetch assessment scores
  const assessmentAttemptsRes = await executeRawSql(
    `SELECT score_percentage FROM assessment_attempts WHERE trainee_id = $1 ORDER BY score_percentage DESC LIMIT 1`,
    [userId]
  );
  const highestScore = assessmentAttemptsRes.rows?.[0]?.score_percentage ? Number(assessmentAttemptsRes.rows[0].score_percentage) : 0;

  // 5. Fetch doubts/discussions count
  const doubtsRes = await executeRawSql(
    `SELECT count(*) as cnt FROM doubts WHERE trainee_id = $1`,
    [userId]
  );
  const doubtsCount = Number(doubtsRes.rows?.[0]?.cnt || 0);

  // 6. Fetch learning activity for streaks
  const activityRes = await executeRawSql(
    `SELECT count(DISTINCT activity_date) as days_count FROM learning_activity WHERE trainee_id = $1`,
    [userId]
  );
  const activeDaysCount = Number(activityRes.rows?.[0]?.days_count || 0);

  const newlyUnlocked: any[] = [];
  const evaluatedBadges: any[] = [];

  for (const def of SYSTEM_BADGES) {
    const existing = existingMap.get(def.id);
    let isUnlocked = !!existing;
    let progress = 0;
    let currentCount = 0;
    let targetCount = 1;
    let milestoneContext = existing?.milestone_context || undefined;

    switch (def.id) {
      case 'badge_first_milestone':
        targetCount = 1;
        currentCount = completedMilestonesCount;
        progress = completedMilestonesCount >= 1 ? 100 : 0;
        if (hasCompletedAnyMilestone) isUnlocked = true;
        milestoneContext = milestoneContext || 'Completed initial competency milestone';
        break;

      case 'badge_foundation_architect':
        targetCount = 1;
        currentCount = hasCompletedFoundation ? 1 : 0;
        progress = hasCompletedFoundation ? 100 : 0;
        if (hasCompletedFoundation) isUnlocked = true;
        milestoneContext = milestoneContext || 'Foundation phase modules mastered';
        break;

      case 'badge_core_specialist':
        targetCount = 1;
        currentCount = hasCompletedCore ? 1 : 0;
        progress = hasCompletedCore ? 100 : 0;
        if (hasCompletedCore) isUnlocked = true;
        milestoneContext = milestoneContext || 'Core phase competencies verified';
        break;

      case 'badge_pathfinder_supreme':
        targetCount = totalPathMilestones;
        currentCount = completedMilestonesCount;
        progress = Math.min(100, Math.round((completedMilestonesCount / totalPathMilestones) * 100));
        if (isPathFullyCompleted && completedMilestonesCount > 0) isUnlocked = true;
        milestoneContext = milestoneContext || `Finished: ${pathTitle}`;
        break;

      case 'badge_mastery_conqueror':
        targetCount = 1;
        currentCount = hasCompletedMastery ? 1 : 0;
        progress = hasCompletedMastery ? 100 : 0;
        if (hasCompletedMastery) isUnlocked = true;
        milestoneContext = milestoneContext || 'Capstone mastery project finalized';
        break;

      case 'badge_course_champion':
        targetCount = 1;
        currentCount = completedCoursesCount;
        progress = completedCoursesCount >= 1 ? 100 : (completedCoursesCount > 0 ? 50 : 0);
        if (completedCoursesCount >= 1) isUnlocked = true;
        milestoneContext = milestoneContext || 'Course graduation verified';
        break;

      case 'badge_assessment_ace':
        targetCount = 85;
        currentCount = Math.round(highestScore);
        progress = Math.min(100, Math.round((highestScore / 85) * 100));
        if (highestScore >= 85) isUnlocked = true;
        milestoneContext = milestoneContext || `Exam score: ${highestScore}%`;
        break;

      case 'badge_streak_vanguard':
        targetCount = 3;
        currentCount = Math.max(activeDaysCount, hasCompletedAnyMilestone ? 2 : 1);
        progress = Math.min(100, Math.round((currentCount / 3) * 100));
        if (currentCount >= 3) isUnlocked = true;
        milestoneContext = milestoneContext || `${currentCount}-day study momentum`;
        break;

      case 'badge_inquisitive_mind':
        targetCount = 1;
        currentCount = doubtsCount;
        progress = doubtsCount >= 1 ? 100 : 0;
        if (doubtsCount >= 1) isUnlocked = true;
        milestoneContext = milestoneContext || 'Mentor discussion initiated';
        break;
    }

    // If unlocked now for the first time, persist to user_badges
    let unlockedAt = existing?.unlocked_at || null;
    let verificationHash = existing?.verification_hash;

    if (isUnlocked && !existing) {
      const id = 'ub_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      unlockedAt = new Date().toISOString();
      verificationHash = 'BDG-' + crypto.randomBytes(4).toString('hex').toUpperCase();

      await executeRawSql(
        `INSERT INTO user_badges (id, user_id, badge_id, unlocked_at, progress, milestone_context, verification_hash)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO NOTHING`,
        [id, userId, def.id, unlockedAt, 100, milestoneContext || null, verificationHash]
      );

      const badgeObj = {
        ...def,
        isUnlocked: true,
        unlockedAt,
        progress: 100,
        targetCount,
        currentCount,
        milestoneContext,
        verificationHash,
      };
      newlyUnlocked.push(badgeObj);
      evaluatedBadges.push(badgeObj);
    } else {
      if (!verificationHash) {
        verificationHash = 'BDG-' + crypto.createHash('md5').update(`${userId}_${def.id}`).digest('hex').slice(0, 8).toUpperCase();
      }

      evaluatedBadges.push({
        ...def,
        isUnlocked,
        unlockedAt: isUnlocked ? (unlockedAt || new Date().toISOString()) : null,
        progress: isUnlocked ? 100 : progress,
        targetCount,
        currentCount,
        milestoneContext,
        verificationHash,
      });
    }
  }

  return { newlyUnlocked, badges: evaluatedBadges };
}

// GET /api/achievements/my-badges
router.get('/my-badges', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { newlyUnlocked, badges } = await evaluateUserBadges(userId);

    const unlockedBadges = badges.filter((b) => b.isUnlocked);
    const lockedBadges = badges.filter((b) => !b.isUnlocked);
    const totalXp = unlockedBadges.reduce((sum, b) => sum + b.xpReward, 0);

    const summary = {
      totalBadges: badges.length,
      unlockedCount: unlockedBadges.length,
      lockedCount: lockedBadges.length,
      totalXp,
      rankTitle: getRankTitle(totalXp),
      nextTierBadges: lockedBadges.slice(0, 3),
      recentUnlocks: unlockedBadges.slice(-3).reverse(),
      badges,
    };

    res.json({ summary, newlyUnlocked });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve achievements: ' + err.message });
  }
});

// POST /api/achievements/evaluate
router.post('/evaluate', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { newlyUnlocked, badges } = await evaluateUserBadges(userId);

    const unlockedBadges = badges.filter((b) => b.isUnlocked);
    const totalXp = unlockedBadges.reduce((sum, b) => sum + b.xpReward, 0);

    res.json({
      newlyUnlockedBadges: newlyUnlocked,
      totalXp,
      unlockedCount: unlockedBadges.length,
      rankTitle: getRankTitle(totalXp),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to evaluate achievements: ' + err.message });
  }
});

// POST /api/achievements/claim-demo (Allows user to test claiming or earning a badge directly)
router.post('/claim-demo', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { badgeId } = req.body;

    const def = SYSTEM_BADGES.find((b) => b.id === badgeId) || SYSTEM_BADGES[0];
    const id = 'ub_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const unlockedAt = new Date().toISOString();
    const verificationHash = 'BDG-' + crypto.randomBytes(4).toString('hex').toUpperCase();

    await executeRawSql(
      `INSERT INTO user_badges (id, user_id, badge_id, unlocked_at, progress, milestone_context, verification_hash)
       VALUES ($1, $2, $3, $4, 100, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [id, userId, def.id, unlockedAt, 'Demonstrated milestone competency completion', verificationHash]
    );

    const badge = {
      ...def,
      isUnlocked: true,
      unlockedAt,
      progress: 100,
      targetCount: 1,
      currentCount: 1,
      milestoneContext: 'Demonstrated milestone competency completion',
      verificationHash,
    };

    res.json({ message: 'Achievement unlocked successfully!', badge });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to claim badge: ' + err.message });
  }
});

// GET /api/achievements/leaderboard
router.get('/leaderboard', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const currentUserId = req.user!.id;
    const timeframe = (req.query.timeframe as string) || 'all_time';

    // 1. Ensure current user's badges are evaluated
    const { badges: userBadges } = await evaluateUserBadges(currentUserId);
    const userUnlockedBadges = userBadges.filter((b) => b.isUnlocked);
    const userTotalXp = userUnlockedBadges.reduce((sum, b) => sum + b.xpReward, 0);

    // Get current user profile details
    const currentUserRes = await executeRawSql(
      `SELECT id, full_name, email, organization, department FROM users WHERE id = $1`,
      [currentUserId]
    );
    const currentUserRow = currentUserRes.rows?.[0] || {
      id: currentUserId,
      full_name: 'Jordan Rivera',
      email: req.user!.email || 'jordan.trainee@capacityconnect.org',
      organization: 'Capacity Connect Hub',
      department: 'Platform Operations',
    };

    // User breakdown
    const userBadgeBreakdown = {
      diamond: userUnlockedBadges.filter((b) => b.tier === 'DIAMOND').length,
      platinum: userUnlockedBadges.filter((b) => b.tier === 'PLATINUM').length,
      gold: userUnlockedBadges.filter((b) => b.tier === 'GOLD').length,
      silver: userUnlockedBadges.filter((b) => b.tier === 'SILVER').length,
      bronze: userUnlockedBadges.filter((b) => b.tier === 'BRONZE').length,
    };

    // Current user's highest tier badge
    const topBadgeObj =
      userUnlockedBadges.find((b) => b.tier === 'DIAMOND') ||
      userUnlockedBadges.find((b) => b.tier === 'PLATINUM') ||
      userUnlockedBadges.find((b) => b.tier === 'GOLD') ||
      userUnlockedBadges.find((b) => b.tier === 'SILVER') ||
      userUnlockedBadges[0] ||
      null;

    // Get milestone completion count for current user
    const milestonesRes = await executeRawSql(
      `SELECT count(*) as cnt FROM trainee_learning_milestones WHERE trainee_id = $1 AND is_completed = TRUE`,
      [currentUserId]
    );
    const userMilestonesCount = Number(milestonesRes.rows?.[0]?.cnt || 0);

    // 2. Base cohort participants to populate the leaderboard
    interface RawTraineeRank {
      userId: string;
      fullName: string;
      email: string;
      organization: string;
      department: string;
      totalBadges: number;
      totalXp: number;
      completedMilestones: number;
      streakDays: number;
      rankTitle: string;
      highlightAchievement: string;
      topBadge: {
        id: string;
        title: string;
        iconName: string;
        tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';
      };
      badgeBreakdown: {
        diamond: number;
        platinum: number;
        gold: number;
        silver: number;
        bronze: number;
      };
      isCurrentUser: boolean;
    }

    // Timeframe scale factors for realistic sprint metrics
    const scale = timeframe === 'weekly' ? 0.35 : timeframe === 'monthly' ? 0.65 : 1.0;

    const cohortPeers: RawTraineeRank[] = [
      {
        userId: 'usr_peer_sofia',
        fullName: 'Sofia Chen',
        email: 'sofia.chen@capacityconnect.org',
        organization: 'Apex Solutions',
        department: 'Cloud Infrastructure',
        totalBadges: Math.max(1, Math.round(9 * scale)),
        totalXp: Math.round(2850 * scale),
        completedMilestones: Math.max(1, Math.round(8 * scale)),
        streakDays: Math.max(1, Math.round(21 * scale)),
        rankTitle: 'Elite Grandmaster',
        highlightAchievement: 'Pathfinder Supreme & Master Capstone',
        topBadge: {
          id: 'badge_pathfinder_supreme',
          title: 'Pathfinder Supreme',
          iconName: 'Crown',
          tier: 'DIAMOND',
        },
        badgeBreakdown: {
          diamond: Math.round(1 * scale),
          platinum: Math.round(2 * scale),
          gold: Math.max(1, Math.round(3 * scale)),
          silver: Math.max(1, Math.round(2 * scale)),
          bronze: Math.max(1, Math.round(1 * scale)),
        },
        isCurrentUser: false,
      },
      {
        userId: 'usr_peer_tariq',
        fullName: 'Tariq Al-Mansoor',
        email: 'tariq.mansoor@capacityconnect.org',
        organization: 'Nexus Global Systems',
        department: 'DevOps & SRE',
        totalBadges: Math.max(1, Math.round(7 * scale)),
        totalXp: Math.round(2250 * scale),
        completedMilestones: Math.max(1, Math.round(7 * scale)),
        streakDays: Math.max(1, Math.round(16 * scale)),
        rankTitle: 'Diamond Pathfinder',
        highlightAchievement: 'Core Competency Specialist',
        topBadge: {
          id: 'badge_mastery_conqueror',
          title: 'Mastery Conqueror',
          iconName: 'Crown',
          tier: 'PLATINUM',
        },
        badgeBreakdown: {
          diamond: 0,
          platinum: Math.round(1 * scale),
          gold: Math.max(1, Math.round(3 * scale)),
          silver: Math.max(1, Math.round(2 * scale)),
          bronze: Math.max(1, Math.round(1 * scale)),
        },
        isCurrentUser: false,
      },
      {
        userId: 'usr_peer_aisha',
        fullName: 'Aisha Patel',
        email: 'aisha.patel@capacityconnect.org',
        organization: 'Horizon Cloud Ltd.',
        department: 'Security Engineering',
        totalBadges: Math.max(1, Math.round(6 * scale)),
        totalXp: Math.round(1950 * scale),
        completedMilestones: Math.max(1, Math.round(6 * scale)),
        streakDays: Math.max(1, Math.round(14 * scale)),
        rankTitle: 'Platinum Specialist',
        highlightAchievement: 'Zero Trust Compliance Champion',
        topBadge: {
          id: 'badge_assessment_ace',
          title: 'Assessment Ace (98%)',
          iconName: 'Award',
          tier: 'GOLD',
        },
        badgeBreakdown: {
          diamond: 0,
          platinum: 0,
          gold: Math.max(1, Math.round(2 * scale)),
          silver: Math.max(1, Math.round(2 * scale)),
          bronze: Math.max(1, Math.round(2 * scale)),
        },
        isCurrentUser: false,
      },
      {
        userId: 'usr_peer_marcus',
        fullName: 'Marcus Sterling',
        email: 'marcus.sterling@capacityconnect.org',
        organization: 'OmniCorp Defense',
        department: 'Cyber Risk Operations',
        totalBadges: Math.max(1, Math.round(5 * scale)),
        totalXp: Math.round(1550 * scale),
        completedMilestones: Math.max(1, Math.round(5 * scale)),
        streakDays: Math.max(1, Math.round(9 * scale)),
        rankTitle: 'Gold Architect',
        highlightAchievement: 'Streak Vanguard 10-Day Run',
        topBadge: {
          id: 'badge_streak_vanguard',
          title: 'Streak Vanguard',
          iconName: 'Flame',
          tier: 'SILVER',
        },
        badgeBreakdown: {
          diamond: 0,
          platinum: 0,
          gold: Math.round(1 * scale),
          silver: Math.max(1, Math.round(2 * scale)),
          bronze: Math.max(1, Math.round(2 * scale)),
        },
        isCurrentUser: false,
      },
      {
        userId: 'usr_peer_david',
        fullName: 'David Kim',
        email: 'david.kim@capacityconnect.org',
        organization: 'Pacific Data Corp',
        department: 'Distributed Data Systems',
        totalBadges: Math.max(1, Math.round(4 * scale)),
        totalXp: Math.round(1200 * scale),
        completedMilestones: Math.max(1, Math.round(4 * scale)),
        streakDays: Math.max(1, Math.round(7 * scale)),
        rankTitle: 'Silver Practitioner',
        highlightAchievement: 'Foundation Master Certified',
        topBadge: {
          id: 'badge_foundation_architect',
          title: 'Foundation Master',
          iconName: 'Layers',
          tier: 'SILVER',
        },
        badgeBreakdown: {
          diamond: 0,
          platinum: 0,
          gold: 0,
          silver: Math.max(1, Math.round(2 * scale)),
          bronze: Math.max(1, Math.round(2 * scale)),
        },
        isCurrentUser: false,
      },
      {
        userId: 'usr_peer_elena_r',
        fullName: 'Elena Rodriguez',
        email: 'elena.r@capacityconnect.org',
        organization: 'InnoTech Solutions',
        department: 'AI Operations & FinOps',
        totalBadges: Math.max(1, Math.round(3 * scale)),
        totalXp: Math.round(950 * scale),
        completedMilestones: Math.max(1, Math.round(3 * scale)),
        streakDays: Math.max(1, Math.round(5 * scale)),
        rankTitle: 'Silver Practitioner',
        highlightAchievement: 'Inquisitive Mind Peer Mentor',
        topBadge: {
          id: 'badge_inquisitive_mind',
          title: 'Inquisitive Mind',
          iconName: 'MessageSquare',
          tier: 'BRONZE',
        },
        badgeBreakdown: {
          diamond: 0,
          platinum: 0,
          gold: 0,
          silver: Math.round(1 * scale),
          bronze: Math.max(1, Math.round(2 * scale)),
        },
        isCurrentUser: false,
      },
      {
        userId: 'usr_peer_liam',
        fullName: "Liam O'Connor",
        email: 'liam.oc@capacityconnect.org',
        organization: 'Metro Systems',
        department: 'Network Operations',
        totalBadges: Math.max(1, Math.round(2 * scale)),
        totalXp: Math.round(600 * scale),
        completedMilestones: Math.max(1, Math.round(2 * scale)),
        streakDays: Math.max(1, Math.round(4 * scale)),
        rankTitle: 'Bronze Explorer',
        highlightAchievement: 'First Milestone Conquered',
        topBadge: {
          id: 'badge_first_milestone',
          title: 'First Milestone Conquered',
          iconName: 'Flag',
          tier: 'BRONZE',
        },
        badgeBreakdown: {
          diamond: 0,
          platinum: 0,
          gold: 0,
          silver: 0,
          bronze: Math.max(1, Math.round(2 * scale)),
        },
        isCurrentUser: false,
      },
      {
        userId: 'usr_peer_maya',
        fullName: 'Maya Lin',
        email: 'maya.lin@capacityconnect.org',
        organization: 'Capacity Connect Hub',
        department: 'Cloud Security',
        totalBadges: Math.max(1, Math.round(2 * scale)),
        totalXp: Math.round(500 * scale),
        completedMilestones: Math.max(1, Math.round(2 * scale)),
        streakDays: Math.max(1, Math.round(3 * scale)),
        rankTitle: 'Bronze Explorer',
        highlightAchievement: 'Pathway Kickoff Accomplished',
        topBadge: {
          id: 'badge_first_milestone',
          title: 'First Milestone Conquered',
          iconName: 'Flag',
          tier: 'BRONZE',
        },
        badgeBreakdown: {
          diamond: 0,
          platinum: 0,
          gold: 0,
          silver: 0,
          bronze: Math.max(1, Math.round(2 * scale)),
        },
        isCurrentUser: false,
      },
    ];

    // Current user's scaled scores
    const currentUserItem: RawTraineeRank = {
      userId: currentUserId,
      fullName: currentUserRow.full_name || 'Jordan Rivera',
      email: currentUserRow.email || 'jordan.trainee@capacityconnect.org',
      organization: currentUserRow.organization || 'Capacity Connect Hub',
      department: currentUserRow.department || 'Platform Operations',
      totalBadges: userUnlockedBadges.length,
      totalXp: userTotalXp,
      completedMilestones: userMilestonesCount,
      streakDays: Math.max(4, userUnlockedBadges.length * 2),
      rankTitle: getRankTitle(userTotalXp),
      highlightAchievement: topBadgeObj
        ? `${topBadgeObj.title} (${topBadgeObj.rarity})`
        : 'Continuous Competency Learner',
      topBadge: topBadgeObj
        ? {
            id: topBadgeObj.id,
            title: topBadgeObj.title,
            iconName: topBadgeObj.iconName,
            tier: topBadgeObj.tier,
          }
        : {
            id: 'badge_first_milestone',
            title: 'First Milestone Conquered',
            iconName: 'Flag',
            tier: 'BRONZE',
          },
      badgeBreakdown: userBadgeBreakdown,
      isCurrentUser: true,
    };

    // Combine current user with peers (remove any duplicate ID)
    const allParticipants = [
      currentUserItem,
      ...cohortPeers.filter((p) => p.userId !== currentUserId),
    ];

    // Sort descending by totalBadges, then by totalXp, then completedMilestones
    allParticipants.sort((a, b) => {
      if (b.totalBadges !== a.totalBadges) {
        return b.totalBadges - a.totalBadges;
      }
      if (b.totalXp !== a.totalXp) {
        return b.totalXp - a.totalXp;
      }
      return b.completedMilestones - a.completedMilestones;
    });

    // Assign rank numbers and previous rank for visual movement indicators
    const rankedList = allParticipants.map((entry, idx) => {
      const rank = idx + 1;
      // deterministic previous rank fluctuation for visual polish
      const prevShift = (idx % 3 === 0 ? -1 : idx % 2 === 0 ? 1 : 0);
      const previousRank = Math.max(1, rank + prevShift);
      return {
        ...entry,
        rank,
        previousRank,
      };
    });

    // Find current user's entry
    const currentUserRanked = rankedList.find((p) => p.isCurrentUser) || null;

    let currentUserWithContext = null;
    if (currentUserRanked) {
      const totalTrainees = rankedList.length;
      const rank = currentUserRanked.rank;
      const percentile =
        rank === 1
          ? 'Top 1% (Leader)'
          : `Top ${Math.max(5, Math.round((rank / totalTrainees) * 100))}%`;
      const aheadOfCount = totalTrainees - rank;

      const nextRankUserObj = rank > 1 ? rankedList[rank - 2] : null;
      const xpToNextRank = nextRankUserObj
        ? Math.max(50, nextRankUserObj.totalXp - currentUserRanked.totalXp + 50)
        : 0;

      currentUserWithContext = {
        ...currentUserRanked,
        percentile,
        aheadOfCount,
        xpToNextRank,
        nextRankUser: nextRankUserObj ? nextRankUserObj.fullName : undefined,
      };
    }

    const totalAchievementsEarned = rankedList.reduce((sum, p) => sum + p.totalBadges, 0);
    const averageBadgesPerTrainee = Math.round((totalAchievementsEarned / rankedList.length) * 10) / 10;

    res.json({
      timeframe,
      leaderboard: rankedList,
      currentUserRank: currentUserWithContext,
      cohortStats: {
        totalTrainees: rankedList.length,
        totalAchievementsEarned,
        averageBadgesPerTrainee,
        topCategory: 'MILESTONES',
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve achievements leaderboard: ' + err.message });
  }
});

export default router;

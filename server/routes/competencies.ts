import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole } from '../middleware/auth.ts';
import { analyzeTraineeCompetencyGaps, matchTrainersForTrainee } from '../services/recommender.ts';
import { generateLearningPathWithGemini } from '../services/learningPathGenerator.ts';
import { analyzeSkillGapsWithAi } from '../services/aiSkillGapAnalyzer.ts';
import { evaluateUserBadges } from './achievements.ts';

const router = Router();

// 1. List All Competencies
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const compRes = await executeRawSql(
      `SELECT c.id, c.name, c.code, c.category, c.description, c.created_at,
              (SELECT COUNT(*) FROM course_competencies cc WHERE cc.competency_id = c.id) as mapped_courses,
              (SELECT COUNT(*) FROM trainer_competencies tc WHERE tc.competency_id = c.id) as mapped_trainers
       FROM competencies c
       ORDER BY c.category, c.name`
    );

    res.json({ competencies: compRes.rows || [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch competencies: ' + err.message });
  }
});

// 2. Trainee Competency Gap Analysis
router.get('/trainee/gaps', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;
    const gaps = await analyzeTraineeCompetencyGaps(traineeId);
    res.json({ gaps });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to calculate competency gaps: ' + err.message });
  }
});

// 3. Set Trainee Target Level
router.post('/trainee/set-target', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;
    const { competencyId, targetLevel } = req.body;

    if (!competencyId || !targetLevel) {
      res.status(400).json({ error: 'competencyId and targetLevel are required.' });
      return;
    }

    const id = 'tc_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO trainee_competencies (id, trainee_id, competency_id, current_level, target_level, last_assessed_at)
       VALUES ($1, $2, $3, 'BEGINNER', $4, NOW())
       ON CONFLICT (trainee_id, competency_id)
       DO UPDATE SET target_level = EXCLUDED.target_level, last_assessed_at = NOW()`,
      [id, traineeId, competencyId, targetLevel]
    );

    res.json({ message: 'Target competency level updated successfully.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update target level: ' + err.message });
  }
});

// 3.5 AI-Powered Deep Skill Gap Analyser
router.post('/ai-gap-analysis', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;
    const targetRole = req.body.targetRole || 'Cloud Native Solutions Architect';

    // Fetch user details
    const userRes = await executeRawSql(`SELECT id, full_name FROM users WHERE id = $1`, [traineeId]);
    const userName = userRes.rows[0]?.full_name || 'Trainee';

    // Fetch verified competencies
    const compRes = await executeRawSql(
      `SELECT c.name, c.code, c.category, tc.current_level as level
       FROM trainee_competencies tc
       JOIN competencies c ON tc.competency_id = c.id
       WHERE tc.trainee_id = $1`,
      [traineeId]
    );

    // Fetch available courses
    const coursesRes = await executeRawSql(
      `SELECT id, title, category, duration FROM courses WHERE status = 'PUBLISHED' ORDER BY created_at DESC LIMIT 15`
    );

    // Fetch completed courses
    const enrollRes = await executeRawSql(
      `SELECT c.title FROM course_enrollments ce JOIN courses c ON ce.course_id = c.id WHERE ce.trainee_id = $1 AND ce.is_completed = TRUE`,
      [traineeId]
    );

    const analysis = await analyzeSkillGapsWithAi(
      {
        id: traineeId,
        name: userName,
        currentCompetencies: compRes.rows || [],
        completedCourses: (enrollRes.rows || []).map((r: any) => r.title),
      },
      targetRole,
      coursesRes.rows || []
    );

    res.json({
      success: true,
      analysis,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'AI Skill Gap Analysis failed: ' + err.message });
  }
});

// 4. Smart Trainer Matching
router.get('/trainer-matching', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;
    const matchedTrainers = await matchTrainersForTrainee(traineeId);
    res.json({ matchedTrainers });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to match trainers: ' + err.message });
  }
});

// 5. Get Active or Baseline Learning Path
router.get('/learning-path', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;

    // First check if trainee has an active saved AI learning path
    let activePathRes: any = { rows: [] };
    try {
      activePathRes = await executeRawSql(
        `SELECT id, title, target_role, pace, weekly_hours, pedagogical_rationale, summary,
                curriculum_sequence, generated_by, is_active, created_at
         FROM trainee_saved_learning_paths
         WHERE trainee_id = $1 AND is_active = TRUE
         ORDER BY updated_at DESC LIMIT 1`,
        [traineeId]
      );
    } catch (tblErr) {
      // Table might not exist yet if not initialized
    }

    if (activePathRes.rows && activePathRes.rows.length > 0) {
      const saved = activePathRes.rows[0];
      let milestones: any[] = [];
      try {
        milestones = JSON.parse(saved.curriculum_sequence || '[]');
      } catch (pErr) {
        milestones = [];
      }

      // Refresh enrollments to keep completion statuses accurate
      const enrolledRes = await executeRawSql(
        `SELECT course_id, progress, is_completed FROM course_enrollments WHERE trainee_id = $1`,
        [traineeId]
      );
      const enrolledMap = new Map();
      for (const row of enrolledRes.rows) {
        enrolledMap.set(row.course_id, row);
      }

      // Also check recorded milestone completion overrides in trainee_learning_milestones
      let completedMilestoneIds = new Set<string>();
      try {
        const msRes = await executeRawSql(
          `SELECT id, is_completed FROM trainee_learning_milestones WHERE trainee_id = $1 AND is_completed = TRUE`,
          [traineeId]
        );
        for (const row of msRes.rows) {
          completedMilestoneIds.add(row.id);
        }
      } catch (msErr) {
        // Ignore if table not yet populated
      }

      const updatedMilestones = milestones.map((m: any) => {
        const enrollment = m.matchedCourseId || (m.course && m.course.id) ? enrolledMap.get(m.matchedCourseId || m.course?.id) : null;
        const isManuallyCompleted = completedMilestoneIds.has(m.id);
        const isCompleted = isManuallyCompleted || (enrollment ? enrollment.is_completed : m.status === 'COMPLETED');

        return {
          ...m,
          status: isCompleted ? 'COMPLETED' : (enrollment ? 'IN_PROGRESS' : m.status || 'RECOMMENDED'),
          progress: isCompleted ? 100 : (enrollment ? enrollment.progress : m.progress || 0),
        };
      });

      const totalSteps = updatedMilestones.length;
      const completedSteps = updatedMilestones.filter((s: any) => s.status === 'COMPLETED').length;
      const overallProgress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
      const totalEstimatedHours = updatedMilestones.reduce((sum: number, s: any) => sum + (s.estimatedHours || 10), 0);

      res.json({
        learningPath: updatedMilestones,
        plan: {
          id: saved.id,
          title: saved.title,
          targetRole: saved.target_role,
          pace: saved.pace,
          weeklyHours: saved.weekly_hours,
          pedagogicalRationale: saved.pedagogical_rationale,
          summary: saved.summary,
          totalEstimatedHours,
          estimatedWeeks: Math.max(1, Math.ceil(totalEstimatedHours / (saved.weekly_hours || 10))),
          generatedBy: saved.generated_by,
          milestones: updatedMilestones,
          createdAt: saved.created_at,
          isActive: true,
        },
        summary: {
          totalSteps,
          completedSteps,
          inProgressSteps: updatedMilestones.filter((s: any) => s.status === 'IN_PROGRESS').length,
          overallProgress,
          totalEstimatedHours,
          activePhase: updatedMilestones.find((s: any) => s.status !== 'COMPLETED')?.phase || 'MASTERY',
        },
        isAiGenerated: saved.generated_by === 'gemini_ai',
      });
      return;
    }

    // Baseline algorithmic sequence if no active saved path
    const gaps = await analyzeTraineeCompetencyGaps(traineeId);

    const enrolledRes = await executeRawSql(
      `SELECT course_id, progress, is_completed FROM course_enrollments WHERE trainee_id = $1`,
      [traineeId]
    );
    const enrolledMap = new Map();
    for (const row of enrolledRes.rows) {
      enrolledMap.set(row.course_id, row);
    }

    const learningPathSteps: any[] = [];
    let stepNumber = 1;

    for (const gap of gaps.filter(g => g.gapScore > 0).slice(0, 6)) {
      const recCourse = gap.recommendedCourses[0] || null;
      const recTrainer = gap.recommendedTrainers[0] || null;
      const enrollment = recCourse ? enrolledMap.get(recCourse.id) : null;

      let phase = 'FOUNDATION';
      if (gap.priority === 'CRITICAL' || gap.gapScore >= 3) {
        phase = 'FOUNDATION';
      } else if (gap.priority === 'HIGH' || gap.gapScore === 2) {
        phase = 'CORE';
      } else {
        phase = 'MASTERY';
      }

      learningPathSteps.push({
        id: `lp_step_${gap.competencyId}`,
        stepNumber: stepNumber++,
        phase,
        competencyId: gap.competencyId,
        competencyName: gap.name,
        code: gap.code,
        category: gap.category,
        currentLevel: gap.currentLevel,
        targetLevel: gap.targetLevel,
        gapScore: gap.gapScore,
        priority: gap.priority,
        rationale: `Diagnostic priority: elevate ${gap.name} from ${gap.currentLevel} to ${gap.targetLevel} to eliminate skill gap.`,
        estimatedHours: gap.gapScore * 8 + 6,
        practicalProject: `Implement a capstone exercise covering core patterns of ${gap.name}.`,
        keyTopics: [`${gap.name} fundamental principles`, 'Practical implementation', 'Verification standards'],
        verificationCriteria: 'Score 80%+ on competency assessment or complete aligned course modules.',
        matchedCourseId: recCourse ? recCourse.id : null,
        course: recCourse,
        trainer: recTrainer,
        status: enrollment ? (enrollment.is_completed ? 'COMPLETED' : 'IN_PROGRESS') : 'RECOMMENDED',
        progress: enrollment ? enrollment.progress : 0,
      });
    }

    const totalSteps = learningPathSteps.length;
    const completedSteps = learningPathSteps.filter(s => s.status === 'COMPLETED').length;
    const overallProgress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
    const totalEstimatedHours = learningPathSteps.reduce((sum, s) => sum + s.estimatedHours, 0);

    res.json({
      learningPath: learningPathSteps,
      summary: {
        totalSteps,
        completedSteps,
        inProgressSteps: learningPathSteps.filter(s => s.status === 'IN_PROGRESS').length,
        overallProgress,
        totalEstimatedHours,
        activePhase: learningPathSteps.find(s => s.status !== 'COMPLETED')?.phase || 'CORE',
      },
      isAiGenerated: false,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate learning path: ' + err.message });
  }
});

// Generate Personalized Learning Path with Gemini AI
router.post('/learning-path/generate', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;
    const {
      targetRole = 'Cloud & Full-Stack Architect',
      weeklyHours = 10,
      pace = 'BALANCED',
      focusCompetencyIds = [],
      customGoalPrompt = '',
    } = req.body;

    const plan = await generateLearningPathWithGemini({
      traineeId,
      traineeName: req.user!.fullName || 'Trainee',
      targetRole,
      weeklyHours: Number(weeklyHours) || 10,
      pace,
      focusCompetencyIds,
      customGoalPrompt,
    });

    // Auto-save this as the active pathway for the trainee
    try {
      await executeRawSql(
        `UPDATE trainee_saved_learning_paths SET is_active = FALSE WHERE trainee_id = $1`,
        [traineeId]
      );

      const pathId = `path_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      await executeRawSql(
        `INSERT INTO trainee_saved_learning_paths 
          (id, trainee_id, title, target_role, pace, weekly_hours, pedagogical_rationale, summary, curriculum_sequence, generated_by, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, TRUE)`,
        [
          pathId,
          traineeId,
          plan.title,
          plan.targetRole,
          plan.pace,
          plan.weeklyHours,
          plan.pedagogicalRationale,
          plan.summary,
          JSON.stringify(plan.milestones),
          plan.generatedBy,
        ]
      );
      plan.id = pathId;
    } catch (saveErr) {
      console.warn('Could not persist learning path to database, returning generated plan:', saveErr);
    }

    const totalSteps = plan.milestones.length;
    const completedSteps = plan.milestones.filter(s => s.status === 'COMPLETED').length;
    const overallProgress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

    res.json({
      plan,
      learningPath: plan.milestones,
      summary: {
        totalSteps,
        completedSteps,
        inProgressSteps: plan.milestones.filter(s => s.status === 'IN_PROGRESS').length,
        overallProgress,
        totalEstimatedHours: plan.totalEstimatedHours,
        estimatedWeeks: plan.estimatedWeeks,
        activePhase: plan.milestones.find(s => s.status !== 'COMPLETED')?.phase || 'FOUNDATION',
      },
      generatedBy: plan.generatedBy,
    });
  } catch (err: any) {
    console.error('Learning path generation failed:', err);
    res.status(500).json({ error: 'Failed to generate personalized learning path: ' + err.message });
  }
});

// Reset or Clear Saved Learning Path
router.post('/learning-path/reset', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;
    try {
      await executeRawSql(
        `UPDATE trainee_saved_learning_paths SET is_active = FALSE WHERE trainee_id = $1`,
        [traineeId]
      );
    } catch (e) {
      // Ignore if table not present
    }
    res.json({ message: 'Learning pathway reset to standard baseline.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to reset learning path: ' + err.message });
  }
});

// Toggle Learning Milestone Completion
router.post('/learning-path/milestones/:stepId/toggle', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;
    const { stepId } = req.params;
    const { isCompleted } = req.body;

    // Record or update milestone state in trainee_learning_milestones
    try {
      const existing = await executeRawSql(
        `SELECT id FROM trainee_learning_milestones WHERE id = $1 AND trainee_id = $2`,
        [stepId, traineeId]
      );

      if (existing.rows && existing.rows.length > 0) {
        await executeRawSql(
          `UPDATE trainee_learning_milestones 
           SET is_completed = $1, completed_at = $2 
           WHERE id = $3 AND trainee_id = $4`,
          [!!isCompleted, isCompleted ? new Date() : null, stepId, traineeId]
        );
      } else {
        await executeRawSql(
          `INSERT INTO trainee_learning_milestones
            (id, trainee_id, milestone_index, phase, title, is_completed, completed_at)
           VALUES ($1, $2, 1, 'FOUNDATION', $3, $4, $5)`,
          [stepId, traineeId, 'Competency Milestone', !!isCompleted, isCompleted ? new Date() : null]
        );
      }

      // Also update saved learning path sequence JSON if active
      const activeRes = await executeRawSql(
        `SELECT id, curriculum_sequence FROM trainee_saved_learning_paths WHERE trainee_id = $1 AND is_active = TRUE`,
        [traineeId]
      );
      if (activeRes.rows && activeRes.rows.length > 0) {
        const row = activeRes.rows[0];
        let seq = JSON.parse(row.curriculum_sequence || '[]');
        seq = seq.map((s: any) =>
          s.id === stepId
            ? { ...s, status: isCompleted ? 'COMPLETED' : 'RECOMMENDED', progress: isCompleted ? 100 : 0 }
            : s
        );
        await executeRawSql(
          `UPDATE trainee_saved_learning_paths SET curriculum_sequence = $1, updated_at = NOW() WHERE id = $2`,
          [JSON.stringify(seq), row.id]
        );
      }

      // Check and award any earned achievement badges
      let newlyUnlockedBadges: any[] = [];
      try {
        const evalResult = await evaluateUserBadges(traineeId);
        newlyUnlockedBadges = evalResult.newlyUnlocked || [];
      } catch (badgeErr) {
        console.warn('Error evaluating badges after milestone toggle:', badgeErr);
      }

      res.json({
        message: 'Milestone status updated.',
        isCompleted: !!isCompleted,
        newlyUnlockedBadges,
      });
      return;
    } catch (dbErr) {
      console.warn('Could not persist milestone toggle in db:', dbErr);
    }

    res.json({ message: 'Milestone status updated.', isCompleted: !!isCompleted, newlyUnlockedBadges: [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update milestone: ' + err.message });
  }
});

// 6. Admin Create Competency
router.post('/', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, code, category, description } = req.body;

    if (!name || !code || !category || !description) {
      res.status(400).json({ error: 'Name, code, category, and description are required.' });
      return;
    }

    const id = 'comp_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO competencies (id, name, code, category, description, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [id, name.trim(), code.trim().toUpperCase(), category.trim(), description.trim()]
    );

    res.status(201).json({ message: 'Competency created successfully.', id });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create competency: ' + err.message });
  }
});

export default router;

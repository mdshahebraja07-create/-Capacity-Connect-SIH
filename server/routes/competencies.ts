import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole } from '../middleware/auth.ts';
import { analyzeTraineeCompetencyGaps, matchTrainersForTrainee } from '../services/recommender.ts';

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

// 5. Generate Personalized Learning Path
router.get('/learning-path', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;
    const gaps = await analyzeTraineeCompetencyGaps(traineeId);

    // Get trainee enrolled courses
    const enrolledRes = await executeRawSql(
      `SELECT course_id, progress, is_completed FROM course_enrollments WHERE trainee_id = $1`,
      [traineeId]
    );
    const enrolledMap = new Map();
    for (const row of enrolledRes.rows) {
      enrolledMap.set(row.course_id, row);
    }

    // Build chronological personalized steps for the highest gaps
    const learningPathSteps: any[] = [];
    let stepNumber = 1;

    for (const gap of gaps.filter(g => g.gapScore > 0).slice(0, 4)) {
      const recCourse = gap.recommendedCourses[0] || null;
      const recTrainer = gap.recommendedTrainers[0] || null;
      const enrollment = recCourse ? enrolledMap.get(recCourse.id) : null;

      learningPathSteps.push({
        stepNumber: stepNumber++,
        competencyName: gap.name,
        category: gap.category,
        currentLevel: gap.currentLevel,
        targetLevel: gap.targetLevel,
        gapScore: gap.gapScore,
        priority: gap.priority,
        course: recCourse,
        trainer: recTrainer,
        status: enrollment ? (enrollment.is_completed ? 'COMPLETED' : 'IN_PROGRESS') : 'RECOMMENDED',
        progress: enrollment ? enrollment.progress : 0,
      });
    }

    res.json({ learningPath: learningPathSteps });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate learning path: ' + err.message });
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

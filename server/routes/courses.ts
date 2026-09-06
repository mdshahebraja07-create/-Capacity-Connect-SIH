import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole, requireApprovedStatus, optionalAuth } from '../middleware/auth.ts';
import { recordAuditLog } from '../middleware/audit.ts';
import { recordTraineeActivity } from '../services/streak.ts';

const router = Router();

// 1. Get Courses (Catalog / Management)
router.get('/', optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, category, difficulty, status, trainerId, limit = 50, offset = 0 } = req.query;

    let query = `
      SELECT c.id, c.title, c.description, c.category, c.subject, c.difficulty,
             c.trainer_id, c.duration, c.objectives, c.prerequisites, c.thumbnail_url,
             c.status, c.created_at, c.updated_at,
             u.full_name as trainer_name, u.avatar_url as trainer_avatar, u.expertise as trainer_expertise,
             (SELECT COUNT(*) FROM course_modules cm WHERE cm.course_id = c.id) as module_count,
             (SELECT COUNT(*) FROM course_enrollments ce WHERE ce.course_id = c.id) as enrollment_count
      FROM courses c
      JOIN users u ON c.trainer_id = u.id
      WHERE 1=1
    `;
    const params: any[] = [];

    // Public / Trainee users only see PUBLISHED courses, Admin/Trainer can filter
    const isAdmin = req.user?.role === 'ADMIN';
    const isTrainer = req.user?.role === 'TRAINER';

    if (!isAdmin && !isTrainer) {
      query += ` AND c.status = 'PUBLISHED'`;
    } else if (status && typeof status === 'string' && status !== 'ALL') {
      params.push(status.toUpperCase());
      query += ` AND c.status = $${params.length}`;
    }

    if (trainerId && typeof trainerId === 'string') {
      params.push(trainerId);
      query += ` AND c.trainer_id = $${params.length}`;
    }

    if (category && typeof category === 'string' && category !== 'ALL') {
      params.push(category);
      query += ` AND c.category = $${params.length}`;
    }

    if (difficulty && typeof difficulty === 'string' && difficulty !== 'ALL') {
      params.push(difficulty.toUpperCase());
      query += ` AND c.difficulty = $${params.length}`;
    }

    if (search && typeof search === 'string' && search.trim().length > 0) {
      params.push(`%${search.trim().toLowerCase()}%`);
      query += ` AND (LOWER(c.title) LIKE $${params.length} OR LOWER(c.description) LIKE $${params.length} OR LOWER(c.subject) LIKE $${params.length})`;
    }

    query += ` ORDER BY c.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit as string, 10) || 50);
    params.push(parseInt(offset as string, 10) || 0);

    const coursesRes = await executeRawSql(query, params);

    res.json({
      courses: coursesRes.rows || [],
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch courses: ' + err.message });
  }
});

// 2. Get Course Detail with Modules, Competencies & User Enrollment
router.get('/:id', optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = req.params.id;

    const courseRes = await executeRawSql(
      `SELECT c.id, c.title, c.description, c.category, c.subject, c.difficulty,
              c.trainer_id, c.duration, c.objectives, c.prerequisites, c.thumbnail_url,
              c.status, c.organization, c.created_at, c.updated_at,
              u.full_name as trainer_name, u.avatar_url as trainer_avatar, u.bio as trainer_bio,
              u.expertise as trainer_expertise, u.years_experience as trainer_experience
       FROM courses c
       JOIN users u ON c.trainer_id = u.id
       WHERE c.id = $1 LIMIT 1`,
      [courseId]
    );

    if (!courseRes || !courseRes.rows || courseRes.rows.length === 0) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }

    const course = courseRes.rows[0];

    // Get Modules
    const modulesRes = await executeRawSql(
      `SELECT id, title, description, order_index, learning_objectives, content, video_url, duration_minutes
       FROM course_modules
       WHERE course_id = $1
       ORDER BY order_index ASC`,
      [courseId]
    );

    // Get mapped competencies
    const compRes = await executeRawSql(
      `SELECT c.id, c.name, c.code, c.category, cc.level_provided
       FROM course_competencies cc
       JOIN competencies c ON cc.competency_id = c.id
       WHERE cc.course_id = $1`,
      [courseId]
    );

    // Get associated assessments (Pre-test and Post-test)
    const assessRes = await executeRawSql(
      `SELECT id, title, description, type, time_limit_minutes, pass_percentage, max_attempts
       FROM assessments
       WHERE course_id = $1 AND status = 'PUBLISHED'`,
      [courseId]
    );

    // If trainee is authenticated, check enrollment status
    let enrollment = null;
    if (req.user && req.user.role === 'TRAINEE') {
      const enrollRes = await executeRawSql(
        `SELECT id, progress, completed_modules, is_completed, completed_at, enrolled_at
         FROM course_enrollments
         WHERE trainee_id = $1 AND course_id = $2 LIMIT 1`,
        [req.user.id, courseId]
      );
      if (enrollRes && enrollRes.rows && enrollRes.rows.length > 0) {
        const raw = enrollRes.rows[0];
        let completedModIds: string[] = [];
        try {
          completedModIds = raw.completed_modules ? JSON.parse(raw.completed_modules) : [];
        } catch {
          completedModIds = [];
        }
        enrollment = {
          ...raw,
          completedModules: completedModIds,
        };
      }
    }

    res.json({
      course: {
        ...course,
        modules: modulesRes.rows || [],
        competencies: compRes.rows || [],
        assessments: assessRes.rows || [],
        enrollment,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve course details: ' + err.message });
  }
});

// 3. Create Course (Trainer or Admin)
router.post('/', authenticateUser, requireRole('TRAINER', 'ADMIN'), requireApprovedStatus, async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      title,
      description,
      category,
      subject,
      difficulty,
      duration,
      objectives,
      prerequisites,
      thumbnailUrl,
      competencyIds,
      assignedTrainerId,
    } = req.body;

    if (!title || !description || !category || !subject) {
      res.status(400).json({ error: 'Title, description, category, and subject are required.' });
      return;
    }

    // Admins can assign a specific trainer, trainers are assigned themselves
    let targetTrainerId = req.user!.id;
    if (req.user!.role === 'ADMIN' && assignedTrainerId) {
      targetTrainerId = assignedTrainerId;
    }

    const courseId = 'course_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO courses (
        id, title, description, category, subject, difficulty,
        trainer_id, duration, objectives, prerequisites, thumbnail_url,
        status, organization, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'DRAFT', $12, NOW(), NOW())`,
      [
        courseId,
        title.trim(),
        description.trim(),
        category.trim(),
        subject.trim(),
        difficulty || 'INTERMEDIATE',
        targetTrainerId,
        duration || '4 Weeks',
        objectives || '',
        prerequisites || null,
        thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
        req.user!.organization,
      ]
    );

    // Map competencies if provided
    if (Array.isArray(competencyIds)) {
      for (const compId of competencyIds) {
        const ccId = 'cc_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
        await executeRawSql(
          `INSERT INTO course_competencies (id, course_id, competency_id, level_provided)
           VALUES ($1, $2, $3, $4) ON CONFLICT (course_id, competency_id) DO NOTHING`,
          [ccId, courseId, compId, difficulty || 'INTERMEDIATE']
        );
      }
    }

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'COURSE_CREATED',
      targetType: 'COURSE',
      targetId: courseId,
      metadata: { title },
    });

    res.status(201).json({
      message: 'Course created successfully as DRAFT.',
      courseId,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create course: ' + err.message });
  }
});

// 4. Update Course (Owner Trainer or Admin)
router.put('/:id', authenticateUser, requireRole('TRAINER', 'ADMIN'), requireApprovedStatus, async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = req.params.id;
    const {
      title,
      description,
      category,
      subject,
      difficulty,
      duration,
      objectives,
      prerequisites,
      thumbnailUrl,
      status,
    } = req.body;

    const existingRes = await executeRawSql(`SELECT trainer_id FROM courses WHERE id = $1`, [courseId]);
    if (!existingRes || !existingRes.rows || existingRes.rows.length === 0) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }

    // Permission check: only owning trainer or Admin
    if (req.user!.role !== 'ADMIN' && existingRes.rows[0].trainer_id !== req.user!.id) {
      res.status(403).json({ error: 'Unauthorized: You may only modify courses you created.' });
      return;
    }

    await executeRawSql(
      `UPDATE courses SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        subject = COALESCE($4, subject),
        difficulty = COALESCE($5, difficulty),
        duration = COALESCE($6, duration),
        objectives = COALESCE($7, objectives),
        prerequisites = COALESCE($8, prerequisites),
        thumbnail_url = COALESCE($9, thumbnail_url),
        status = COALESCE($10, status),
        updated_at = NOW()
       WHERE id = $11`,
      [
        title || null,
        description || null,
        category || null,
        subject || null,
        difficulty || null,
        duration || null,
        objectives || null,
        prerequisites || null,
        thumbnailUrl || null,
        status || null,
        courseId,
      ]
    );

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'COURSE_UPDATED',
      targetType: 'COURSE',
      targetId: courseId,
      metadata: { status },
    });

    res.json({ message: 'Course updated successfully.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update course: ' + err.message });
  }
});

// 5. Add Module to Course
router.post('/:id/modules', authenticateUser, requireRole('TRAINER', 'ADMIN'), requireApprovedStatus, async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = req.params.id;
    const { title, description, orderIndex, learningObjectives, content, videoUrl, durationMinutes } = req.body;

    if (!title) {
      res.status(400).json({ error: 'Module title is required.' });
      return;
    }

    const moduleId = 'mod_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO course_modules (
        id, course_id, title, description, order_index,
        learning_objectives, content, video_url, duration_minutes, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
      [
        moduleId,
        courseId,
        title.trim(),
        description || null,
        parseInt(orderIndex || '0', 10),
        learningObjectives || null,
        content || null,
        videoUrl || null,
        parseInt(durationMinutes || '20', 10),
      ]
    );

    res.status(201).json({ message: 'Module added successfully.', moduleId });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to add module: ' + err.message });
  }
});

// 6. Enroll Trainee in Course (Prevents duplicate enrollment)
router.post('/:id/enroll', authenticateUser, requireRole('TRAINEE'), requireApprovedStatus, async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = req.params.id;
    const traineeId = req.user!.id;

    // Verify course is published
    const courseRes = await executeRawSql(`SELECT id, title, status FROM courses WHERE id = $1`, [courseId]);
    if (!courseRes || !courseRes.rows || courseRes.rows.length === 0) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }

    if (courseRes.rows[0].status !== 'PUBLISHED') {
      res.status(400).json({ error: 'Cannot enroll in an unpublished course.' });
      return;
    }

    // Check duplicate enrollment
    const existing = await executeRawSql(
      `SELECT id FROM course_enrollments WHERE trainee_id = $1 AND course_id = $2`,
      [traineeId, courseId]
    );

    if (existing && existing.rows && existing.rows.length > 0) {
      res.status(409).json({ error: 'You are already enrolled in this course.' });
      return;
    }

    const enrollmentId = 'enr_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO course_enrollments (id, trainee_id, course_id, progress, completed_modules, is_completed, enrolled_at)
       VALUES ($1, $2, $3, 0, '[]', FALSE, NOW())`,
      [enrollmentId, traineeId, courseId]
    );

    // Notify trainee
    const notifId = 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    await executeRawSql(
      `INSERT INTO notifications (id, userId, title, message, type, is_read, link_url, created_at)
       VALUES ($1, $2, $3, $4, $5, FALSE, $6, NOW())`,
      [
        notifId,
        traineeId,
        'Enrollment Confirmed',
        `You have enrolled in "${courseRes.rows[0].title}". Begin Module 1 to launch your learning journey!`,
        'SUCCESS',
        `/learn/${courseId}`,
      ]
    );

    await recordAuditLog({
      actorId: traineeId,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'COURSE_ENROLLED',
      targetType: 'COURSE',
      targetId: courseId,
      metadata: { courseTitle: courseRes.rows[0].title },
    });

    res.status(201).json({ message: 'Enrolled successfully!', enrollmentId });
  } catch (err: any) {
    res.status(500).json({ error: 'Enrollment failed: ' + err.message });
  }
});

// 7. Complete Module & Track Progress
router.post('/:id/complete-module', authenticateUser, requireRole('TRAINEE'), async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = req.params.id;
    const { moduleId, durationMinutes = 15 } = req.body;
    const traineeId = req.user!.id;

    if (!moduleId) {
      res.status(400).json({ error: 'moduleId is required.' });
      return;
    }

    // Get current enrollment
    const enrollRes = await executeRawSql(
      `SELECT id, completed_modules FROM course_enrollments WHERE trainee_id = $1 AND course_id = $2`,
      [traineeId, courseId]
    );

    if (!enrollRes || !enrollRes.rows || enrollRes.rows.length === 0) {
      res.status(400).json({ error: 'Trainee is not enrolled in this course.' });
      return;
    }

    const currentEnrollment = enrollRes.rows[0];
    let completedModules: string[] = [];
    try {
      completedModules = currentEnrollment.completed_modules ? JSON.parse(currentEnrollment.completed_modules) : [];
    } catch {
      completedModules = [];
    }

    if (!completedModules.includes(moduleId)) {
      completedModules.push(moduleId);
    }

    // Get total modules count
    const totalModulesRes = await executeRawSql(
      `SELECT COUNT(*) as total FROM course_modules WHERE course_id = $1`,
      [courseId]
    );
    const totalCount = parseInt(totalModulesRes.rows[0].total || '1', 10);
    const newProgress = Math.min(100, Math.round((completedModules.length / totalCount) * 100));
    const isCompleted = newProgress === 100;

    await executeRawSql(
      `UPDATE course_enrollments SET
        completed_modules = $1,
        progress = $2,
        is_completed = $3,
        completed_at = CASE WHEN $3 = TRUE AND completed_at IS NULL THEN NOW() ELSE completed_at END
       WHERE id = $4`,
      [JSON.stringify(completedModules), newProgress, isCompleted, currentEnrollment.id]
    );

    // Record activity for streak tracking
    await recordTraineeActivity(traineeId, durationMinutes, 'MODULE');

    res.json({
      message: 'Module marked as completed.',
      progress: newProgress,
      isCompleted,
      completedModules,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update module progress: ' + err.message });
  }
});

// 8. Get Trainee Enrolled Courses
router.get('/trainee/my-enrollments', authenticateUser, requireRole('TRAINEE'), async (req: Request, res: Response): Promise<void> => {
  try {
    const resEnrollments = await executeRawSql(
      `SELECT ce.id as enrollment_id, ce.progress, ce.completed_modules, ce.is_completed,
              ce.completed_at, ce.enrolled_at,
              c.id as course_id, c.title, c.description, c.category, c.subject, c.difficulty,
              c.duration, c.thumbnail_url,
              u.full_name as trainer_name, u.avatar_url as trainer_avatar,
              (SELECT COUNT(*) FROM course_modules cm WHERE cm.course_id = c.id) as total_modules
       FROM course_enrollments ce
       JOIN courses c ON ce.course_id = c.id
       JOIN users u ON c.trainer_id = u.id
       WHERE ce.trainee_id = $1
       ORDER BY ce.enrolled_at DESC`,
      [req.user!.id]
    );

    res.json({
      enrollments: resEnrollments.rows || [],
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch enrollments: ' + err.message });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser } from '../middleware/auth.ts';

const router = Router();

// 1. List Doubts for current user (Trainee sees their own; Trainer sees their doubts; Admin sees all)
router.get('/', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = req.user!;
    const { status, targetType, courseId, limit = 50, offset = 0 } = req.query;

    let query = `
      SELECT d.id, d.trainee_id, d.target_type, d.trainer_id, d.guidance_provider_id,
             d.course_id, d.module_id, d.title, d.description, d.priority, d.status,
             d.created_at, d.updated_at,
             tu.full_name as trainee_name, tu.avatar_url as trainee_avatar,
             tr.full_name as trainer_name, tr.avatar_url as trainer_avatar,
             gp.name as guidance_provider_name, gp.title as guidance_provider_title, gp.avatar_url as guidance_provider_avatar,
             c.title as course_title,
             cm.title as module_title,
             (SELECT COUNT(*) FROM doubt_replies dr WHERE dr.doubt_id = d.id) as replies_count
      FROM doubts d
      JOIN users tu ON d.trainee_id = tu.id
      LEFT JOIN users tr ON d.trainer_id = tr.id
      LEFT JOIN guidance_providers gp ON d.guidance_provider_id = gp.id
      LEFT JOIN courses c ON d.course_id = c.id
      LEFT JOIN course_modules cm ON d.module_id = cm.id
      WHERE 1=1
    `;
    const params: any[] = [];

    // Role-based visibility
    if (user.role === 'TRAINEE') {
      params.push(user.id);
      query += ` AND d.trainee_id = $${params.length}`;
    } else if (user.role === 'TRAINER') {
      params.push(user.id);
      query += ` AND (d.trainer_id = $${params.length} OR d.course_id IN (SELECT id FROM courses WHERE trainer_id = $${params.length}))`;
    }
    // Admin can view all doubts across the institution

    if (status && typeof status === 'string' && status !== 'ALL') {
      params.push(status.toUpperCase());
      query += ` AND d.status = $${params.length}`;
    }

    if (targetType && typeof targetType === 'string' && targetType !== 'ALL') {
      params.push(targetType.toUpperCase());
      query += ` AND d.target_type = $${params.length}`;
    }

    if (courseId && typeof courseId === 'string') {
      params.push(courseId);
      query += ` AND d.course_id = $${params.length}`;
    }

    query += ` ORDER BY d.updated_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit as string, 10) || 50);
    params.push(parseInt(offset as string, 10) || 0);

    const doubtsRes = await executeRawSql(query, params);

    res.json({
      doubts: (doubtsRes.rows || []).map((row: any) => ({
        ...row,
        repliesCount: parseInt(row.replies_count || '0', 10),
      })),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch doubts: ' + err.message });
  }
});

// 2. Get Single Doubt Discussion with all replies
router.get('/:id', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const doubtId = req.params.id;

    const doubtRes = await executeRawSql(
      `SELECT d.id, d.trainee_id, d.target_type, d.trainer_id, d.guidance_provider_id,
              d.course_id, d.module_id, d.title, d.description, d.priority, d.status,
              d.created_at, d.updated_at,
              tu.full_name as trainee_name, tu.avatar_url as trainee_avatar,
              tr.full_name as trainer_name, tr.avatar_url as trainer_avatar,
              gp.name as guidance_provider_name, gp.title as guidance_provider_title, gp.avatar_url as guidance_provider_avatar,
              c.title as course_title,
              cm.title as module_title
       FROM doubts d
       JOIN users tu ON d.trainee_id = tu.id
       LEFT JOIN users tr ON d.trainer_id = tr.id
       LEFT JOIN guidance_providers gp ON d.guidance_provider_id = gp.id
       LEFT JOIN courses c ON d.course_id = c.id
       LEFT JOIN course_modules cm ON d.module_id = cm.id
       WHERE d.id = $1`,
      [doubtId]
    );

    if (!doubtRes.rows || doubtRes.rows.length === 0) {
      res.status(404).json({ error: 'Doubt thread not found.' });
      return;
    }

    // Fetch replies in chronological order
    const repliesRes = await executeRawSql(
      `SELECT dr.id, dr.author_id, dr.author_name, dr.author_role, dr.content,
              dr.is_solution, dr.created_at,
              u.avatar_url as author_avatar
       FROM doubt_replies dr
       LEFT JOIN users u ON dr.author_id = u.id
       WHERE dr.doubt_id = $1
       ORDER BY dr.created_at ASC`,
      [doubtId]
    );

    res.json({
      doubt: doubtRes.rows[0],
      replies: repliesRes.rows || [],
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch doubt details: ' + err.message });
  }
});

// 3. Trainee Create Doubt Discussion
router.post('/', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;
    const {
      targetType = 'TRAINER', // 'TRAINER' | 'GUIDANCE_PROVIDER'
      trainerId,
      guidanceProviderId,
      courseId,
      moduleId,
      title,
      description,
      priority = 'NORMAL',
    } = req.body;

    if (!title || !description) {
      res.status(400).json({ error: 'Doubt title and description are required.' });
      return;
    }

    if (targetType === 'TRAINER' && !trainerId) {
      // If courseId provided, auto-resolve course's trainer
      if (courseId) {
        const cRes = await executeRawSql(`SELECT trainer_id FROM courses WHERE id = $1`, [courseId]);
        if (cRes.rows && cRes.rows.length > 0) {
          req.body.trainerId = cRes.rows[0].trainer_id;
        }
      }
    }

    const effectiveTrainerId = targetType === 'TRAINER' ? (trainerId || req.body.trainerId || null) : null;
    const effectiveGuidanceProviderId = targetType === 'GUIDANCE_PROVIDER' ? (guidanceProviderId || null) : null;

    const id = 'doubt_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO doubts (
         id, trainee_id, target_type, trainer_id, guidance_provider_id,
         course_id, module_id, title, description, priority, status, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'OPEN', NOW(), NOW())`,
      [
        id,
        traineeId,
        targetType.toUpperCase(),
        effectiveTrainerId,
        effectiveGuidanceProviderId,
        courseId || null,
        moduleId || null,
        title.trim(),
        description.trim(),
        priority.toUpperCase(),
      ]
    );

    res.status(201).json({
      message: 'Doubt discussion started successfully.',
      doubtId: id,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create doubt: ' + err.message });
  }
});

// 4. Post Reply to Doubt Discussion
router.post('/:id/replies', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const doubtId = req.params.id;
    const { content } = req.body;
    const user = req.user!;

    if (!content || !content.trim()) {
      res.status(400).json({ error: 'Reply content cannot be empty.' });
      return;
    }

    const doubtCheck = await executeRawSql(`SELECT id, status, target_type FROM doubts WHERE id = $1`, [doubtId]);
    if (!doubtCheck.rows || doubtCheck.rows.length === 0) {
      res.status(404).json({ error: 'Doubt thread not found.' });
      return;
    }

    const replyId = 'rep_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    // If a trainer, guidance provider or admin responds, update status to ANSWERED
    let newStatus = doubtCheck.rows[0].status;
    if (user.role === 'TRAINER' || user.role === 'ADMIN') {
      newStatus = 'ANSWERED';
    }

    await executeRawSql(
      `INSERT INTO doubt_replies (id, doubt_id, author_id, author_name, author_role, content, is_solution, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, FALSE, NOW())`,
      [
        replyId,
        doubtId,
        user.id,
        user.fullName || 'User',
        user.role,
        content.trim(),
      ]
    );

    await executeRawSql(
      `UPDATE doubts SET status = $1, updated_at = NOW() WHERE id = $2`,
      [newStatus, doubtId]
    );

    res.status(201).json({
      message: 'Reply posted successfully.',
      replyId,
      status: newStatus,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to post reply: ' + err.message });
  }
});

// 5. Update Doubt Status (e.g., Mark RESOLVED or set status)
router.patch('/:id/status', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const doubtId = req.params.id;
    const { status, solutionReplyId } = req.body;

    if (!status || !['OPEN', 'IN_PROGRESS', 'ANSWERED', 'RESOLVED'].includes(status.toUpperCase())) {
      res.status(400).json({ error: 'Valid status (OPEN, IN_PROGRESS, ANSWERED, RESOLVED) is required.' });
      return;
    }

    await executeRawSql(
      `UPDATE doubts SET status = $1, updated_at = NOW() WHERE id = $2`,
      [status.toUpperCase(), doubtId]
    );

    if (solutionReplyId) {
      await executeRawSql(
        `UPDATE doubt_replies SET is_solution = (id = $1) WHERE doubt_id = $2`,
        [solutionReplyId, doubtId]
      );
    }

    res.json({ message: 'Doubt status updated successfully.', status: status.toUpperCase() });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update doubt status: ' + err.message });
  }
});

export default router;

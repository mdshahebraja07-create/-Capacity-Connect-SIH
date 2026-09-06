import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, optionalAuth } from '../middleware/auth.ts';

const router = Router();

// 1. Get Course Feedback & Average Rating
router.get('/courses/:courseId', optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = req.params.courseId;

    const feedbackRes = await executeRawSql(
      `SELECT cf.id, cf.rating, cf.comment, cf.created_at,
              u.full_name as author_name, u.avatar_url as author_avatar
       FROM course_feedback cf
       JOIN users u ON cf.trainee_id = u.id
       WHERE cf.course_id = $1
       ORDER BY cf.created_at DESC`,
      [courseId]
    );

    const statsRes = await executeRawSql(
      `SELECT COUNT(*) as total_reviews, COALESCE(AVG(rating), 0) as avg_rating FROM course_feedback WHERE course_id = $1`,
      [courseId]
    );

    res.json({
      reviews: feedbackRes.rows || [],
      totalReviews: parseInt(statsRes.rows[0]?.total_reviews || '0', 10),
      avgRating: parseFloat(statsRes.rows[0]?.avg_rating || '0').toFixed(1),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch reviews: ' + err.message });
  }
});

// 2. Submit Course Feedback
router.post('/courses/:courseId', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = req.params.courseId;
    const { rating, comment } = req.body;
    const traineeId = req.user!.id;

    if (!rating || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Valid rating between 1 and 5 is required.' });
      return;
    }

    const id = 'fb_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO course_feedback (id, course_id, trainee_id, rating, comment, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [id, courseId, traineeId, parseInt(rating, 10), comment ? comment.trim() : null]
    );

    res.status(201).json({ message: 'Feedback submitted successfully.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to submit feedback: ' + err.message });
  }
});

// 3. Get Course Discussions
router.get('/discussions/:courseId', optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = req.params.courseId;

    const discRes = await executeRawSql(
      `SELECT cd.id, cd.parent_id, cd.content, cd.created_at,
              u.id as user_id, u.full_name as author_name, u.avatar_url as author_avatar, u.role as author_role
       FROM course_discussions cd
       JOIN users u ON cd.user_id = u.id
       WHERE cd.course_id = $1
       ORDER BY cd.created_at ASC`,
      [courseId]
    );

    res.json({ discussions: discRes.rows || [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch discussions: ' + err.message });
  }
});

// 4. Post in Course Discussion
router.post('/discussions/:courseId', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = req.params.courseId;
    const { content, parentId } = req.body;

    if (!content || !content.trim()) {
      res.status(400).json({ error: 'Discussion message content is required.' });
      return;
    }

    const id = 'disc_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO course_discussions (id, course_id, user_id, parent_id, content, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [id, courseId, req.user!.id, parentId || null, content.trim()]
    );

    res.status(201).json({ message: 'Discussion posted successfully.', id });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to post discussion: ' + err.message });
  }
});

export default router;

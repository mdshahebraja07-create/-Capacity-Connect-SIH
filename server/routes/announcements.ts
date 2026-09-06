import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole } from '../middleware/auth.ts';
import { recordAuditLog } from '../middleware/audit.ts';

const router = Router();

// 1. Get Published Announcements (Public / Homepage / Dashboard)
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const annRes = await executeRawSql(
      `SELECT a.id, a.title, a.content, a.category, a.status, a.published_at, a.created_at,
              u.full_name as author_name
       FROM announcements a
       JOIN users u ON a.author_id = u.id
       WHERE a.status = 'PUBLISHED'
       ORDER BY a.published_at DESC`
    );

    res.json({ announcements: annRes.rows || [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch announcements: ' + err.message });
  }
});

// 2. Admin Create Announcement
router.post('/', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, content, category = 'GENERAL', status = 'PUBLISHED' } = req.body;

    if (!title || !content) {
      res.status(400).json({ error: 'Title and content are required.' });
      return;
    }

    const id = 'ann_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO announcements (id, title, content, category, status, author_id, published_at, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
      [id, title.trim(), content.trim(), category, status, req.user!.id]
    );

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'ANNOUNCEMENT_PUBLISHED',
      targetType: 'ANNOUNCEMENT',
      targetId: id,
      metadata: { title, category },
    });

    res.status(201).json({ message: 'Announcement created successfully.', id });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create announcement: ' + err.message });
  }
});

// 3. Get Achievements
router.get('/achievements', async (_req: Request, res: Response): Promise<void> => {
  try {
    const achRes = await executeRawSql(`SELECT id, title, description, icon, criteria, category FROM achievements ORDER BY title ASC`);
    res.json({ achievements: achRes.rows || [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch achievements: ' + err.message });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser } from '../middleware/auth.ts';

const router = Router();

// 1. Get User Notifications & Unread Count
router.get('/', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;

    const notifsRes = await executeRawSql(
      `SELECT id, title, message, type, is_read, link_url, created_at
       FROM notifications
       WHERE userId = $1
       ORDER BY created_at DESC
       LIMIT 30`,
      [userId]
    );

    const unreadRes = await executeRawSql(
      `SELECT COUNT(*) as unread_count FROM notifications WHERE userId = $1 AND is_read = FALSE`,
      [userId]
    );

    res.json({
      notifications: notifsRes.rows || [],
      unreadCount: parseInt(unreadRes.rows[0]?.unread_count || '0', 10),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch notifications: ' + err.message });
  }
});

// 2. Mark Single Notification as Read
router.post('/:id/read', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const notifId = req.params.id;
    await executeRawSql(`UPDATE notifications SET is_read = TRUE WHERE id = $1 AND userId = $2`, [notifId, req.user!.id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update notification: ' + err.message });
  }
});

// 3. Mark All Notifications as Read
router.post('/mark-all-read', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    await executeRawSql(`UPDATE notifications SET is_read = TRUE WHERE userId = $1`, [req.user!.id]);
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update notifications: ' + err.message });
  }
});

export default router;

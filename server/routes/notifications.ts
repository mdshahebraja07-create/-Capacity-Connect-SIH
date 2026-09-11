import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser } from '../middleware/auth.ts';

const router = Router();

// 1. Get User Notifications & Unread Count
router.get('/', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;

    let notifsRes = await executeRawSql(
      `SELECT id, title, message, type, is_read, link_url, created_at
       FROM notifications
       WHERE userId = $1
       ORDER BY created_at DESC
       LIMIT 30`,
      [userId]
    );

    // If no notifications exist yet for this user, bootstrap realistic initial course and competency notifications
    if (!notifsRes.rows || notifsRes.rows.length === 0) {
      const initialAlerts = [
        {
          id: 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16),
          title: 'New Course Assigned: Cloud Native Architectures',
          message: 'You have been enrolled in "Modern Cloud Architecture & Kubernetes Masterclass". Complete Module 1 by Friday.',
          type: 'COURSE_ASSIGNMENT',
          link_url: '/courses',
        },
        {
          id: 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16),
          title: 'Competency Milestone Achieved',
          message: 'Your competency "Cloud Systems & Container Orchestration" advanced to Level 3 (Proficient) following peer verification.',
          type: 'COMPETENCY_UPDATE',
          link_url: '/competencies',
        },
        {
          id: 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16),
          title: 'Course Due Date Reminder',
          message: 'Interactive Lab 3 for "Full-Stack Distributed Systems" is due in 3 days. Check your progress in the Learning Hub.',
          type: 'COURSE_ASSIGNMENT',
          link_url: '/courses',
        },
        {
          id: 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16),
          title: 'Competency Target Updated',
          message: 'A new target skill "AI & LLM Integration Patterns" has been added to your professional competency roadmap.',
          type: 'COMPETENCY_UPDATE',
          link_url: '/competencies',
        },
      ];

      for (const alert of initialAlerts) {
        await executeRawSql(
          `INSERT INTO notifications (id, userId, title, message, type, is_read, link_url, created_at)
           VALUES ($1, $2, $3, $4, $5, FALSE, $6, NOW())`,
          [alert.id, userId, alert.title, alert.message, alert.type, alert.link_url]
        );
      }

      notifsRes = await executeRawSql(
        `SELECT id, title, message, type, is_read, link_url, created_at
         FROM notifications
         WHERE userId = $1
         ORDER BY created_at DESC
         LIMIT 30`,
        [userId]
      );
    }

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

// 4. Simulate Real-Time Alert (New Course Assignment or Competency Update)
router.post('/simulate', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { type = 'COURSE_ASSIGNMENT' } = req.body;

    let title = 'New Course Assigned: DevOps CI/CD Automation';
    let message = 'Trainer Elena Vance assigned you to the "Hands-on GitLab & Kubernetes Deployment Sprint". Start Module 1 today.';
    let notifType = 'COURSE_ASSIGNMENT';
    let linkUrl = '/courses';

    if (type === 'COMPETENCY_UPDATE') {
      title = 'Competency Verified & Level Upgraded';
      message = 'Your competency "Microservices Reliability & Observability" has been validated by an instructor. Skill score increased to 92/100.';
      notifType = 'COMPETENCY_UPDATE';
      linkUrl = '/competencies';
    }

    const notifId = 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    await executeRawSql(
      `INSERT INTO notifications (id, userId, title, message, type, is_read, link_url, created_at)
       VALUES ($1, $2, $3, $4, $5, FALSE, $6, NOW())`,
      [notifId, userId, title, message, notifType, linkUrl]
    );

    res.json({
      success: true,
      notification: {
        id: notifId,
        title,
        message,
        type: notifType,
        link_url: linkUrl,
        is_read: false,
        created_at: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to simulate notification: ' + err.message });
  }
});

export default router;

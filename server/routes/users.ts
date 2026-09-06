import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole, optionalAuth } from '../middleware/auth.ts';
import { recordAuditLog } from '../middleware/audit.ts';

const router = Router();

// 1. List Users (Admins can view/filter all users; guests and non-admins can view approved trainers)
router.get('/', optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, role, status, limit = 50, offset = 0 } = req.query;

    const isAdmin = req.user?.role === 'ADMIN';
    const isPublicTrainerRequest =
      (role === 'TRAINER') && (status === 'APPROVED' || !status);

    // If requester is not an admin, they are strictly only permitted to list approved trainers
    if (!isAdmin && !isPublicTrainerRequest) {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized: Missing or invalid authentication token.' });
        return;
      }
      res.status(403).json({ error: 'Forbidden: Administrator privileges required.' });
      return;
    }

    let query = '';
    const params: any[] = [];

    if (isAdmin) {
      // Admin query: full administrative columns including contact and verification status
      query = `
        SELECT id, email, role, status, is_email_verified, full_name, avatar_url,
               phone, location, bio, qualifications, education, work_experience,
               skills, expertise, subjects, years_experience, organization,
               department, rejection_reason, created_at, updated_at
        FROM users
        WHERE 1=1
      `;

      if (search && typeof search === 'string' && search.trim().length > 0) {
        params.push(`%${search.trim().toLowerCase()}%`);
        query += ` AND (LOWER(full_name) LIKE $${params.length} OR LOWER(email) LIKE $${params.length} OR LOWER(COALESCE(organization, '')) LIKE $${params.length})`;
      }

      if (role && typeof role === 'string' && role !== 'ALL') {
        params.push(role.toUpperCase());
        query += ` AND role = $${params.length}`;
      }

      if (status && typeof status === 'string' && status !== 'ALL') {
        params.push(status.toUpperCase());
        query += ` AND status = $${params.length}`;
      }
    } else {
      // Non-admin / Public query: only approved trainers with safe public profile data (no emails/phones)
      query = `
        SELECT id, role, status, full_name, avatar_url, bio, qualifications,
               education, work_experience, skills, expertise, subjects,
               years_experience, organization, department, created_at
        FROM users
        WHERE role = 'TRAINER' AND status = 'APPROVED'
      `;

      if (search && typeof search === 'string' && search.trim().length > 0) {
        params.push(`%${search.trim().toLowerCase()}%`);
        query += ` AND (LOWER(full_name) LIKE $${params.length} OR LOWER(COALESCE(expertise, '')) LIKE $${params.length} OR LOWER(COALESCE(organization, '')) LIKE $${params.length})`;
      }
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit as string, 10) || 50);
    params.push(parseInt(offset as string, 10) || 0);

    const usersRes = await executeRawSql(query, params);

    // Get total count
    let countQuery = isAdmin
      ? `SELECT COUNT(*) as total FROM users WHERE 1=1`
      : `SELECT COUNT(*) as total FROM users WHERE role = 'TRAINER' AND status = 'APPROVED'`;
    const countParams: any[] = [];

    if (isAdmin) {
      if (search && typeof search === 'string' && search.trim().length > 0) {
        countParams.push(`%${search.trim().toLowerCase()}%`);
        countQuery += ` AND (LOWER(full_name) LIKE $${countParams.length} OR LOWER(email) LIKE $${countParams.length})`;
      }
      if (role && typeof role === 'string' && role !== 'ALL') {
        countParams.push(role.toUpperCase());
        countQuery += ` AND role = $${countParams.length}`;
      }
      if (status && typeof status === 'string' && status !== 'ALL') {
        countParams.push(status.toUpperCase());
        countQuery += ` AND status = $${countParams.length}`;
      }
    } else if (search && typeof search === 'string' && search.trim().length > 0) {
      countParams.push(`%${search.trim().toLowerCase()}%`);
      countQuery += ` AND (LOWER(full_name) LIKE $${countParams.length} OR LOWER(COALESCE(expertise, '')) LIKE $${countParams.length})`;
    }

    const countRes = await executeRawSql(countQuery, countParams);

    // Provide both camelCase and snake_case properties for compatibility across components
    const normalizedUsers = (usersRes.rows || []).map((row: any) => ({
      ...row,
      fullName: row.full_name || row.fullName || 'User',
      avatarUrl: row.avatar_url || row.avatarUrl,
      yearsExperience:
        row.years_experience !== undefined
          ? Number(row.years_experience)
          : (row.yearsExperience || 0),
      isEmailVerified:
        row.is_email_verified !== undefined ? !!row.is_email_verified : row.isEmailVerified,
      rejectionReason: row.rejection_reason || row.rejectionReason,
      createdAt: row.created_at || row.createdAt,
      updatedAt: row.updated_at || row.updatedAt,
    }));

    res.json({
      users: normalizedUsers,
      trainers: normalizedUsers,
      total: parseInt(countRes?.rows[0]?.total || `${normalizedUsers.length}`, 10),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch users: ' + err.message });
  }
});

// Dedicated Public Trainers Directory Endpoint
router.get('/trainers', async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, limit = 50, offset = 0 } = req.query;

    let query = `
      SELECT id, role, status, full_name, avatar_url, bio, qualifications,
             education, work_experience, skills, expertise, subjects,
             years_experience, organization, department, created_at
      FROM users
      WHERE role = 'TRAINER' AND status = 'APPROVED'
    `;
    const params: any[] = [];

    if (search && typeof search === 'string' && search.trim().length > 0) {
      params.push(`%${search.trim().toLowerCase()}%`);
      query += ` AND (LOWER(full_name) LIKE $${params.length} OR LOWER(COALESCE(expertise, '')) LIKE $${params.length} OR LOWER(COALESCE(organization, '')) LIKE $${params.length})`;
    }

    query += ` ORDER BY years_experience DESC, created_at ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit as string, 10) || 50);
    params.push(parseInt(offset as string, 10) || 0);

    const trainersRes = await executeRawSql(query, params);

    const trainers = (trainersRes.rows || []).map((row: any) => ({
      ...row,
      fullName: row.full_name || row.fullName || 'Trainer',
      avatarUrl: row.avatar_url || row.avatarUrl,
      yearsExperience:
        row.years_experience !== undefined
          ? Number(row.years_experience)
          : (row.yearsExperience || 0),
      createdAt: row.created_at || row.createdAt,
    }));

    res.json({
      trainers,
      users: trainers,
      total: trainers.length,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch trainers: ' + err.message });
  }
});

// 2. Get Pending Approvals (Trainers awaiting admin review)
router.get('/pending-approvals', authenticateUser, requireRole('ADMIN'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const resTrainers = await executeRawSql(
      `SELECT id, email, role, status, full_name, avatar_url, phone, location,
              bio, qualifications, education, work_experience, expertise, subjects,
              years_experience, organization, department, created_at
       FROM users
       WHERE role = 'TRAINER' AND status = 'PENDING'
       ORDER BY created_at ASC`
    );

    res.json({
      pendingTrainers: resTrainers.rows || [],
      count: resTrainers.rows ? resTrainers.rows.length : 0,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch pending approvals: ' + err.message });
  }
});

// 3. Get User By ID
router.get('/:id', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const targetId = req.params.id;

    // Only Admin or the user themselves can view full private details
    if (req.user!.role !== 'ADMIN' && req.user!.id !== targetId) {
      // Non-admins can only see public profile of trainers or basic trainee name
      const pubRes = await executeRawSql(
        `SELECT id, full_name, avatar_url, role, bio, qualifications, expertise, subjects, years_experience, organization, department
         FROM users WHERE id = $1 LIMIT 1`,
        [targetId]
      );
      if (!pubRes || !pubRes.rows || pubRes.rows.length === 0) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      res.json({ user: pubRes.rows[0] });
      return;
    }

    const userRes = await executeRawSql(
      `SELECT id, email, role, status, is_email_verified, full_name, avatar_url,
              phone, location, bio, qualifications, education, work_experience,
              skills, interests, career_goals, expertise, subjects, years_experience,
              organization, department, rejection_reason, created_at, updated_at
       FROM users WHERE id = $1 LIMIT 1`,
      [targetId]
    );

    if (!userRes || !userRes.rows || userRes.rows.length === 0) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    res.json({ user: userRes.rows[0] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve user: ' + err.message });
  }
});

// 4. Approve User (Admin only)
router.post('/:id/approve', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const targetId = req.params.id;

    const userRes = await executeRawSql(`SELECT id, email, role, full_name FROM users WHERE id = $1`, [targetId]);
    if (!userRes || !userRes.rows || userRes.rows.length === 0) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const targetUser = userRes.rows[0];

    await executeRawSql(
      `UPDATE users SET status = 'APPROVED', rejection_reason = NULL, updated_at = NOW() WHERE id = $1`,
      [targetId]
    );

    // Notify user of approval
    const notifId = 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    await executeRawSql(
      `INSERT INTO notifications (id, userId, title, message, type, is_read, link_url, created_at)
       VALUES ($1, $2, $3, $4, $5, FALSE, $6, NOW())`,
      [
        notifId,
        targetId,
        'Application Approved!',
        'Congratulations! Your trainer application has been approved by an administrator. You now have full access to create courses and resources.',
        'APPROVAL',
        '/trainer',
      ]
    );

    // Record audit log
    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'USER_APPROVED',
      targetType: 'USER',
      targetId,
      metadata: { targetEmail: targetUser.email, targetRole: targetUser.role },
    });

    res.json({ message: `User ${targetUser.full_name} (${targetUser.email}) approved successfully.` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to approve user: ' + err.message });
  }
});

// 5. Reject User (Admin only)
router.post('/:id/reject', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const targetId = req.params.id;
    const { reason } = req.body;

    const userRes = await executeRawSql(`SELECT id, email, role, full_name FROM users WHERE id = $1`, [targetId]);
    if (!userRes || !userRes.rows || userRes.rows.length === 0) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const targetUser = userRes.rows[0];

    await executeRawSql(
      `UPDATE users SET status = 'REJECTED', rejection_reason = $1, updated_at = NOW() WHERE id = $2`,
      [reason || 'Application did not meet current eligibility requirements.', targetId]
    );

    // Notify user
    const notifId = 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    await executeRawSql(
      `INSERT INTO notifications (id, userId, title, message, type, is_read, created_at)
       VALUES ($1, $2, $3, $4, $5, FALSE, NOW())`,
      [
        notifId,
        targetId,
        'Application Status Update',
        `Your application review has concluded: ${reason || 'Application rejected.'}`,
        'WARNING',
      ]
    );

    // Record audit log
    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'USER_REJECTED',
      targetType: 'USER',
      targetId,
      metadata: { targetEmail: targetUser.email, reason },
    });

    res.json({ message: `User ${targetUser.full_name} rejected.` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to reject user: ' + err.message });
  }
});

// 6. Suspend User (Admin only, with last admin protection)
router.post('/:id/suspend', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const targetId = req.params.id;

    // Safeguard 1: Prevent suspending oneself
    if (targetId === req.user!.id) {
      res.status(400).json({ error: 'Action denied: Administrators cannot suspend their own account.' });
      return;
    }

    // Safeguard 2: Check if target is an Admin and if they are the last active Admin
    const targetRes = await executeRawSql(`SELECT id, email, role, status FROM users WHERE id = $1`, [targetId]);
    if (!targetRes || !targetRes.rows || targetRes.rows.length === 0) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const targetUser = targetRes.rows[0];

    if (targetUser.role === 'ADMIN') {
      const activeAdminCountRes = await executeRawSql(
        `SELECT COUNT(*) as count FROM users WHERE role = 'ADMIN' AND status = 'APPROVED'`
      );
      const activeAdmins = parseInt(activeAdminCountRes.rows[0].count, 10);
      if (activeAdmins <= 1) {
        res.status(400).json({
          error: 'Action denied: Cannot suspend the last remaining approved Administrator on the platform.',
        });
        return;
      }
    }

    await executeRawSql(`UPDATE users SET status = 'SUSPENDED', updated_at = NOW() WHERE id = $1`, [targetId]);

    // Record audit log
    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'USER_SUSPENDED',
      targetType: 'USER',
      targetId,
      metadata: { targetEmail: targetUser.email, targetRole: targetUser.role },
    });

    res.json({ message: `User account (${targetUser.email}) has been suspended.` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to suspend user: ' + err.message });
  }
});

// 7. Restore User (Admin only)
router.post('/:id/restore', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const targetId = req.params.id;

    const targetRes = await executeRawSql(`SELECT id, email, role FROM users WHERE id = $1`, [targetId]);
    if (!targetRes || !targetRes.rows || targetRes.rows.length === 0) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    await executeRawSql(`UPDATE users SET status = 'APPROVED', updated_at = NOW() WHERE id = $1`, [targetId]);

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'USER_RESTORED',
      targetType: 'USER',
      targetId,
      metadata: { targetEmail: targetRes.rows[0].email },
    });

    res.json({ message: `User account restored to APPROVED status.` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to restore user: ' + err.message });
  }
});

export default router;

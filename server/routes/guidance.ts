import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole, optionalAuth } from '../middleware/auth.ts';

const router = Router();

// 1. List Guidance Providers (Public / Trainees can view active; Admin can view all)
router.get('/', optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const isAdmin = req.user?.role === 'ADMIN';
    const statusFilter = req.query.status as string;

    let query = `
      SELECT gp.id, gp.name, gp.email, gp.title, gp.expertise, gp.department,
             gp.bio, gp.avatar_url, gp.availability, gp.status, gp.created_at,
             (SELECT COUNT(*) FROM doubts d WHERE d.guidance_provider_id = gp.id) as doubts_count,
             (SELECT COUNT(*) FROM doubts d WHERE d.guidance_provider_id = gp.id AND d.status = 'RESOLVED') as resolved_doubts_count
      FROM guidance_providers gp
    `;
    const params: any[] = [];

    if (!isAdmin) {
      query += ` WHERE gp.status = 'ACTIVE'`;
    } else if (statusFilter && statusFilter !== 'ALL') {
      params.push(statusFilter);
      query += ` WHERE gp.status = $1`;
    }

    query += ` ORDER BY gp.created_at ASC`;

    const providersRes = await executeRawSql(query, params);

    res.json({
      guidanceProviders: (providersRes.rows || []).map((row: any) => ({
        ...row,
        avatarUrl: row.avatar_url,
        createdAt: row.created_at,
        doubtsCount: parseInt(row.doubts_count || '0', 10),
        resolvedDoubtsCount: parseInt(row.resolved_doubts_count || '0', 10),
      })),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch guidance providers: ' + err.message });
  }
});

// 2. Get Single Guidance Provider by ID
router.get('/:id', optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const providerId = req.params.id;

    const resProvider = await executeRawSql(
      `SELECT gp.*, 
              (SELECT COUNT(*) FROM doubts d WHERE d.guidance_provider_id = gp.id) as doubts_count,
              (SELECT COUNT(*) FROM doubts d WHERE d.guidance_provider_id = gp.id AND d.status = 'RESOLVED') as resolved_doubts_count
       FROM guidance_providers gp
       WHERE gp.id = $1`,
      [providerId]
    );

    if (!resProvider.rows || resProvider.rows.length === 0) {
      res.status(404).json({ error: 'Guidance provider not found.' });
      return;
    }

    const row = resProvider.rows[0];
    res.json({
      guidanceProvider: {
        ...row,
        avatarUrl: row.avatar_url,
        createdAt: row.created_at,
        doubtsCount: parseInt(row.doubts_count || '0', 10),
        resolvedDoubtsCount: parseInt(row.resolved_doubts_count || '0', 10),
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch guidance provider: ' + err.message });
  }
});

// 3. Admin Add New Guidance Provider
router.post('/', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      email,
      title,
      expertise,
      department = 'General Guidance',
      bio,
      avatarUrl,
      availability = 'Mon-Fri 9:00 AM - 5:00 PM EST',
      status = 'ACTIVE',
    } = req.body;

    if (!name || !email || !title || !expertise) {
      res.status(400).json({ error: 'Name, email, title, and expertise are required.' });
      return;
    }

    const id = 'gp_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO guidance_providers (
         id, name, email, title, expertise, department, bio, avatar_url,
         availability, status, created_by, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())`,
      [
        id,
        name.trim(),
        email.trim().toLowerCase(),
        title.trim(),
        expertise.trim(),
        department.trim(),
        bio ? bio.trim() : null,
        avatarUrl || null,
        availability.trim(),
        status,
        req.user!.id,
      ]
    );

    res.status(201).json({
      message: 'Guidance provider added successfully.',
      id,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create guidance provider: ' + err.message });
  }
});

// 4. Admin Update Guidance Provider
router.put('/:id', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const providerId = req.params.id;
    const { name, email, title, expertise, department, bio, avatarUrl, availability, status } = req.body;

    const existing = await executeRawSql(`SELECT id FROM guidance_providers WHERE id = $1`, [providerId]);
    if (!existing.rows || existing.rows.length === 0) {
      res.status(404).json({ error: 'Guidance provider not found.' });
      return;
    }

    await executeRawSql(
      `UPDATE guidance_providers
       SET name = COALESCE($1, name),
           email = COALESCE($2, email),
           title = COALESCE($3, title),
           expertise = COALESCE($4, expertise),
           department = COALESCE($5, department),
           bio = COALESCE($6, bio),
           avatar_url = COALESCE($7, avatar_url),
           availability = COALESCE($8, availability),
           status = COALESCE($9, status),
           updated_at = NOW()
       WHERE id = $10`,
      [
        name ? name.trim() : null,
        email ? email.trim().toLowerCase() : null,
        title ? title.trim() : null,
        expertise ? expertise.trim() : null,
        department ? department.trim() : null,
        bio !== undefined ? bio : null,
        avatarUrl !== undefined ? avatarUrl : null,
        availability ? availability.trim() : null,
        status ? status : null,
        providerId,
      ]
    );

    res.json({ message: 'Guidance provider updated successfully.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update guidance provider: ' + err.message });
  }
});

// 5. Admin Delete Guidance Provider
router.delete('/:id', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const providerId = req.params.id;

    await executeRawSql(`DELETE FROM guidance_providers WHERE id = $1`, [providerId]);

    res.json({ message: 'Guidance provider removed successfully.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete guidance provider: ' + err.message });
  }
});

export default router;

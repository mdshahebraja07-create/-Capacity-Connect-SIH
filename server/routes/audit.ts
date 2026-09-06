import { Router, Request, Response } from 'express';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole } from '../middleware/auth.ts';

const router = Router();

// 1. Get Audit Logs (Admin only, with filters)
router.get('/', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { action, targetType, limit = 50, offset = 0 } = req.query;

    let query = `
      SELECT id, actor_id, actor_email, actor_role, action, target_type, target_id, ip_address, metadata, created_at
      FROM audit_logs
      WHERE 1=1
    `;
    const params: any[] = [];

    if (action && typeof action === 'string' && action !== 'ALL') {
      params.push(action);
      query += ` AND action = $${params.length}`;
    }

    if (targetType && typeof targetType === 'string' && targetType !== 'ALL') {
      params.push(targetType);
      query += ` AND target_type = $${params.length}`;
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit as string, 10) || 50);
    params.push(parseInt(offset as string, 10) || 0);

    const logsRes = await executeRawSql(query, params);

    // Parse metadata
    const parsedLogs = (logsRes.rows || []).map((l: any) => {
      let parsedMeta = null;
      try {
        parsedMeta = l.metadata ? JSON.parse(l.metadata) : null;
      } catch {
        parsedMeta = l.metadata;
      }
      return {
        ...l,
        metadata: parsedMeta,
      };
    });

    res.json({ logs: parsedLogs });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch audit logs: ' + err.message });
  }
});

export default router;

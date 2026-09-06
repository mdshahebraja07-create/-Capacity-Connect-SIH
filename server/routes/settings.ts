import { Router, Request, Response } from 'express';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole } from '../middleware/auth.ts';
import { recordAuditLog } from '../middleware/audit.ts';

const router = Router();

// 1. Get System Settings
router.get('/', authenticateUser, requireRole('ADMIN'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const settingsRes = await executeRawSql(`SELECT key, value, updated_at FROM system_settings`);
    const settingsMap: Record<string, string> = {};
    for (const s of settingsRes.rows || []) {
      settingsMap[s.key] = s.value;
    }
    res.json({ settings: settingsMap });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch settings: ' + err.message });
  }
});

// 2. Update System Setting
router.post('/', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { key, value } = req.body;

    if (!key || value === undefined) {
      res.status(400).json({ error: 'Setting key and value are required.' });
      return;
    }

    await executeRawSql(
      `INSERT INTO system_settings (key, value, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [key, String(value)]
    );

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'SYSTEM_SETTINGS_UPDATED',
      targetType: 'SETTING',
      targetId: key,
      metadata: { key, value },
    });

    res.json({ message: `Setting "${key}" saved.` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to save setting: ' + err.message });
  }
});

export default router;

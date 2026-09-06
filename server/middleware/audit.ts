import { executeRawSql } from '../db/index.ts';
import crypto from 'crypto';

export interface AuditLogEntry {
  actorId: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  ipAddress?: string | null;
  metadata?: any;
}

export async function recordAuditLog(entry: AuditLogEntry) {
  try {
    const id = 'audit_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const metadataString = entry.metadata ? JSON.stringify(entry.metadata) : null;

    await executeRawSql(
      `INSERT INTO audit_logs (id, actor_id, actor_email, actor_role, action, target_type, target_id, ip_address, metadata, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
      [
        id,
        entry.actorId,
        entry.actorEmail,
        entry.actorRole,
        entry.action,
        entry.targetType,
        entry.targetId || null,
        entry.ipAddress || null,
        metadataString,
      ]
    );
  } catch (error) {
    console.error('[Audit Log Error] Failed to write audit record:', error);
  }
}

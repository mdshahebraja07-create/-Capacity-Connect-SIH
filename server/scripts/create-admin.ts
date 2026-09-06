import { getDb, executeRawSql, initDatabase } from '../db/index.ts';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

export async function bootstrapAdmin(customEmail?: string, customPassword?: string) {
  await initDatabase();

  const email = (customEmail || process.env.ADMIN_BOOTSTRAP_EMAIL || 'admin@capacityconnect.org').trim().toLowerCase();
  let password = (customPassword || process.env.ADMIN_BOOTSTRAP_PASSWORD || '').trim();

  // Check if any admin already exists in the system
  const existingAdminRes = await executeRawSql(
    `SELECT id, email, status FROM users WHERE role = 'ADMIN' LIMIT 1`
  );

  if (existingAdminRes && existingAdminRes.rows && existingAdminRes.rows.length > 0) {
    const existing = existingAdminRes.rows[0];
    if (password) {
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(password, salt);
      await executeRawSql(
        `UPDATE users SET password_hash = $1, status = 'APPROVED', updated_at = NOW() WHERE id = $2`,
        [passwordHash, existing.id]
      );
      console.log(`[Admin Provisioning] Admin account (${existing.email}) credentials synchronized with ADMIN_BOOTSTRAP_PASSWORD.`);
    } else {
      console.log(`[Admin Bootstrap] An administrator account already exists: (${existing.email}). Duplicate admin bootstrap skipped.`);
    }
    return {
      success: true,
      alreadyExisted: true,
      adminEmail: existing.email,
    };
  }

  // If no password provided, generate a secure random password
  let wasGenerated = false;
  if (!password) {
    password = 'CC-' + crypto.randomBytes(6).toString('hex') + '!2026';
    wasGenerated = true;
  }

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);
  const adminId = 'admin_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

  await executeRawSql(
    `INSERT INTO users (
      id, email, password_hash, role, status, is_email_verified,
      full_name, bio, organization, department, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
    [
      adminId,
      email,
      passwordHash,
      'ADMIN',
      'APPROVED',
      true,
      'System Administrator',
      'Chief Learning & Capacity Building Director',
      'Capacity Connect Central',
      'Executive Leadership'
    ]
  );

  // Record audit log for first admin creation
  const auditId = 'audit_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  await executeRawSql(
    `INSERT INTO audit_logs (id, actor_id, actor_email, actor_role, action, target_type, target_id, metadata, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
    [
      auditId,
      adminId,
      email,
      'ADMIN',
      'BOOTSTRAP_ADMIN_PROVISIONED',
      'USER',
      adminId,
      JSON.stringify({ wasGeneratedPassword: wasGenerated })
    ]
  );

  console.log(`=======================================================`);
  console.log(`[Admin Provisioning] First Admin successfully provisioned!`);
  console.log(`Email: ${email}`);
  if (wasGenerated) {
    console.log(`Generated Password: ${password}`);
    console.log(`(Please store this password securely and change it in Settings)`);
  } else {
    console.log(`Password configured from environment variables.`);
  }
  console.log(`Role: ADMIN | Status: APPROVED`);
  console.log(`=======================================================`);

  return {
    success: true,
    alreadyExisted: false,
    adminEmail: email,
    generatedPassword: wasGenerated ? password : null,
  };
}

// If run directly from command line
if (process.argv[1]?.endsWith('create-admin.ts') || process.argv[1]?.endsWith('create-admin.js')) {
  const emailArg = process.argv[2];
  const passArg = process.argv[3];
  bootstrapAdmin(emailArg, passArg)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Admin Bootstrap Error]:', err);
      process.exit(1);
    });
}

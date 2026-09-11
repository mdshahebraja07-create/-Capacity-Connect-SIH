import { getDb, executeRawSql, initDatabase } from '../db/index.ts';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

export async function bootstrapAdmin(customEmail?: string, customPassword?: string) {
  await initDatabase();

  const primaryEmail = 'admin@capacityconnect.org';
  const defaultPassword = 'CapacityConnect2026!Admin';
  const customAdminEmail = (customEmail || process.env.ADMIN_BOOTSTRAP_EMAIL || '').trim().toLowerCase();
  const configuredPassword = (customPassword || process.env.ADMIN_BOOTSTRAP_PASSWORD || defaultPassword).trim();

  const salt = await bcrypt.genSalt(10);
  const primaryHash = await bcrypt.hash(defaultPassword, salt);
  const configuredHash = configuredPassword === defaultPassword ? primaryHash : await bcrypt.hash(configuredPassword, salt);

  // 1. Ensure primary platform admin account exists and matches default password
  const primaryCheck = await executeRawSql(`SELECT id, email FROM users WHERE LOWER(email) = $1 LIMIT 1`, [primaryEmail]);
  if (!primaryCheck || !primaryCheck.rows || primaryCheck.rows.length === 0) {
    const adminId = 'admin_primary_' + crypto.randomUUID().replace(/-/g, '').slice(0, 10);
    await executeRawSql(
      `INSERT INTO users (
        id, email, password_hash, role, status, is_email_verified,
        full_name, bio, organization, department, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
      [
        adminId,
        primaryEmail,
        primaryHash,
        'ADMIN',
        'APPROVED',
        true,
        'Platform Administrator',
        'Executive Capacity & Learning Director',
        'Capacity Connect Central',
        'System Administration'
      ]
    );
    console.log(`[Admin Provisioning] Primary admin created: ${primaryEmail}`);
  } else {
    // Synchronize primary admin password to ensure 1-click persona switch always works
    await executeRawSql(
      `UPDATE users SET password_hash = $1, role = 'ADMIN', status = 'APPROVED', updated_at = NOW() WHERE id = $2`,
      [primaryHash, primaryCheck.rows[0].id]
    );
  }

  // 2. Provision current user (fldhbt@gmail.com) as ADMIN
  const currentUserEmail = 'fldhbt@gmail.com';
  const currentUserCheck = await executeRawSql(`SELECT id, email FROM users WHERE LOWER(email) = $1 LIMIT 1`, [currentUserEmail]);
  if (!currentUserCheck || !currentUserCheck.rows || currentUserCheck.rows.length === 0) {
    const devUserId = 'admin_user_' + crypto.randomUUID().replace(/-/g, '').slice(0, 10);
    await executeRawSql(
      `INSERT INTO users (
        id, email, password_hash, role, status, is_email_verified,
        full_name, bio, organization, department, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
      [
        devUserId,
        currentUserEmail,
        primaryHash,
        'ADMIN',
        'APPROVED',
        true,
        'System Administrator',
        'Platform Super Administrator',
        'Capacity Connect Central',
        'Executive Leadership'
      ]
    );
    console.log(`[Admin Provisioning] User admin account created: ${currentUserEmail}`);
  } else {
    // Ensure user has ADMIN role, APPROVED status, and synchronized password hash
    await executeRawSql(
      `UPDATE users SET password_hash = $1, role = 'ADMIN', status = 'APPROVED', updated_at = NOW() WHERE id = $2`,
      [primaryHash, currentUserCheck.rows[0].id]
    );
  }

  // 3. If a secondary/custom admin email was specified (e.g. from environment or user prompt), ensure it also exists as an ADMIN
  if (customAdminEmail && customAdminEmail !== primaryEmail && customAdminEmail !== currentUserEmail) {
    const customCheck = await executeRawSql(`SELECT id, email FROM users WHERE LOWER(email) = $1 LIMIT 1`, [customAdminEmail]);
    if (!customCheck || !customCheck.rows || customCheck.rows.length === 0) {
      const customId = 'admin_custom_' + crypto.randomUUID().replace(/-/g, '').slice(0, 10);
      await executeRawSql(
        `INSERT INTO users (
          id, email, password_hash, role, status, is_email_verified,
          full_name, bio, organization, department, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
        [
          customId,
          customAdminEmail,
          configuredHash,
          'ADMIN',
          'APPROVED',
          true,
          'System Administrator',
          'Platform Super Administrator',
          'Capacity Connect Central',
          'Executive Leadership'
        ]
      );
      console.log(`[Admin Provisioning] Custom admin account created: ${customAdminEmail}`);
    } else {
      // Ensure custom admin has ADMIN role and APPROVED status
      await executeRawSql(
        `UPDATE users SET role = 'ADMIN', status = 'APPROVED', updated_at = NOW() WHERE id = $1`,
        [customCheck.rows[0].id]
      );
    }
  }

  return {
    success: true,
    adminEmail: primaryEmail,
    customAdminEmail: customAdminEmail || null,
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

import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import QRCode from 'qrcode';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole } from '../middleware/auth.ts';
import { recordAuditLog } from '../middleware/audit.ts';

const router = Router();

// 1. Public Certificate Verification Endpoint
router.get('/verify/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const certId = req.params.id;

    const certRes = await executeRawSql(
      `SELECT c.id, c.certificate_number, c.issue_date, c.expiry_date, c.status,
              c.issuing_organization, c.revocation_reason, c.revoked_at, c.verification_url, c.qr_code_data,
              u.full_name as trainee_name,
              tr.full_name as trainer_name,
              cr.title as course_title, cr.category as course_category, cr.difficulty as course_difficulty
       FROM certificates c
       JOIN users u ON c.trainee_id = u.id
       JOIN users tr ON c.trainer_id = tr.id
       JOIN courses cr ON c.course_id = cr.id
       WHERE c.id = $1 OR c.certificate_number = $1
       LIMIT 1`,
      [certId]
    );

    if (!certRes || !certRes.rows || certRes.rows.length === 0) {
      res.status(404).json({ error: 'Certificate record not found or invalid certificate ID.' });
      return;
    }

    const cert = certRes.rows[0];

    res.json({
      certificate: cert,
      isValid: cert.status === 'ACTIVE',
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to verify certificate: ' + err.message });
  }
});

// 2. Issue Certificate (Validates Real Eligibility)
router.post('/issue', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId, traineeId: requestedTraineeId } = req.body;
    const targetTraineeId = req.user!.role === 'ADMIN' && requestedTraineeId ? requestedTraineeId : req.user!.id;

    if (!courseId) {
      res.status(400).json({ error: 'courseId is required.' });
      return;
    }

    // Check existing certificate
    const existing = await executeRawSql(
      `SELECT id, certificate_number FROM certificates WHERE trainee_id = $1 AND course_id = $2`,
      [targetTraineeId, courseId]
    );

    if (existing && existing.rows && existing.rows.length > 0) {
      res.json({
        message: 'Certificate already issued for this course.',
        certificateId: existing.rows[0].id,
      });
      return;
    }

    // Check REAL Eligibility: Either enrollment progress is 100% OR passed post-test assessment
    const enrollRes = await executeRawSql(
      `SELECT is_completed, progress FROM course_enrollments WHERE trainee_id = $1 AND course_id = $2`,
      [targetTraineeId, courseId]
    );

    const hasCompletedCourse = enrollRes && enrollRes.rows && (enrollRes.rows[0]?.is_completed || enrollRes.rows[0]?.progress >= 100);

    const passedTestRes = await executeRawSql(
      `SELECT aa.is_passed
       FROM assessment_attempts aa
       JOIN assessments a ON aa.assessment_id = a.id
       WHERE aa.trainee_id = $1 AND a.course_id = $2 AND aa.is_passed = TRUE
       LIMIT 1`,
      [targetTraineeId, courseId]
    );

    const hasPassedTest = passedTestRes && passedTestRes.rows && passedTestRes.rows.length > 0;

    if (!hasCompletedCourse && !hasPassedTest && req.user!.role !== 'ADMIN') {
      res.status(400).json({
        error: 'Eligibility criteria not met. You must complete all course modules (100%) or pass the certification assessment before certificate issuance.',
      });
      return;
    }

    // Get Course and Trainer details
    const courseRes = await executeRawSql(`SELECT title, trainer_id FROM courses WHERE id = $1`, [courseId]);
    if (!courseRes || !courseRes.rows || courseRes.rows.length === 0) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }

    const course = courseRes.rows[0];
    const certId = 'cert_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const certNumber = 'CC-' + new Date().getFullYear() + '-' + crypto.randomBytes(4).toString('hex').toUpperCase();

    const baseUrl = process.env.APP_URL || '';
    const verificationUrl = `${baseUrl}/verify/certificate/${certId}`;

    // Generate QR Code data URL
    const qrCodeData = await QRCode.toDataURL(verificationUrl, { width: 256, margin: 1 });

    await executeRawSql(
      `INSERT INTO certificates (
        id, certificate_number, trainee_id, course_id, trainer_id,
        issuing_organization, issue_date, status, verification_url, qr_code_data
      ) VALUES ($1, $2, $3, $4, $5, 'Capacity Connect', NOW(), 'ACTIVE', $6, $7)`,
      [certId, certNumber, targetTraineeId, courseId, course.trainer_id, verificationUrl, qrCodeData]
    );

    // Notify Trainee
    const notifId = 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    await executeRawSql(
      `INSERT INTO notifications (id, userId, title, message, type, is_read, link_url, created_at)
       VALUES ($1, $2, $3, $4, $5, FALSE, $6, NOW())`,
      [
        notifId,
        targetTraineeId,
        'Certificate Issued!',
        `Congratulations! Your verified Certificate of Completion for "${course.title}" has been issued.`,
        'CERTIFICATE',
        `/verify/certificate/${certId}`,
      ]
    );

    // Record audit log
    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'CERTIFICATE_ISSUED',
      targetType: 'CERTIFICATE',
      targetId: certId,
      metadata: { certNumber, courseId, traineeId: targetTraineeId },
    });

    res.status(201).json({
      message: 'Certificate successfully generated!',
      certificateId: certId,
      certificateNumber: certNumber,
      verificationUrl,
    });
  } catch (err: any) {
    console.error('[Certificate Issue Error]:', err);
    res.status(500).json({ error: 'Failed to issue certificate: ' + err.message });
  }
});

// 3. Trainee's Certificates
router.get('/trainee/my-certificates', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const certsRes = await executeRawSql(
      `SELECT c.id, c.certificate_number, c.issue_date, c.status, c.verification_url, c.qr_code_data,
              cr.id as course_id, cr.title as course_title, cr.category as course_category,
              u.full_name as trainer_name
       FROM certificates c
       JOIN courses cr ON c.course_id = cr.id
       JOIN users u ON c.trainer_id = u.id
       WHERE c.trainee_id = $1
       ORDER BY c.issue_date DESC`,
      [req.user!.id]
    );

    res.json({ certificates: certsRes.rows || [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch certificates: ' + err.message });
  }
});

// 4. Admin List All Certificates
router.get('/', authenticateUser, requireRole('ADMIN'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const certsRes = await executeRawSql(
      `SELECT c.id, c.certificate_number, c.issue_date, c.status, c.revocation_reason, c.revoked_at,
              u.full_name as trainee_name, u.email as trainee_email,
              cr.title as course_title,
              tr.full_name as trainer_name
       FROM certificates c
       JOIN users u ON c.trainee_id = u.id
       JOIN users tr ON c.trainer_id = tr.id
       JOIN courses cr ON c.course_id = cr.id
       ORDER BY c.issue_date DESC`
    );

    res.json({ certificates: certsRes.rows || [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch all certificates: ' + err.message });
  }
});

// 5. Admin Revoke Certificate
router.post('/:id/revoke', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const certId = req.params.id;
    const { reason } = req.body;

    await executeRawSql(
      `UPDATE certificates SET status = 'REVOKED', revocation_reason = $1, revoked_at = NOW(), revoked_by = $2 WHERE id = $3`,
      [reason || 'Certificate revoked by administrative action.', req.user!.id, certId]
    );

    await recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'CERTIFICATE_REVOKED',
      targetType: 'CERTIFICATE',
      targetId: certId,
      metadata: { reason },
    });

    res.json({ message: 'Certificate has been marked as REVOKED.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to revoke certificate: ' + err.message });
  }
});

// 6. Skill Passport Aggregation Endpoint
router.get('/passport/:traineeId', async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.params.traineeId;

    // Get trainee profile
    const userRes = await executeRawSql(
      `SELECT id, full_name, avatar_url, bio, qualifications, education, work_experience,
              skills, interests, career_goals, organization, department, created_at
       FROM users WHERE id = $1`,
      [traineeId]
    );

    if (!userRes || !userRes.rows || userRes.rows.length === 0) {
      res.status(404).json({ error: 'Trainee not found.' });
      return;
    }

    const user = userRes.rows[0];

    // Get assessed competencies
    const compRes = await executeRawSql(
      `SELECT c.id, c.name, c.code, c.category, tc.current_level, tc.target_level, tc.last_assessed_at
       FROM trainee_competencies tc
       JOIN competencies c ON tc.competency_id = c.id
       WHERE tc.trainee_id = $1
       ORDER BY tc.current_level DESC`,
      [traineeId]
    );

    // Get earned certificates
    const certsRes = await executeRawSql(
      `SELECT c.id, c.certificate_number, c.issue_date, c.status, c.verification_url,
              cr.title as course_title, cr.category as course_category,
              tr.full_name as trainer_name
       FROM certificates c
       JOIN courses cr ON c.course_id = cr.id
       JOIN users tr ON c.trainer_id = tr.id
       WHERE c.trainee_id = $1 AND c.status = 'ACTIVE'
       ORDER BY c.issue_date DESC`,
      [traineeId]
    );

    // Get completed courses
    const completedCoursesRes = await executeRawSql(
      `SELECT cr.id, cr.title, cr.category, cr.difficulty, ce.completed_at
       FROM course_enrollments ce
       JOIN courses cr ON ce.course_id = cr.id
       WHERE ce.trainee_id = $1 AND ce.is_completed = TRUE
       ORDER BY ce.completed_at DESC`,
      [traineeId]
    );

    res.json({
      passport: {
        trainee: user,
        competencies: compRes.rows || [],
        certificates: certsRes.rows || [],
        completedCourses: completedCoursesRes.rows || [],
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load skill passport: ' + err.message });
  }
});

export default router;

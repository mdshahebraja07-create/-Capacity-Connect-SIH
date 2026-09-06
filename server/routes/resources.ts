import { Router, Request, Response } from 'express';
import multer from 'multer';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole, requireApprovedStatus, optionalAuth } from '../middleware/auth.ts';
import { saveUploadedFile, getAbsoluteFilePath } from '../services/storage.ts';
import { recordAuditLog } from '../middleware/audit.ts';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

// 1. List Resources (with courseId filter or trainer library)
router.get('/', optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId, trainerId } = req.query;

    let query = `
      SELECT r.id, r.title, r.description, r.trainer_id, r.course_id, r.module_id,
             r.file_type, r.file_size, r.file_name, r.storage_path, r.version,
             r.is_active, r.visibility, r.created_at,
             u.full_name as trainer_name,
             c.title as course_title
      FROM resources r
      JOIN users u ON r.trainer_id = u.id
      LEFT JOIN courses c ON r.course_id = c.id
      WHERE r.is_active = TRUE
    `;
    const params: any[] = [];

    if (courseId) {
      params.push(courseId);
      query += ` AND r.course_id = $${params.length}`;
    }

    if (trainerId) {
      params.push(trainerId);
      query += ` AND r.trainer_id = $${params.length}`;
    }

    query += ` ORDER BY r.created_at DESC`;

    const resourcesRes = await executeRawSql(query, params);
    res.json({ resources: resourcesRes.rows || [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch resources: ' + err.message });
  }
});

// 2. Upload New Resource (Trainer or Admin)
router.post(
  '/upload',
  authenticateUser,
  requireRole('TRAINER', 'ADMIN'),
  requireApprovedStatus,
  upload.single('file'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded.' });
        return;
      }

      const { title, description, courseId, moduleId, visibility = 'COURSE_ONLY' } = req.body;

      if (!title) {
        res.status(400).json({ error: 'Resource title is required.' });
        return;
      }

      // Determine file type category
      const mime = req.file.mimetype;
      let fileType = 'document';
      if (mime.startsWith('video/')) fileType = 'video';
      else if (mime === 'application/pdf') fileType = 'pdf';
      else if (mime.includes('presentation') || mime.includes('powerpoint')) fileType = 'presentation';
      else if (mime.startsWith('image/')) fileType = 'image';

      // Save file through storage service
      const stored = await saveUploadedFile(req.file.buffer, req.file.originalname, mime);

      const resourceId = 'res_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

      await executeRawSql(
        `INSERT INTO resources (
          id, title, description, trainer_id, course_id, module_id,
          file_type, file_size, file_name, storage_path, version, is_active, visibility, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 1, TRUE, $11, NOW())`,
        [
          resourceId,
          title.trim(),
          description || null,
          req.user!.id,
          courseId || null,
          moduleId || null,
          fileType,
          stored.fileSize,
          stored.originalName,
          stored.storagePath,
          visibility,
        ]
      );

      // Record initial version
      const versionId = 'rv_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      await executeRawSql(
        `INSERT INTO resource_versions (id, resource_id, version_number, file_name, storage_path, file_size, uploaded_by, created_at)
         VALUES ($1, $2, 1, $3, $4, $5, $6, NOW())`,
        [versionId, resourceId, stored.originalName, stored.storagePath, stored.fileSize, req.user!.id]
      );

      await recordAuditLog({
        actorId: req.user!.id,
        actorEmail: req.user!.email,
        actorRole: req.user!.role,
        action: 'RESOURCE_UPLOADED',
        targetType: 'RESOURCE',
        targetId: resourceId,
        metadata: { title, fileType, fileName: stored.originalName },
      });

      res.status(201).json({
        message: 'Resource uploaded successfully.',
        resource: {
          id: resourceId,
          title,
          fileName: stored.originalName,
          fileType,
          version: 1,
          url: stored.url,
        },
      });
    } catch (err: any) {
      console.error('[Resource Upload Error]:', err);
      res.status(500).json({ error: 'Resource upload failed: ' + err.message });
    }
  }
);

// 3. Replace Resource / Create New Version (Versioning without destroying history)
router.post(
  '/:id/version',
  authenticateUser,
  requireRole('TRAINER', 'ADMIN'),
  requireApprovedStatus,
  upload.single('file'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const resourceId = req.params.id;

      if (!req.file) {
        res.status(400).json({ error: 'No replacement file uploaded.' });
        return;
      }

      const resExisting = await executeRawSql(`SELECT * FROM resources WHERE id = $1`, [resourceId]);
      if (!resExisting || !resExisting.rows || resExisting.rows.length === 0) {
        res.status(404).json({ error: 'Resource not found.' });
        return;
      }

      const existing = resExisting.rows[0];

      // Permission check
      if (req.user!.role !== 'ADMIN' && existing.trainer_id !== req.user!.id) {
        res.status(403).json({ error: 'Unauthorized: You do not own this resource.' });
        return;
      }

      const nextVersion = (existing.version || 1) + 1;
      const mime = req.file.mimetype;
      const stored = await saveUploadedFile(req.file.buffer, req.file.originalname, mime);

      // Update primary resource record to latest active version
      await executeRawSql(
        `UPDATE resources SET
          version = $1,
          file_name = $2,
          storage_path = $3,
          file_size = $4
         WHERE id = $5`,
        [nextVersion, stored.originalName, stored.storagePath, stored.fileSize, resourceId]
      );

      // Insert new version into version history table
      const versionId = 'rv_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      await executeRawSql(
        `INSERT INTO resource_versions (id, resource_id, version_number, file_name, storage_path, file_size, uploaded_by, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
        [versionId, resourceId, nextVersion, stored.originalName, stored.storagePath, stored.fileSize, req.user!.id]
      );

      await recordAuditLog({
        actorId: req.user!.id,
        actorEmail: req.user!.email,
        actorRole: req.user!.role,
        action: 'RESOURCE_VERSIONED',
        targetType: 'RESOURCE',
        targetId: resourceId,
        metadata: { newVersion: nextVersion, fileName: stored.originalName },
      });

      res.json({
        message: `Resource updated to version ${nextVersion}. Historical versions preserved.`,
        version: nextVersion,
        fileName: stored.originalName,
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to update resource version: ' + err.message });
    }
  }
);

// 4. View Version History for a Resource
router.get('/:id/versions', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const resourceId = req.params.id;

    const versionsRes = await executeRawSql(
      `SELECT rv.id, rv.version_number, rv.file_name, rv.file_size, rv.created_at,
              u.full_name as uploader_name
       FROM resource_versions rv
       JOIN users u ON rv.uploaded_by = u.id
       WHERE rv.resource_id = $1
       ORDER BY rv.version_number DESC`,
      [resourceId]
    );

    res.json({ versions: versionsRes.rows || [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch versions: ' + err.message });
  }
});

// 5. Serve File Safely with Path Validation
router.get('/file/:filename', (req: Request, res: Response): void => {
  const filename = req.params.filename;
  const filePath = getAbsoluteFilePath(filename);

  if (!filePath) {
    res.status(404).json({ error: 'File not found or access denied.' });
    return;
  }

  res.sendFile(filePath);
});

export default router;

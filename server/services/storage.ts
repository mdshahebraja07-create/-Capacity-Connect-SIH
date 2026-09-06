import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

const isServerless = !!(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LAMBDA_TASK_ROOT);
const UPLOAD_DIR = isServerless
  ? path.join('/tmp', 'storage', 'uploads')
  : path.join(process.cwd(), 'storage', 'uploads');

// Ensure upload directory exists
try {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
} catch (err) {
  console.warn('Storage directory initialization note:', err);
}

export interface StoredFile {
  originalName: string;
  storagePath: string;
  fileSize: number;
  mimeType: string;
  url: string;
}

export async function saveUploadedFile(
  fileBuffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<StoredFile> {
  const ext = path.extname(originalName) || '.bin';
  const randomSuffix = crypto.randomBytes(8).toString('hex');
  const safeBase = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30);
  const fileName = `${Date.now()}_${safeBase}_${randomSuffix}${ext}`;
  const filePath = path.join(UPLOAD_DIR, fileName);

  await fs.promises.writeFile(filePath, fileBuffer);

  return {
    originalName,
    storagePath: `/uploads/${fileName}`,
    fileSize: fileBuffer.length,
    mimeType,
    url: `/api/resources/file/${fileName}`,
  };
}

export function getAbsoluteFilePath(storagePath: string): string | null {
  const cleanPath = storagePath.replace(/^\/uploads\//, '').replace(/^\/api\/resources\/file\//, '');
  const resolved = path.join(UPLOAD_DIR, cleanPath);

  // Path traversal prevention
  if (!resolved.startsWith(UPLOAD_DIR)) {
    return null;
  }

  if (fs.existsSync(resolved)) {
    return resolved;
  }

  return null;
}

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { executeRawSql } from '../db/index.ts';

const JWT_SECRET = process.env.SESSION_SECRET || 'capacity_connect_secure_jwt_secret_2026';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'ADMIN' | 'TRAINER' | 'TRAINEE';
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  fullName: string;
  organization: string;
  isEmailVerified: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function generateToken(user: { id: string; email: string; role: string }): string {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export async function authenticateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req?.headers ? (req.headers.authorization || (req.headers as any)['Authorization']) : undefined;
    let token: string | undefined;

    if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    }

    if (!token) {
      res.status(401).json({ error: 'Unauthorized: Missing or invalid authentication token.' });
      return;
    }

    let decoded: any;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err: any) {
      res.status(401).json({ error: 'Unauthorized: Session expired or invalid token.' });
      return;
    }

    const userId = decoded.sub || decoded.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized: Invalid token payload.' });
      return;
    }

    // Always fetch fresh profile, role, and status directly from database
    const userRes = await executeRawSql(
      `SELECT id, email, role, status, full_name, organization, is_email_verified
       FROM users WHERE id = $1 LIMIT 1`,
      [userId]
    );

    if (!userRes || !userRes.rows || userRes.rows.length === 0) {
      res.status(401).json({ error: 'Unauthorized: User account does not exist.' });
      return;
    }

    const dbUser = userRes.rows[0];

    // Check account active status
    if (dbUser.status === 'SUSPENDED') {
      res.status(403).json({
        error: 'Forbidden: Your account has been suspended by an administrator.',
        status: 'SUSPENDED',
      });
      return;
    }

    req.user = {
      id: dbUser.id,
      email: dbUser.email,
      role: dbUser.role as any,
      status: dbUser.status as any,
      fullName: dbUser.full_name,
      organization: dbUser.organization || 'Capacity Connect Hub',
      isEmailVerified: !!dbUser.is_email_verified,
    };

    next();
  } catch (error) {
    console.error('[Auth Middleware Error]:', error);
    res.status(500).json({ error: 'Internal server error during authentication.' });
  }
}

export function requireRole(...allowedRoles: Array<'ADMIN' | 'TRAINER' | 'TRAINEE'>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized: Authentication required.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: `Forbidden: Access restricted to [${allowedRoles.join(', ')}]. Current role: ${req.user.role}`,
      });
      return;
    }

    next();
  };
}

export function requireApprovedStatus(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized: Authentication required.' });
    return;
  }

  // Admins are always approved by definition
  if (req.user.role === 'ADMIN') {
    next();
    return;
  }

  if (req.user.status !== 'APPROVED') {
    let message = 'Access denied: Account approval is required.';
    if (req.user.status === 'PENDING') {
      message = 'Your trainer application is pending review by an Administrator. You will be notified once approved.';
    } else if (req.user.status === 'REJECTED') {
      message = 'Your application was rejected. Please contact support for more details.';
    } else if (req.user.status === 'SUSPENDED') {
      message = 'Your account has been suspended.';
    }

    res.status(403).json({
      error: message,
      status: req.user.status,
    });
    return;
  }

  next();
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req?.headers ? (req.headers.authorization || (req.headers as any)['Authorization']) : undefined;
  if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }

  try {
    const token = authHeader.substring(7).trim();
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const userId = decoded.sub || decoded.id;

    if (userId) {
      const userRes = await executeRawSql(
        `SELECT id, email, role, status, full_name, organization, is_email_verified
         FROM users WHERE id = $1 LIMIT 1`,
        [userId]
      );
      if (userRes && userRes.rows && userRes.rows.length > 0) {
        const dbUser = userRes.rows[0];
        req.user = {
          id: dbUser.id,
          email: dbUser.email,
          role: dbUser.role as any,
          status: dbUser.status as any,
          fullName: dbUser.full_name,
          organization: dbUser.organization,
          isEmailVerified: !!dbUser.is_email_verified,
        };
      }
    }
  } catch (err) {
    // Token invalid or expired, continue as unauthenticated
  }

  next();
}

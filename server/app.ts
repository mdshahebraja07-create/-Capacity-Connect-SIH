import express, { Express, Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';

import { initDatabase } from './db/index.ts';
import { bootstrapAdmin } from './scripts/create-admin.ts';
import { seedDevelopmentData } from './scripts/seed.ts';

import authRouter from './routes/auth.ts';
import usersRouter from './routes/users.ts';
import coursesRouter from './routes/courses.ts';
import resourcesRouter from './routes/resources.ts';
import assessmentsRouter from './routes/assessments.ts';
import competenciesRouter from './routes/competencies.ts';
import certificatesRouter from './routes/certificates.ts';
import analyticsRouter from './routes/analytics.ts';
import announcementsRouter from './routes/announcements.ts';
import notificationsRouter from './routes/notifications.ts';
import feedbackRouter from './routes/feedback.ts';
import auditRouter from './routes/audit.ts';
import settingsRouter from './routes/settings.ts';
import chatRouter from './routes/chat.ts';

dotenv.config();

let dbInitialized = false;
let dbInitPromise: Promise<void> | null = null;

export async function ensureDatabaseReady(): Promise<void> {
  if (dbInitialized) return;
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      try {
        await initDatabase();
        await bootstrapAdmin();
        await seedDevelopmentData();
        dbInitialized = true;
        console.log('Capacity Connect Database bootstrap completed successfully.');
      } catch (err) {
        console.error('Database bootstrap warning/error:', err);
      }
    })();
  }
  await dbInitPromise;
}

export function createApp(): Express {
  const app = express();

  // Handle Netlify serverless function path rewrites
  app.use((req: Request, _res: Response, next: NextFunction) => {
    if (req.url.startsWith('/.netlify/functions/api')) {
      req.url = req.url.replace('/.netlify/functions/api', '/api') || '/api';
    }
    next();
  });

  // Basic middlewares
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  // Middleware ensuring database is primed before answering API calls
  app.use(async (_req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!dbInitialized) {
        await ensureDatabaseReady();
      }
      next();
    } catch (err) {
      console.error('Error during auto-initialization middleware:', err);
      next();
    }
  });

  // Health check endpoint
  app.get(['/api/health', '/health'], (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      platform: 'Capacity Connect',
      tagline: 'BUILD SKILLS. CONNECT EXPERTISE. GROW CAPACITY.',
      runtime: process.env.NETLIFY ? 'netlify_serverless' : 'node_container',
      timestamp: new Date().toISOString(),
    });
  });

  // Mount API Routers
  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/courses', coursesRouter);
  app.use('/api/resources', resourcesRouter);
  app.use('/api/assessments', assessmentsRouter);
  app.use('/api/competencies', competenciesRouter);
  app.use('/api/certificates', certificatesRouter);
  app.use('/api/analytics', analyticsRouter);
  app.use('/api/announcements', announcementsRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/feedback', feedbackRouter);
  app.use('/api/audit-logs', auditRouter);
  app.use('/api/settings', settingsRouter);
  app.use('/api/chat', chatRouter);

  return app;
}

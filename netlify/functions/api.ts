import serverless from 'serverless-http';
import { createApp, ensureDatabaseReady } from '../../server/app.ts';

let cachedHandler: any = null;

export const handler = async (event: any, context: any) => {
  // Prevent context from waiting for empty event loop (important for DB pools in Lambda)
  context.callbackWaitsForEmptyEventLoop = false;

  if (!cachedHandler) {
    try {
      await ensureDatabaseReady();
    } catch (err) {
      console.warn('Initial serverless database check warning:', err);
    }
    const app = createApp();
    cachedHandler = serverless(app, {
      binary: ['image/*', 'video/*', 'application/pdf', 'application/octet-stream'],
    });
  }

  return cachedHandler(event, context);
};

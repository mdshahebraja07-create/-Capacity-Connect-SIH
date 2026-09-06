// Import polyfills first before any other module executes
import '../../server/polyfills.ts';
import serverless from 'serverless-http';
import { createApp, ensureDatabaseReady } from '../../server/app.ts';

let cachedHandler: any = null;

export const handler = async (event: any, context: any) => {
  // Prevent context from waiting for empty event loop (vital for DB pools in AWS Lambda / Netlify)
  context.callbackWaitsForEmptyEventLoop = false;

  try {
    if (!cachedHandler) {
      try {
        await ensureDatabaseReady();
      } catch (dbErr) {
        console.warn('[Netlify Function] Database auto-initialization non-blocking warning:', dbErr);
      }

      const app = createApp();
      cachedHandler = serverless(app, {
        binary: ['image/*', 'video/*', 'application/pdf', 'application/octet-stream'],
      });
    }

    const response = await cachedHandler(event, context);
    return response;
  } catch (criticalErr: any) {
    console.error('[Netlify Function] Critical unhandled error intercepted:', criticalErr);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Internal Server Error during serverless execution',
        message: criticalErr?.message || String(criticalErr),
      }),
    };
  }
};

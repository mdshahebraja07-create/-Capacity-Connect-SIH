import { Router, Request, Response } from 'express';
import { GoogleGenAI, GenerateVideosOperation } from '@google/genai';

const router = Router();

function getGenAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is required for Veo video generation.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. Start Video Generation (POST /generate-video)
// Frontend sends { imageBase64, prompt, aspectRatio }
export async function handleGenerateVideo(req: Request, res: Response): Promise<void> {
  try {
    const { imageBase64, prompt, aspectRatio = '16:9' } = req.body;

    if (!imageBase64) {
      res.status(400).json({ error: 'Image data is required (imageBase64).' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(400).json({
        error: 'GEMINI_API_KEY is not configured. Please add your Gemini API key to enable Veo video generation.',
      });
      return;
    }

    // Clean base64 string
    let cleanBase64 = imageBase64;
    let mimeType = 'image/png';
    if (imageBase64.includes(';base64,')) {
      const parts = imageBase64.split(';base64,');
      const match = parts[0].match(/data:(image\/[a-zA-Z0-9.+_-]+)/);
      if (match) mimeType = match[1];
      cleanBase64 = parts[1];
    }

    const ai = getGenAI();

    const videoPrompt =
      prompt && prompt.trim().length > 0
        ? prompt.trim()
        : 'Animate this milestone achievement emblem with smooth, subtle golden particle trails, dynamic lighting highlights, and celebratory cinematic depth.';

    const validAspectRatio = aspectRatio === '9:16' ? '9:16' : '16:9';

    console.log(`Starting Veo generation with model veo-3.1-fast-generate-preview, aspect ratio ${validAspectRatio}...`);

    const operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: videoPrompt,
      image: {
        imageBytes: cleanBase64,
        mimeType,
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: validAspectRatio,
      },
    });

    console.log('Veo generation started, operation name:', operation.name);
    res.json({
      operationName: operation.name,
      status: 'PROCESSING',
      aspectRatio: validAspectRatio,
    });
  } catch (err: any) {
    console.error('Error initiating Veo video generation:', err);
    res.status(500).json({ error: err.message || 'Failed to start video generation.' });
  }
}

// 2. Poll Video Status (POST /video-status)
// Frontend sends { operationName }
export async function handleVideoStatus(req: Request, res: Response): Promise<void> {
  try {
    const { operationName } = req.body;

    if (!operationName) {
      res.status(400).json({ error: 'operationName is required.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(400).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    const ai = getGenAI();
    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await ai.operations.getVideosOperation({ operation: op });

    res.json({
      done: !!updated.done,
      error: updated.error || null,
      operationName: updated.name || operationName,
    });
  } catch (err: any) {
    console.error('Error polling Veo video status:', err);
    res.status(500).json({ error: err.message || 'Failed to check video status.' });
  }
}

// 3. Download Video (POST /video-download)
// Frontend sends { operationName }
export async function handleVideoDownload(req: Request, res: Response): Promise<void> {
  try {
    const { operationName } = req.body;

    if (!operationName) {
      res.status(400).json({ error: 'operationName is required.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(400).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    const ai = getGenAI();
    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await ai.operations.getVideosOperation({ operation: op });

    if (!updated.done) {
      res.status(400).json({ error: 'Video generation is not yet complete.' });
      return;
    }

    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) {
      res.status(404).json({ error: 'Generated video URI was not found in operation response.' });
      return;
    }

    console.log('Fetching generated Veo video stream from Google storage...');
    const videoRes = await fetch(uri, {
      headers: {
        'x-goog-api-key': process.env.GEMINI_API_KEY,
      },
    });

    if (!videoRes.ok) {
      res.status(videoRes.status).json({ error: `Failed to download video: ${videoRes.statusText}` });
      return;
    }

    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', 'inline; filename="capacity_badge_animation.mp4"');

    // Stream video back to client
    const arrayBuffer = await videoRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    res.send(buffer);
  } catch (err: any) {
    console.error('Error downloading Veo video:', err);
    res.status(500).json({ error: err.message || 'Failed to download video stream.' });
  }
}

// Express route bindings
router.post('/generate-video', handleGenerateVideo);
router.post('/video-status', handleVideoStatus);
router.post('/video-download', handleVideoDownload);

export default router;

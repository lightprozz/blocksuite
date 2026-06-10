import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  const key = process.env.GEMINI_API_KEY;
  res.json({
    status: 'ok',
    hasApiKey: !!key && key !== 'MY_GEMINI_API_KEY',
  });
});

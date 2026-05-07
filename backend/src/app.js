import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import storyRoutes from './routes/storyRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export const createApp = () => {
  const app = express();

  const corsSource = process.env.CORS_ORIGIN || process.env.FRONTEND_URL || 'http://localhost:5173';
  const allowedOrigins = corsSource
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) =>
    res.json({ status: 'ok', uptime: process.uptime() })
  );

  app.use('/api/auth', authRoutes);
  app.use('/api/stories', storyRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

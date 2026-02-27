import cors from 'cors';
import express from 'express';
import { errorHandler } from './middlewares/errorHandler';
import wordRoutes from './routes/wordRoutes';

export const createApp = () => {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/', (_req, res) => {
    res.status(200).json({ message: 'Wordle API is running' });
  });

  app.use('/api', wordRoutes);
  app.use(errorHandler);

  return app;
};

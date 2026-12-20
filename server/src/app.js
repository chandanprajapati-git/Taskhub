import cors from 'cors';
import express from 'express';
import { getDatabaseStatus } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

const app = express();
function normalizeOrigin(value) {
  try {
    return new URL(value).origin;
  } catch {
    return '';
  }
}

const configuredOrigins = (process.env.CLIENT_URL || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173'))
  .split(',')
  .map((origin) => normalizeOrigin(origin.trim()))
  .filter(Boolean);
const developmentOrigins = process.env.NODE_ENV === 'production'
  ? []
  : configuredOrigins.flatMap((origin) => {
    const url = new URL(origin);
    if (url.hostname === 'localhost') url.hostname = '127.0.0.1';
    else if (url.hostname === '127.0.0.1') url.hostname = 'localhost';
    else return [];
    return [url.origin];
  });
const allowedOrigins = [...new Set([...configuredOrigins, ...developmentOrigins])];

app.use(cors({
  origin(origin, callback) {
    // Non-browser clients do not send Origin; allow them. Browser origins must match exactly.
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) return callback(null, true);
    const error = new Error('Origin is not allowed by the CORS policy.');
    error.status = 403;
    return callback(error);
  },
}));
app.use(express.json());

app.get('/api/health', (_request, response) => {
  const database = getDatabaseStatus();
  response.status(database === 'connected' ? 200 : 503).json({
    status: database === 'connected' ? 'ok' : 'unavailable',
    service: 'Cognifyz TaskHub API',
    database,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;

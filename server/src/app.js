import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import documentRoutes from './routes/documents.js';
import chatRoutes from './routes/chat.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json({ limit: '1mb' }));

// Make sure the database is connected (works for both local and serverless runs)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'doc-assistant-api' }));
app.use('/api/documents', documentRoutes);
app.use('/api/chat', chatRoutes);

// Central error handler
app.use((err, req, res, next) => {
  console.error('API error:', err);
  let status = err.status || 500;
  let message = err.message || 'Server error';
  if (err.code === 'LIMIT_FILE_SIZE') {
    status = 413;
    message = 'File is too large. The limit is 4 MB.';
  }
  res.status(status).json({ error: message });
});

export default app;

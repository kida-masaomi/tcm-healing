import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import chatRouter from './routes/chat.js';
import ttsRouter from './routes/tts.js';
import { errorHandler } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Middleware
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json());

// API routes
app.use('/api', chatRouter);
app.use('/api', ttsRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', deepseekConfigured: !!config.deepseekApiKey });
});

// Production: serve Vue static build
if (config.nodeEnv === 'production') {
  const distPath = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(distPath));
  app.get(/^\/(?!api).*/, (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Error handler
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`[TCM Server] Running on http://localhost:${config.port}`);
  console.log(`[TCM Server] DeepSeek API: ${config.deepseekApiKey ? 'configured' : 'NOT configured'}`);
});

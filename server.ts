import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import v1Router from './src/server/routes/v1/index.ts';
import { errorHandler, notFoundHandler } from './src/server/middleware/errorHandler.ts';
import {
  apiRateLimiter,
  createCorsMiddleware,
  securityHeadersMiddleware,
} from './src/server/middleware/security.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware);
  app.use(createCorsMiddleware());
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/v1', apiRateLimiter, v1Router);
  app.use('/api/*', notFoundHandler);
  app.use(errorHandler);

  return app;
}

async function startServer() {
  const app = createApp();
  const port = Number(process.env['PORT'] ?? 3000);
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`PlacePrep AI server listening on http://0.0.0.0:${port}`);
  });
}

// Only start listening when executed directly (allows Supertest/unit imports without binding a port)
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startServer().catch((err) => {
    console.error('Failed to start PlacePrep AI server:', err);
    process.exit(1);
  });
}

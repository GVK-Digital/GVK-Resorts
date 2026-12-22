import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './server/db.mjs';
import { handleApiRequest } from './server/apiRouter.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env
function loadEnv() {
  const envFiles = [path.join(__dirname, 'config.env'), path.join(__dirname, '.env')];
  for (const envPath of envFiles) {
    if (fs.existsSync(envPath)) {
      const lines = fs.readFileSync(envPath, 'utf8').split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx !== -1) {
          const key = trimmed.slice(0, eqIdx).trim();
          const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
    }
  }
}
loadEnv();

const isProduction = process.argv.includes('--production') || process.env.NODE_ENV === 'production';
const PORT = isProduction ? parseInt(process.env.PORT || '8443', 10) : parseInt(process.env.API_PORT || '3001', 10);
const HOST = '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.mjs': 'application/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
};

async function startServer() {
  console.log(`[GVK Resorts] Connecting to MongoDB Atlas cluster...`);
  try {
    const db = await connectDB();
    console.log(`[GVK Resorts] MongoDB initialized. Database: ${db.databaseName}`);
  } catch (err) {
    console.error(`[GVK Resorts] Warning: MongoDB failed to connect at startup:`, err.message);
  }

  const server = http.createServer(async (req, res) => {
    // 1. API routes
    if (req.url.startsWith('/api')) {
      return handleApiRequest(req, res);
    }

    // 2. Production static file server
    if (isProduction) {
      const distPath = path.join(__dirname, 'dist');
      let reqPath = req.url.split('?')[0];
      if (reqPath === '/') reqPath = '/index.html';

      let filePath = path.join(distPath, reqPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        const mime = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': mime });
        fs.createReadStream(filePath).pipe(res);
        return;
      }

      // SPA fallback
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        fs.createReadStream(indexPath).pipe(res);
        return;
      }
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  });

  server.listen(PORT, HOST, () => {
    console.log(`[GVK Resorts] Server running at http://localhost:${PORT}/`);
    console.log(`[GVK Resorts] Mode: ${isProduction ? 'Production' : 'Development API Backend'}`);
    console.log(`[GVK Resorts] Connected database: GVKResorts`);
    console.log(`[GVK Resorts] API Endpoints ready at: http://localhost:${PORT}/api/health`);
  });
}

startServer();

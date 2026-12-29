// Fast zero-dependency Node.js server for Render & local hosting
// Supports: static files + MP3 Range streaming + /admin + /api/portraits + unique /:id routes
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Lives in local/ so Vercel's zero-config Node server detection (index/app/server.js at the
// project root or src/) does NOT pick it up as the entrypoint. On Vercel the site is served
// as static files + the api/portraits.js function instead. This server is for local use and Render.
const __dirname = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, 'data', 'portraits');
fs.mkdirSync(DATA_DIR, { recursive: true });

const ADMIN_USER = process.env.ADMIN_USER || 'dixitdevesh';
const ADMIN_PASS = process.env.ADMIN_PASS || 'dixitdevesh';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function serveFile(req, res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const stat = fs.statSync(filePath);
  const contentType = MIME[ext] || 'application/octet-stream';

  const range = req.headers.range;
  if (range) {
    const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
    const start = parseInt(startStr, 10);
    const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': contentType
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': stat.size,
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes'
    });
    fs.createReadStream(filePath).pipe(res);
  }
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // API: Save or fetch unique portrait
  if (pathname === '/api/portraits') {
    if (req.method === 'GET') {
      const id = (parsedUrl.searchParams.get('id') || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!id) return sendJson(res, 400, { error: 'Missing id' });
      const target = path.join(DATA_DIR, `${id}.json`);
      if (!fs.existsSync(target)) return sendJson(res, 404, { error: 'Not found' });
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      fs.createReadStream(target).pipe(res);
      return;
    }

    if (req.method === 'POST') {
      const u = req.headers['x-admin-user'];
      const p = req.headers['x-admin-pass'];
      if (u !== ADMIN_USER || p !== ADMIN_PASS) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const chunks = [];
      let total = 0;
      req.on('data', (chunk) => {
        total += chunk.length;
        if (total > 8 * 1024 * 1024) {
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        try {
          const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          const id = 'ny-' + crypto.randomBytes(4).toString('hex');
          fs.writeFileSync(path.join(DATA_DIR, `${id}.json`), JSON.stringify(payload));
          sendJson(res, 201, { id, url: `/${id}` });
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON' });
        }
      });
      return;
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  // Hidden /admin route
  if (pathname === '/admin') {
    return serveFile(req, res, path.join(__dirname, 'admin.html'));
  }

  // Static files (never expose server code, saved portrait JSON or repo internals)
  const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const blocked = ['local', 'data', '.git', 'node_modules'].some((dir) => relPath === dir || relPath.startsWith(dir + '/'));
  const filePath = path.join(__dirname, relPath);
  if (!blocked && filePath.startsWith(__dirname) && fs.existsSync(filePath) && !fs.statSync(filePath).isDirectory()) {
    return serveFile(req, res, filePath);
  }

  // Unique portrait route /:id -> serve index.html
  if (/^\/[a-zA-Z0-9_-]{3,32}$/.test(pathname)) {
    return serveFile(req, res, path.join(__dirname, 'index.html'));
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

const timingSafeEqualStr = (a, b) => {
  const aHash = crypto.createHash('sha256').update(String(a)).digest();
  const bHash = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(aHash, bHash);
};

const createAdminToken = (username, secret) => {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ sub: username, exp: expiresAt })).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt };
};

const verifyAdminToken = (token, secret) => {
  if (!token || !secret || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (!timingSafeEqualStr(signature, expectedSig)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp <= Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
};

const readRequestBody = (req) =>
  new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
};

const DEV_RSVP_PATH = path.resolve(__dirname, '.dev-rsvps.local');

const readDevRsvps = () => {
  try {
    if (fs.existsSync(DEV_RSVP_PATH)) {
      return JSON.parse(fs.readFileSync(DEV_RSVP_PATH, 'utf-8'));
    }
  } catch {
    // Ignore corrupt dev RSVP cache
  }
  return [];
};

const writeDevRsvps = (list) => {
  fs.writeFileSync(DEV_RSVP_PATH, JSON.stringify(list, null, 2), 'utf-8');
};

// Custom Vite plugin to handle local config updates and admin authentication in dev mode
const weddingConfigPlugin = (env) => {
  const adminUsername = env.ADMIN_USERNAME || 'admin';
  const adminPassword = env.ADMIN_PASSWORD || '';
  const tokenSecret =
    env.ADMIN_TOKEN_SECRET ||
    (adminPassword ? crypto.createHash('sha256').update(`wedding-admin:${adminPassword}`).digest('hex') : '');

  const authenticateRequest = (req, res) => {
    if (!adminPassword) {
      sendJson(res, 503, {
        success: false,
        error: 'Admin authentication is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD in .env.local.'
      });
      return null;
    }
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const decoded = verifyAdminToken(token, tokenSecret);
    if (!decoded) {
      sendJson(res, 401, { success: false, error: 'Unauthorized: Please log in again.' });
      return null;
    }
    return decoded;
  };

  return {
    name: 'save-wedding-config',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const parsedUrl = new URL(req.url || '/', 'http://localhost');
        const pathname = parsedUrl.pathname;

        if (pathname === '/api/admin/login' && req.method === 'POST') {
          try {
            if (!adminPassword) {
              return sendJson(res, 503, {
                success: false,
                error: 'Admin authentication is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD in .env.local.'
              });
            }
            const body = await readRequestBody(req);
            const { username, password } = JSON.parse(body || '{}');
            if (
              typeof username !== 'string' ||
              typeof password !== 'string' ||
              !timingSafeEqualStr(username, adminUsername) ||
              !timingSafeEqualStr(password, adminPassword)
            ) {
              return sendJson(res, 401, { success: false, error: 'Access Denied: Invalid admin credentials' });
            }
            const { token, expiresAt } = createAdminToken(adminUsername, tokenSecret);
            return sendJson(res, 200, { success: true, token, expiresAt });
          } catch (error) {
            return sendJson(res, 400, { success: false, error: error.message });
          }
        } else if (pathname === '/api/admin/verify' && req.method === 'GET') {
          const decoded = authenticateRequest(req, res);
          if (!decoded) return;
          return sendJson(res, 200, { success: true, authenticated: true, username: decoded.sub });
        } else if (pathname === '/api/rsvp' && req.method === 'POST') {
          try {
            const body = await readRequestBody(req);
            const { name, email, phone, attendance, guests, message, slug } = JSON.parse(body || '{}');
            if (!name || typeof name !== 'string' || !name.trim()) {
              return sendJson(res, 400, { success: false, error: 'Guest name is required' });
            }
            const cleanAttendance = attendance === 'no' ? 'no' : 'yes';
            const entry = {
              _id: `rsvp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              slug: String(slug || 'default').toLowerCase(),
              name: name.trim().slice(0, 100),
              email: typeof email === 'string' ? email.trim().slice(0, 150) : '',
              phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : '',
              attendance: cleanAttendance,
              guests: cleanAttendance === 'no' ? 0 : Math.min(20, Math.max(1, Number(guests) || 1)),
              message: typeof message === 'string' ? message.trim().slice(0, 500) : '',
              createdAt: new Date().toISOString()
            };
            const list = readDevRsvps();
            list.unshift(entry);
            writeDevRsvps(list);
            return sendJson(res, 201, { success: true, rsvp: entry });
          } catch (error) {
            return sendJson(res, 500, { success: false, error: error.message });
          }
        } else if (pathname === '/api/wishes' && req.method === 'GET') {
          const slug = String(parsedUrl.searchParams.get('slug') || 'default').toLowerCase();
          const wishes = readDevRsvps()
            .filter((item) => (item.slug || 'default') === slug && item.message)
            .slice(0, 40)
            .map(({ _id, name, attendance, message, createdAt }) => ({ _id, name, attendance, message, createdAt }));
          return sendJson(res, 200, { success: true, wishes });
        } else if (pathname === '/api/rsvps' && req.method === 'GET') {
          const decoded = authenticateRequest(req, res);
          if (!decoded) return;
          const slug = String(parsedUrl.searchParams.get('slug') || 'default').toLowerCase();
          const rsvps = readDevRsvps().filter((item) => (item.slug || 'default') === slug);
          return sendJson(res, 200, { success: true, rsvps });
        } else if (pathname.startsWith('/api/rsvps/') && req.method === 'DELETE') {
          const decoded = authenticateRequest(req, res);
          if (!decoded) return;
          const id = pathname.slice('/api/rsvps/'.length);
          const filtered = readDevRsvps().filter((item) => item._id !== id);
          writeDevRsvps(filtered);
          return sendJson(res, 200, { success: true });
        } else if (pathname === '/api/save-config' && req.method === 'POST') {
          const decoded = authenticateRequest(req, res);
          if (!decoded) return;
          try {
            const body = await readRequestBody(req);
            const configData = JSON.parse(body);
            const configPath = path.resolve(__dirname, 'src/weddingConfig.json');

            fs.writeFileSync(configPath, JSON.stringify(configData, null, 2), 'utf-8');

            return sendJson(res, 200, { success: true, message: 'Configuration saved successfully!' });
          } catch (error) {
            return sendJson(res, 500, { success: false, error: error.message });
          }
        } else if (pathname === '/api/upload-file' && req.method === 'POST') {
          const decoded = authenticateRequest(req, res);
          if (!decoded) return;
          try {
            const body = await readRequestBody(req);
            const { filename, base64Data } = JSON.parse(body);
            if (!filename || !base64Data) {
              throw new Error('Filename or image data is missing');
            }

            // Remove prefix like "data:image/png;base64," or "data:audio/mp3;base64,"
            const matches = base64Data.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
            if (!matches || matches.length !== 3) {
              throw new Error('Invalid base64 data format');
            }

            const buffer = Buffer.from(matches[2], 'base64');

            // Sanitize filename and guard against path traversal
            const baseName = path.basename(filename).replace(/[^a-zA-Z0-9_.-]/g, '');
            if (!baseName || baseName === '.' || baseName === '..') {
              throw new Error('Invalid filename');
            }

            const publicDir = path.resolve(__dirname, 'public');
            if (!fs.existsSync(publicDir)) {
              fs.mkdirSync(publicDir, { recursive: true });
            }

            const filePath = path.resolve(publicDir, baseName);
            if (!filePath.startsWith(publicDir + path.sep)) {
              throw new Error('Invalid upload path');
            }

            fs.writeFileSync(filePath, buffer);

            return sendJson(res, 200, { success: true, url: `/${baseName}` });
          } catch (error) {
            return sendJson(res, 500, { success: false, error: error.message });
          }
        } else {
          return next();
        }
      });
    }
  };
};

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), weddingConfigPlugin(env)]
  };
});

import express from 'express';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import cors from 'cors';
import crypto from 'crypto';
import fs from 'fs';

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

const timingSafeEqualStr = (a, b) => {
  const aHash = crypto.createHash('sha256').update(String(a)).digest();
  const bHash = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(aHash, bHash);
};

const getAuthConfig = () => {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD;

  const secret =
    process.env.ADMIN_TOKEN_SECRET ||
    (password ? crypto.createHash('sha256').update(`wedding-admin:${password}`).digest('hex') : '');
  return { username, password, secret };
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

const requireAdminAuth = (req, res, next) => {
  const { password, secret } = getAuthConfig();
  if (!password) {
    return res.status(503).json({
      success: false,
      error: 'Admin authentication is not configured on the server (ADMIN_PASSWORD is missing).'
    });
  }
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const decoded = verifyAdminToken(token, secret);
  if (!decoded) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Please log in again.' });
  }
  req.adminUser = decoded.sub;
  return next();
};

const configureCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
};

// Schemas & Models (guarded for warm serverless module reuse)
const configSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'wedding_config', unique: true }
  },
  { strict: false }
);

const Config = mongoose.models.Config || mongoose.model('Config', configSchema);

const rsvpSchema = new mongoose.Schema({
  slug: { type: String, default: 'default', index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, default: '', trim: true, maxlength: 150 },
  phone: { type: String, default: '', trim: true, maxlength: 30 },
  attendance: { type: String, enum: ['yes', 'no'], default: 'yes' },
  guests: { type: Number, min: 0, max: 20, default: 1 },
  message: { type: String, default: '', trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now }
});

const Rsvp = mongoose.models.Rsvp || mongoose.model('Rsvp', rsvpSchema);

const normalizeSlug = (slug) =>
  String(slug || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .toLowerCase() || 'default';

const getConfigKey = (slug) => {
  const clean = String(slug || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .toLowerCase();
  return clean && clean !== 'default' ? `wedding_config_${clean}` : 'wedding_config';
};

const getDefaultConfig = () => {
  const configUrl = new URL('./defaultConfig.json', import.meta.url);
  return JSON.parse(fs.readFileSync(configUrl, 'utf-8'));
};

const mongoCache =
  globalThis.__weddingMongoCache ||
  (globalThis.__weddingMongoCache = { conn: null, promise: null, seeded: false });

async function seedDefaultConfigOnce() {
  if (mongoCache.seeded) return;
  try {
    const count = await Config.countDocuments({ key: 'wedding_config' });
    if (count === 0) {
      const defaultConfig = getDefaultConfig();
      await Config.create({ ...defaultConfig, key: 'wedding_config' });
      console.log('Database successfully seeded with defaultConfig.json!');
    }
    mongoCache.seeded = true;
  } catch (err) {
    console.error('Database seeding error:', err);
  }
}

export async function ensureDbConnected() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is missing.');
  }

  if (mongoCache.conn && mongoose.connection.readyState === 1) {
    return mongoCache.conn;
  }

  if (!mongoCache.promise) {
    mongoCache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000
      })
      .then((m) => {
        console.log('MongoDB Connected successfully!');
        return m;
      })
      .catch((err) => {
        mongoCache.promise = null;
        throw err;
      });
  }

  mongoCache.conn = await mongoCache.promise;
  await seedDefaultConfigOnce();
  return mongoCache.conn;
}

const requireDb = async (req, res, next) => {
  try {
    await ensureDbConnected();
    return next();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    return res.status(503).json({
      success: false,
      error: error.message || 'Database connection unavailable.'
    });
  }
};

const app = express();

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// Health check
app.get('/api/health', async (req, res) => {
  const hasMongoUri = Boolean(process.env.MONGODB_URI);
  const hasAdminPassword = Boolean(process.env.ADMIN_PASSWORD);
  const hasCloudinary = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
  let dbConnected = false;
  if (hasMongoUri) {
    try {
      await ensureDbConnected();
      dbConnected = mongoose.connection.readyState === 1;
    } catch {
      dbConnected = false;
    }
  }
  res.json({
    ok: true,
    hasMongoUri,
    dbConnected,
    hasAdminPassword,
    hasCloudinary
  });
});

// Admin Authentication Endpoints
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const auth = getAuthConfig();

  if (!auth.password) {
    return res.status(503).json({
      success: false,
      error: 'Admin authentication is not configured on the server (ADMIN_PASSWORD is missing).'
    });
  }

  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    !timingSafeEqualStr(username, auth.username) ||
    !timingSafeEqualStr(password, auth.password)
  ) {
    return res.status(401).json({ success: false, error: 'Access Denied: Invalid admin credentials' });
  }

  const { token, expiresAt } = createAdminToken(auth.username, auth.secret);
  return res.json({ success: true, token, expiresAt });
});

app.get('/api/admin/verify', requireAdminAuth, (req, res) => {
  res.json({ success: true, authenticated: true, username: req.adminUser });
});

// Config Endpoints
app.get('/api/config', requireDb, async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    const configKey = getConfigKey(req.query.slug);
    let config = await Config.findOne({ key: configKey });
    if (!config) {
      const defaultConfig = getDefaultConfig();
      config = await Config.create({ ...defaultConfig, key: configKey });
    }
    res.json(config);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/save-config', requireAdminAuth, requireDb, async (req, res) => {
  try {
    const newConfig = { ...req.body };
    const configKey = getConfigKey(req.query.slug || req.body?.slug);

    delete newConfig._id;
    delete newConfig.__v;
    newConfig.key = configKey;

    const updated = await Config.findOneAndUpdate(
      { key: configKey },
      { $set: newConfig },
      { new: true, upsert: true }
    );
    res.json({ success: true, config: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Public RSVP & Wishes Endpoints
app.post('/api/rsvp', requireDb, async (req, res) => {
  try {
    const { name, email, phone, attendance, guests, message, slug } = req.body || {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Guest name is required' });
    }
    const cleanAttendance = attendance === 'no' ? 'no' : 'yes';
    const guestCount = cleanAttendance === 'no' ? 0 : Math.min(20, Math.max(1, Number(guests) || 1));

    const entry = await Rsvp.create({
      slug: normalizeSlug(slug),
      name: name.trim().slice(0, 100),
      email: typeof email === 'string' ? email.trim().slice(0, 150) : '',
      phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : '',
      attendance: cleanAttendance,
      guests: guestCount,
      message: typeof message === 'string' ? message.trim().slice(0, 500) : ''
    });

    res.status(201).json({
      success: true,
      rsvp: {
        _id: entry._id,
        name: entry.name,
        attendance: entry.attendance,
        guests: entry.guests,
        message: entry.message,
        createdAt: entry.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/wishes', requireDb, async (req, res) => {
  try {
    const slug = normalizeSlug(req.query.slug);
    const wishes = await Rsvp.find({ slug, message: { $ne: '' } })
      .sort({ createdAt: -1 })
      .limit(40)
      .select('name attendance message createdAt');
    res.json({ success: true, wishes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Admin RSVP Management Endpoints
app.get('/api/rsvps', requireAdminAuth, requireDb, async (req, res) => {
  try {
    const slug = normalizeSlug(req.query.slug);
    const rsvps = await Rsvp.find({ slug }).sort({ createdAt: -1 });
    res.json({ success: true, rsvps });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/rsvps/:id', requireAdminAuth, requireDb, async (req, res) => {
  try {
    await Rsvp.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Direct Browser-to-Cloudinary Signed Upload Credentials (bypasses Vercel 4.5MB body cap)
app.get('/api/upload-signature', requireAdminAuth, (req, res) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return res.status(503).json({
      success: false,
      error: 'Cloudinary credentials are not configured on the server.'
    });
  }

  configureCloudinary();
  const timestamp = Math.round(Date.now() / 1000);
  const folder = 'wedding_invitation';
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, apiSecret);

  return res.json({
    success: true,
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature
  });
});

// Legacy Base64 Upload Endpoint (kept for small files / standalone Express)
app.post('/api/upload-file', requireAdminAuth, async (req, res) => {
  try {
    const { filename, base64Data } = req.body;
    if (!base64Data) {
      return res.status(400).json({ success: false, error: 'File data (base64) is required' });
    }

    configureCloudinary();
    const safePrefix = String(filename || 'upload').split('.')[0].replace(/[^a-zA-Z0-9_-]/g, '');

    const result = await cloudinary.uploader.upload(base64Data, {
      public_id: `${safePrefix || 'upload'}_${Date.now()}`,
      folder: 'wedding_invitation',
      resource_type: 'auto'
    });

    res.json({ success: true, url: result.secure_url });
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get(['/', '/api', '/api/index'], (req, res) => {
  res.json({ ok: true, service: 'Wedding Invitation API' });
});

export default app;

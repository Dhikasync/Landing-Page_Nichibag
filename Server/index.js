import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import uploadRoute from './routes/uploadRoute.js';
import UserRoute from './routes/LoginRoute.js';
import ProductRoute from './routes/ProductRoute.js';
import HomeRoute from './routes/HomeRoute.js';
import AboutRoute from './routes/AboutRoute.js';
import ServiceRoute from './routes/ServiceRoute.js';
import DashboardRoute from './routes/DashboardRoute.js';
import KelolaRoute from './routes/KelolaRoute.js';
import LogRoute from './routes/LogRoute.js';
import seedAdmin from './utils/seedAdmin.js';

const app = express();
const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isServerless = Boolean(process.env.VERCEL);

// Di serverless folder uploads tidak dipakai (Cloudinary), tapi dibuat tetap
// ada supaya import modul tidak gagal saat development.
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

if (process.env.NODE_ENV === 'development') {
  mongoose.set('debug', true);
}

if (!process.env.MONGO_URI) {
  console.error('❌ MONGO_URI belum diatur. Salin Server/.env.example ke Server/.env.');
  if (!isServerless) process.exit(1);
}

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET wajib diatur di production.');
  if (!isServerless) process.exit(1);
}

// Satu koneksi Mongoose di-cache di global scope supaya warm invocation
// Vercel tidak membuka koneksi baru tiap request.
const globalForMongoose = globalThis;
const connectDB = () => {
  if (!globalForMongoose.__nichibagDbPromise) {
    globalForMongoose.__nichibagDbPromise = mongoose
      .connect(process.env.MONGO_URI)
      .then(async (m) => {
        console.log('✅ Terhubung ke MongoDB');
        await seedAdmin();
        return m.connection;
      })
      .catch((error) => {
        console.error('❌ Gagal koneksi MongoDB:', error.message);
        globalForMongoose.__nichibagDbPromise = null;
        throw error;
      });
  }
  return globalForMongoose.__nichibagDbPromise;
};

const dbPromise = process.env.MONGO_URI ? connectDB() : Promise.reject(
  new Error('MONGO_URI tidak tersedia')
);
dbPromise.catch(() => {}); // hindari unhandled rejection saat import

mongoose.connection.on('error', (error) => {
  console.error('❌ Koneksi database error:', error.message);
});

// Semua request (termasuk health check) baru diproses setelah DB siap dan
// admin ter-seed. Ini menutup race condition saat Playwright/CI login lebih
// awal dari seedAdmin.
app.use(async (req, res, next) => {
  try {
    await dbPromise;
    next();
  } catch {
    res.status(503).json({ message: 'Database belum tersedia.' });
  }
});

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
  : true;

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static('public'));
app.use('/api/upload', uploadRoute);

app.use('/auth', UserRoute);
app.use('/products', ProductRoute);
app.use('/home', HomeRoute);
app.use('/api/about', AboutRoute);
app.use('/api/service', ServiceRoute);
app.use('/api/dashboard', DashboardRoute);
app.use('/api/kelola', KelolaRoute);
app.use('/logs', LogRoute);

app.get('/', (req, res) => {
  res.status(200).send('Backend is running');
});

// Di Vercel, Express juga menyajikan build frontend (dist/) dan mengembalikan
// index.html untuk routing SPA.
if (isServerless) {
  const distDir = path.resolve(__dirname, '../dist');
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    return res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  dbPromise
    .then(() =>
      app.listen(PORT, '0.0.0.0', () =>
        console.log(`🚀 Server berjalan di port ${PORT}`)
      )
    )
    .catch(() => process.exit(1));
}

export default app;

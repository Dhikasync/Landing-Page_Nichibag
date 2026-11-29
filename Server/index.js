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
import { seedContent } from './utils/seedContent.js';
import { repairHomeContent } from './utils/featuredRepair.js';
import Product from './models/Product.js';
import Category from './models/Category.js';
import Carousel from './models/Carousel.js';
import FeaturedProduct from './models/FeaturedProduct.js';
import { validateEnv, getAllowedOrigins } from './config/env.js';
import { ensureUploadDir } from './utils/ensureUploadDir.js';

const app = express();
const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isServerless = Boolean(process.env.VERCEL);

// Di serverless folder uploads tidak dipakai (Cloudinary), tapi dibuat tetap
// ada supaya import modul tidak gagal saat development.
// Vercel: lewati mkdir karena /var/task read-only. Upload production sudah
// memakai Cloudinary; folder lokal hanya dipakai saat development.
ensureUploadDir({ dirname: __dirname, fs });

if (process.env.NODE_ENV === 'development') {
  mongoose.set('debug', true);
}

// Production/Vercel: gagal lebih awal dengan daftar nama variable yang
// belum diisi. Tidak ada nilai secret yang ikut dicetak.
try {
  validateEnv();
} catch (error) {
  console.error(`❌ ${error.message}`);
  process.exit(1);
}

if (!process.env.MONGO_URI) {
  console.error('❌ MONGO_URI belum diatur. Salin Server/.env.example ke Server/.env.');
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
        await seedContent({ Product, Category, Carousel, FeaturedProduct });
        await repairHomeContent({
          FeaturedProduct,
          Product,
          Category,
          Carousel,
        });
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

app.use(cors({ origin: getAllowedOrigins() }));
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

// Health check hanya dipakai oleh Playwright/CI saat server berjalan lokal.
// Di Vercel, "/" harus disajikan dari dist/index.html (SPA).
if (!isServerless) {
  app.get('/', (req, res) => {
    res.status(200).send('Backend is running');
  });
}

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

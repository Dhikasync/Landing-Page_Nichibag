import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import fs from 'fs'; // Import fs untuk cek folder
import { fileURLToPath } from 'url';
import uploadRoute from './routes/uploadRoute.js'; 
import UserRoute from './routes/LoginRoute.js';
import ProductRoute from './routes/ProductRoute.js';
import HomeRoute from './routes/HomeRoute.js';
import AboutRoute from './routes/AboutRoute.js';
import ServiceRoute from './routes/ServiceRoute.js';
import seedAdmin from './utils/seedAdmin.js';
import DashboardRoute from "./routes/DashboardRoute.js";
import KelolaRoute from "./routes/KelolaRoute.js";
import LogRoute from "./routes/LogRoute.js";

const app = express();
const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================
// 1. FIX: Buat folder 'uploads' otomatis jika belum ada
// ============================================================
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)){
    console.log("📂 Folder 'uploads' tidak ditemukan. Membuat folder baru...");
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Logging query Mongoose hanya saat development. Di CI/test dan production
// log ini hanya menambah noise (dan bisa membocorkan detail query).
if (process.env.NODE_ENV === 'development') {
  mongoose.set('debug', true);
}

if (!process.env.MONGO_URI) {
  console.error('❌ MONGO_URI belum diatur. Salin Server/.env.example ke Server/.env.');
  process.exit(1);
}

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET wajib diatur di production.');
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI).catch((error) => {
  console.error('❌ Gagal memulai koneksi MongoDB:', error.message);
});

const db = mongoose.connection;

db.on("error", (error) => {
  console.error("==============================================");
  console.error("❌ KONEKSI DATABASE GAGAL:", error.message);
  console.error("==============================================");
});

db.once("open", async () => {
  console.log("==============================================");
  console.log("✅ Berhasil terhubung ke database MongoDB.");
  console.log("==============================================");
  await seedAdmin();

  // Baru terima request setelah DB siap dan admin ter-seed. Tanpa ini,
  // Playwright bisa menjalankan global setup (login) sebelum user admin
  // dibuat, sehingga CI gagal secara acak.
  app.listen(PORT, '0.0.0.0', () =>
    console.log(`🚀 Server berjalan di port ${PORT}`)
  );
});

// Izinkan origin frontend yang dikonfigurasi; fallback ke semua origin
// hanya untuk kemudahan development.
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
  : true;

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static('public'));
app.use('/api/upload', uploadRoute);

// Route Backend Intergrasi ke Frontend
app.use("/auth", UserRoute);
app.use("/products", ProductRoute);
app.use("/home", HomeRoute);
app.use("/api/about", AboutRoute);
app.use("/api/service", ServiceRoute); 
app.use("/api/dashboard", DashboardRoute);
app.use("/api/kelola", KelolaRoute);
app.use("/logs", LogRoute);

// ============================================================
// 2. FIX: Route Health Check agar 'wait-on' berhasil (Status 200)
// ============================================================
app.get('/', (req, res) => {
  res.status(200).send('Backend is running');
});

// CATATAN: app.listen dipanggil dari handler db.once("open") di atas,
// supaya health check hanya sukses setelah database dan seed siap.
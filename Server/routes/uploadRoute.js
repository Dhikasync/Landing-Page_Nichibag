// Server/routes/uploadRoute.js

import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Production (Vercel): filesystem bersifat sementara, jadi pakai Cloudinary.
// Development: kalau env Cloudinary belum diisi, tetap simpan ke disk lokal
// supaya alur kerja dan tes E2E tidak berubah.
const useCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (useCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const storage = useCloudinary
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => cb(null, uploadDir),
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
      },
    });

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) return cb(null, true);
  cb(new Error('Hanya file gambar yang diperbolehkan!'));
};

// Vercel membatasi body request ±4,5 MB, jadi per-file dibatasi 4 MB.
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: useCloudinary ? 4 * 1024 * 1024 : 5 * 1024 * 1024,
    files: 12,
  },
});

const uploadToCloudinary = (file) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'nichibag', resource_type: 'image' },
      (error, result) => (error ? reject(error) : resolve(result.secure_url))
    );
    stream.end(file.buffer);
  });

router.post('/', requireAuth, upload.array('images'), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Tidak ada file yang diupload.' });
    }

    // URL absolut dari Cloudinary dilewatkan apa adanya oleh resolveImageUrl()
    // di frontend; URL relatif (/uploads/...) masih dipakai saat development.
    const imageUrls = useCloudinary
      ? await Promise.all(req.files.map(uploadToCloudinary))
      : req.files.map((file) => `/uploads/${file.filename}`);

    return res.status(200).json({ message: 'Upload berhasil', imageUrls });
  } catch (error) {
    console.error('Upload Error:', error);
    return res.status(500).json({ message: error.message || 'Gagal mengupload gambar.' });
  }
});

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ message: error.message });
  }
  return next(error);
});

export default router;

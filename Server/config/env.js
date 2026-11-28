/**
 * Daftar environment variable yang wajib diisi saat production/Vercel.
 * Nama saja yang disimpan di sini — nilai secret tidak pernah dicatat.
 */
export const PRODUCTION_REQUIRED_ENV = [
  'MONGO_URI',
  'JWT_SECRET',
  'ADMIN_PASSWORD',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'CORS_ORIGIN',
];

export const isProduction = (env = process.env) =>
  env.NODE_ENV === 'production' || Boolean(env.VERCEL);

export const getMissingRequiredEnv = (env = process.env) =>
  isProduction(env)
    ? PRODUCTION_REQUIRED_ENV.filter((name) => !env[name])
    : [];

export const validateEnv = (env = process.env) => {
  const missing = getMissingRequiredEnv(env);
  if (missing.length === 0) return;

  throw new Error(
    `Konfigurasi production tidak lengkap. Variable wajib kosong: ${missing.join(
      ', '
    )}. Isi di Vercel → Project → Settings → Environment Variables.`
  );
};

/** Development: true (localhost diizinkan). Production: hanya domain di CORS_ORIGIN. */
export const getAllowedOrigins = (env = process.env) => {
  if (!env.CORS_ORIGIN) return isProduction(env) ? [] : true;
  return env.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

/**
 * cloudinary   = lengkap, pakai Cloudinary
 * local        = development tanpa Cloudinary (folder Server/uploads)
 * unavailable  = production tanpa Cloudinary → jangan fallback ke disk
 */
export const getUploadMode = (env = process.env) => {
  const complete = [
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
  ].every((name) => Boolean(env[name]));

  if (complete) return 'cloudinary';
  return isProduction(env) ? 'unavailable' : 'local';
};

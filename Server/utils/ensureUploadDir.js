import path from 'node:path';

/**
 * Perbaikan utama untuk Vercel: di serverless filesystem `/var/task` bersifat
 * read-only, jadi mkdirSync tidak boleh dipanggil sama sekali. Uploadproduction
 * memakai Cloudinary sehingga folder lokal tidak diperlukan.
 *
 * try-catch di sini hanya pengaman tambahan untuk environment lokal.
 */
export const ensureUploadDir = ({ dirname, fs, env = process.env }) => {
  if (env.VERCEL) return { skipped: true, created: false };

  const dir = path.join(dirname, 'uploads');
  try {
    if (fs.existsSync(dir)) return { skipped: false, created: false };
    fs.mkdirSync(dir, { recursive: true });
    return { skipped: false, created: true };
  } catch (error) {
    return { skipped: false, created: false, error };
  }
};

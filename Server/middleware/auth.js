import jwt from 'jsonwebtoken';

// Fallback hanya untuk development. Di production JWT_SECRET wajib diatur
// (divalidasi saat startup di index.js).
const DEV_SECRET = 'nichibag-dev-secret-ganti-di-production';

const getSecret = () => process.env.JWT_SECRET || DEV_SECRET;

/**
 * Middleware untuk melindungi endpoint admin.
 * Menerima header: Authorization: Bearer <token>
 */
export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Anda belum login. Silakan masuk terlebih dahulu.' });
  }

  try {
    req.user = jwt.verify(token, getSecret());
    return next();
  } catch {
    return res.status(401).json({ message: 'Sesi berakhir. Silakan login kembali.' });
  }
};

/** Buat token untuk user yang baru saja berhasil login. */
export const signToken = (user) =>
  jwt.sign(
    { id: String(user._id), username: user.username },
    getSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

export default requireAuth;

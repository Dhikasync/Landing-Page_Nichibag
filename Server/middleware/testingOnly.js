/**
 * Middleware untuk route khusus testing.
 *
 * Route seperti `/testing/reset` menghapus data tanpa autentikasi, jadi hanya
 * boleh aktif di luar production. Di production route ini dibuat "tidak ada"
 * (404) supaya tidak bisa dipakai untuk menghapus data orang lain.
 */
export const testingOnly = (req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ message: 'Not found' });
  }
  return next();
};

export default testingOnly;

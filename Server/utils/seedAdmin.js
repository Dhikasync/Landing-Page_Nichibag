import User from '../models/User.js';

// Login Username dan Password diambil dari environment, dengan fallback
// khusus development agar proyek tetap mudah dijalankan.
const seedAdmin = async () => {
  const adminData = {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123',
  };

  if (!process.env.ADMIN_PASSWORD) {
    console.warn(
      '⚠️  ADMIN_PASSWORD belum diatur. Memakai password default development. Ganti sebelum deploy!'
    );
  }

  try {
    const existing = await User.findOne({ username: adminData.username });
    if (!existing) {
      await User.create(adminData);
      console.log(`✅ Admin user (${adminData.username}) berhasil dibuat di database`);
    } else {
      console.log('🟢 Admin user sudah ada di database');
    }
  } catch (err) {
    console.error('❌ Gagal membuat admin:', err.message);
  }
};

export default seedAdmin;
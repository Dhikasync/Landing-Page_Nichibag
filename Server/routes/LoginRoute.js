import express from 'express';
import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';

const router = express.Router();

// 🔐 Login Route
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  // 1. Validasi input
  if (!username || !password) {
    return res.status(400).json({ message: "Username dan password wajib diisi" });
  }

  try {
    // 2. Cari user berdasarkan username yang dikirim
    const user = await User.findOne({ username: username.trim() });

    // 3. Username tidak ada / password salah → pesan yang sama agar tidak
    //    membocorkan username mana yang terdaftar.
    if (!user) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    // 4. Cek password (dibandingkan dengan hash di database)
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    // 5. ✅ Login berhasil — terbitkan token untuk endpoint admin
    res.status(200).json({
      message: "Login berhasil",
      token: signToken(user),
      user: { id: user._id, username: user.username }
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

export default router;
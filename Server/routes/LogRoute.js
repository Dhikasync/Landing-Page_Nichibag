import express from "express";
import Log from "../models/LogActivity.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const logs = await Log.find().sort({ createdAt: -1 });
    res.json(logs);
  } catch {
    res.status(500).json({ message: "Gagal mengambil log" });
  }
});

// Catat aksi reset ini sebagai log baru
router.delete("/reset", requireAuth, async (req, res) => {
  try {
    await Log.deleteMany({});
    res.status(200).json({ message: "Semua log aktivitas berhasil dihapus." });
  } catch {
    res.status(500).json({ message: "Gagal mereset log aktivitas." });
  }
});

export default router;

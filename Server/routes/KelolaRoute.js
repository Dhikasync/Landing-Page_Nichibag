import express from "express";
import { createKelola, getKelola } from "../controller/KelolaController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// GET semua data kelola
router.get("/", getKelola);

// POST buat data baru (body harus ada field "type")
router.post("/", requireAuth, createKelola);

export default router;

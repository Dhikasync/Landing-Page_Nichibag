import express from 'express';
import { carouselController, featuredProductController, categoryController, heroButtonController } from '../controller/HomePageController.js';
import Carousel from '../models/Carousel.js';
import FeaturedProduct from '../models/FeaturedProduct.js';
import Category from '../models/Category.js';
import { testingOnly } from '../middleware/testingOnly.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Rute Tombol Hero
router.get('/hero-button', heroButtonController.get);
router.put('/hero-button', requireAuth, heroButtonController.update);

// Carousel Routes
router.get('/carousel', carouselController.getAll);
router.post('/carousel', requireAuth, carouselController.add);
router.put('/carousel/:id', requireAuth, carouselController.update);
router.delete('/carousel/:id', requireAuth, carouselController.delete);

// Featured Products Routes
router.get('/featured-products', featuredProductController.getAll);
router.post('/featured-products', requireAuth, featuredProductController.add);
router.put('/featured-products/:id', requireAuth, featuredProductController.update);
router.delete('/featured-products/:id', requireAuth, featuredProductController.delete);

// Categories Routes
router.get('/categories', categoryController.getAll);
router.post('/categories', requireAuth, categoryController.add);
router.put('/categories/:id', requireAuth, categoryController.update);
router.delete('/categories/:id', requireAuth, categoryController.delete);

// ROUTE KHUSUS UNTUK TESTING -- HAPUS SEMUA DATA KONTEN HOME
router.post('/testing/reset', testingOnly, async (req, res) => {
  try {
    // Hapus semua dokumen dari koleksi-koleksi ini
    await Carousel.deleteMany({});
    await FeaturedProduct.deleteMany({});
    await Category.deleteMany({});

    console.log('✅ Data halaman utama berhasil direset untuk testing.');
    res.status(200).send({ message: 'Data halaman utama berhasil direset.' });

  } catch (error) {
    console.error('❌ Gagal mereset data untuk testing:', error);
    res.status(500).send({ message: 'Gagal mereset data.' });
  }
});

export default router;
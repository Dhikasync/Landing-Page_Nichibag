import express from 'express';
import { getServiceData, updateServiceData } from '../controller/serviceController.js';
import Service from '../models/Service.js';
import { testingOnly } from '../middleware/testingOnly.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getServiceData);
router.put('/', requireAuth, updateServiceData);

router.post('/testing/reset', testingOnly, async (req, res) => {
  try {
    await Service.deleteMany({});

    await new Service({ 
      cards: [{}, {}, {}], 
    }).save();

    console.log('✅ Data layanan berhasil direset untuk testing.');
    res.status(200).send({ message: 'Data layanan berhasil direset.' });
  } catch (error) {
    console.error('❌ Gagal mereset data layanan:', error);
    res.status(500).send({ message: 'Gagal mereset data layanan.' });
  }
});

export default router;
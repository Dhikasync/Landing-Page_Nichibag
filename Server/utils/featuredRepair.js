/**
 * Perbaikan data home yang menumpuk di production:
 * - duplikat FeaturedProduct → simpan yang terbaru per nama
 * - orphan FeaturedProduct (link /product/<id> yang sudah dihapus) → buang
 * - gambar kategori yang masih /uploads/... → ganti ke aset /seed/
 *
 * Aman dijalankan ulang saat cold start serverless.
 */

import { SEED_CATEGORIES, SEED_PRODUCTS } from './seedContent.js';

const CATEGORY_FALLBACK = Object.fromEntries(
  SEED_CATEGORIES.map((category) => [category.nama, category.url])
);

const newer = (a, b) =>
  new Date(a.createdAt || 0).getTime() > new Date(b.createdAt || 0).getTime();

export const repairHomeContent = async ({
  FeaturedProduct,
  Product,
  Category,
  Carousel,
  logger = console,
}) => {
  try {
    const [featured, products] = await Promise.all([
      FeaturedProduct.find({}),
      Product.find({}),
    ]);

    const productIds = new Set(products.map((item) => String(item._id)));
    const stockByNama = new Map(
      products.filter((item) => item.name).map((item) => [item.name, item.stock])
    );

    const newestByNama = new Map();
    for (const item of featured) {
      const key = String(item.nama || '');
      const current = newestByNama.get(key);
      if (!current || newer(item, current)) newestByNama.set(key, item);
    }

    const toDelete = new Set();
    for (const item of featured) {
      const id = String(item._id);
      if (String(newestByNama.get(String(item.nama || ''))?._id) !== id) {
        toDelete.add(id);
      }
      const match = /^\/product\/([^/?]+)/.exec(item.link || '');
      if (match && !productIds.has(match[1])) toDelete.add(id);
    }

    if (toDelete.size > 0) {
      await FeaturedProduct.deleteMany({ _id: { $in: [...toDelete] } });
      logger.log(`🧹 Featured duplikat/orphan dibersihkan: ${toDelete.size}`);
    }

    // Perbaiki gambar yang dulu tertukar: Paper bag memakai gift box, dst.
    for (const seed of SEED_PRODUCTS) {
      const url = seed.colors[0]?.imageUrls?.[0];
      if (!url) continue;
      await Product.updateMany(
        { productCode: seed.productCode },
        { $set: { 'colors.0.imageUrls.0': url } }
      );
      await FeaturedProduct.updateMany({ nama: seed.name }, { $set: { url } });
    }

    for (const item of newestByNama.values()) {
      const stock = stockByNama.get(String(item.nama));
      if (stock === undefined) continue;
      await FeaturedProduct.updateMany(
        { nama: item.nama },
        { $set: { stock } }
      );
    }

    let repairedCategories = 0;
    for (const [nama, url] of Object.entries(CATEGORY_FALLBACK)) {
      const result = await Category.updateMany(
        { nama, url: { $regex: '^/uploads/' } },
        { $set: { url } }
      );
      repairedCategories += result?.modifiedCount || 0;
    }
    if (repairedCategories > 0) {
      logger.log(`🖼️  Gambar kategori diperbaiki: ${repairedCategories}`);
    }

    if (Carousel) {
      const result = await Carousel.updateMany(
        { url: { $regex: '^/uploads/' } },
        { $set: { url: '/seed/hero1.png' } }
      );
      if (result?.modifiedCount > 0) {
        logger.log(`🖼️  Gambar carousel diperbaiki: ${result.modifiedCount}`);
      }
    }

    return { deletedFeatured: toDelete.size, repairedCategories };
  } catch (error) {
    logger.error(`❌ Gagal memperbaiki data home: ${error.message}`);
    return { deletedFeatured: 0, repairedCategories: 0 };
  }
};

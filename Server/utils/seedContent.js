/**
 * Seed konten demo (produk, kategori, carousel) secara idempotent.
 * Model disuntikkan agar bisa diuji tanpa MongoDB.
 */

const IMG = {
  'Paper bag': '/seed/paperbag.png',
  'Gift box': '/seed/giftbox.png',
  Ribbon: '/seed/ribbon.png',
};

const CAROUSEL_IMG = [
  '/seed/hero1.png',
  '/seed/hero2.png',
  '/seed/hero3.png',
];

export const SEED_COUNTS = {
  Product: 3,
  Category: 3,
  Carousel: 3,
  FeaturedProduct: 3,
};

export const SEED_PRODUCTS = [
  {
    productCode: 'NB-SEED-001',
    name: 'Paper Bag Kraft Premium',
    description: 'Paper bag kraft dengan finishing rapi untuk retailer dan butik.',
    price: 75000,
    category: 'Paper bag',
    discountPercentage: 0,
    colors: [{ name: 'Coklat', hex: '#845427', imageUrls: [IMG['Paper bag']] }],
    orderLink: '',
    weight: 120,
    stock: 24,
    material: 'Kraft Paper',
    dimensions: { length: 26, width: 12, height: 32 },
  },
  {
    productCode: 'NB-SEED-002',
    name: 'Gift Box Elegant',
    description: 'Gift box keras dengan pita, cocok untuk hampers dan kado.',
    price: 95000,
    category: 'Gift box',
    discountPercentage: 0,
    colors: [{ name: 'Merah', hex: '#ef4444', imageUrls: [IMG['Gift box']] }],
    orderLink: '',
    weight: 250,
    stock: 15,
    material: 'Cardboard',
    dimensions: { length: 24, width: 18, height: 10 },
  },
  {
    productCode: 'NB-SEED-003',
    name: 'Ribbon Satin',
    description: 'Pita satin lembut dalam berbagai warna untuk dekorasi kemasan.',
    price: 25000,
    category: 'Ribbon',
    discountPercentage: 0,
    colors: [{ name: 'Pink', hex: '#ec4899', imageUrls: [IMG.Ribbon] }],
    orderLink: '',
    weight: 20,
    stock: 40,
    material: 'Satin',
    dimensions: { length: 200, width: 2, height: 0 },
  },
];

// Produk Terlaris mereferensikan produk yang sama (dikenali lewat `nama`).
export const SEED_FEATURED = SEED_PRODUCTS.map((product) => ({
  nama: product.name,
  url: product.colors[0].imageUrls[0],
  link: `/katalog?category=${encodeURIComponent(product.category)}`,
  price: product.price,
  stock: product.stock,
  discountPercentage: product.discountPercentage,
  discountPrice: null,
}));

export const SEED_CATEGORIES = [
  { nama: 'Paper bag', url: IMG['Paper bag'], link: '/katalog?category=Paper%20bag' },
  { nama: 'Gift box', url: IMG['Gift box'], link: '/katalog?category=Gift%20box' },
  { nama: 'Ribbon', url: IMG.Ribbon, link: '/katalog?category=Ribbon' },
];

export const SEED_CAROUSELS = [
  { nama: 'Koleksi Paper Bag', url: CAROUSEL_IMG[0], link: '/katalog?category=Paper%20bag' },
  { nama: 'Gift Box Series', url: CAROUSEL_IMG[1], link: '/katalog?category=Gift%20box' },
  { nama: 'Ribbon & Dekorasi', url: CAROUSEL_IMG[2], link: '/katalog?category=Ribbon' },
];

const seedOne = async (Model, label, key, doc, logger) => {
  try {
    const existing = await Model.findOne({ [key]: doc[key] });
    if (existing) {
      // Produk seed lama dibuat sebelum field `stock` ada. Tambal nilainya
      // supaya stok tidak tampil 0 di katalog setelah deploy.
      if (doc.stock > 0 && !existing.stock && Model.updateOne) {
        await Model.updateOne(
          { [key]: doc[key] },
          { $set: { stock: doc.stock } }
        );
      }
      logger.log(`🟢 ${label} "${doc[key]}" sudah ada`);
      return false;
    }
    await Model.create(doc);
    logger.log(`✅ ${label} "${doc[key]}" berhasil dibuat`);
    return true;
  } catch (error) {
    logger.error(`❌ Gagal seed ${label} "${doc[key]}": ${error.message}`);
    return false;
  }
};

export const seedContent = async ({
  Product,
  Category,
  Carousel,
  FeaturedProduct,
  logger = console,
}) => {
  const count = async (Model, label, key, docs) => {
    let created = 0;
    for (const doc of docs) {
      if (await seedOne(Model, label, key, doc, logger)) created += 1;
    }
    return created;
  };

  return {
    created: {
      Product: await count(Product, 'Produk', 'productCode', SEED_PRODUCTS),
      Category: await count(Category, 'Kategori', 'nama', SEED_CATEGORIES),
      Carousel: await count(Carousel, 'Carousel', 'nama', SEED_CAROUSELS),
      FeaturedProduct: await count(
        FeaturedProduct,
        'Produk Terlaris',
        'nama',
        SEED_FEATURED
      ),
    },
  };
};

/**
 * Slide fallback saat API carousel kosong/gagal. URL aset-local sudah
 * diimpor oleh Carousel.jsx, sehingga tetap berfungsi di build Vercel.
 */
export const createFallbackSlides = (assets = []) =>
  assets.map((url, index) => ({
    _id: `fallback-${index + 1}`,
    nama: `Koleksi ${index + 1}`,
    url,
    link: "/katalog",
  }));

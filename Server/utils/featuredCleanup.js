/**
 * Saat produk dihapus, FeaturedProduct yang mereferensikannya harus ikut
 * dibersihkan. Kalau tidak, kartu Produk Terlaris masih tampil dan tautannya
 * `/product/<id>` mengarah ke produk yang sudah tidak ada (404).
 */
export const featuredReferenceFilter = (id, name) => ({
  $or: [{ link: `/product/${id}` }, { nama: name }],
});

export const removeFeaturedReferences = async (
  FeaturedProduct,
  { id, name }
) => {
  try {
    return await FeaturedProduct.deleteMany(featuredReferenceFilter(id, name));
  } catch (error) {
    console.error('❌ Gagal membersihkan FeaturedProduct:', error.message);
    return { deletedCount: 0 };
  }
};

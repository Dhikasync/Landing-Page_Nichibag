/** Batasi jumlah barang mengikuti stok. Stok 0 = habis. */
export const clampQuantity = (quantity, stock) => {
  const limit = Number.isFinite(stock) ? Math.max(0, Math.floor(stock)) : 0;
  const value = Number.isFinite(quantity) ? Math.floor(quantity) : 0;
  return Math.max(0, Math.min(value, limit));
};

/** Jumlah baru saat item yang sudah ada ditambah lagi. */
export const mergeCartQuantity = (current, added, stock) =>
  clampQuantity(current + added, stock);

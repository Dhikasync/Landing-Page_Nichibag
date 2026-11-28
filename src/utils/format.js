/** Format angka menjadi Rupiah tanpa desimal. Nilai tidak valid menjadi Rp0. */
export const formatRupiah = (value) => {
  const number = Number(value);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number.isFinite(number) ? number : 0);
};

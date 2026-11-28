export const PRODUCT_CATEGORIES = [
  "Paper bag",
  "Gift box",
  "Gift card",
  "Ribbon",
  "Kotak sepatu",
];

export const COLOR_NAME_TO_HEX = {
  merah: "#ff0000",
  "merah hati": "#b22222",
  pink: "#ffc0cb",
  oranye: "#ffa500",
  kuning: "#ffff00",
  hijau: "#008000",
  "hijau daun": "#228b22",
  biru: "#0000ff",
  "biru laut": "#1e90ff",
  "biru langit": "#87ceeb",
  ungu: "#800080",
  coklat: "#a52a2a",
  hitam: "#000000",
  putih: "#ffffff",
  "abu-abu": "#808080",
  abu: "#808080",
  emas: "#ffd700",
  gold: "#ffd700",
  perak: "#c0c0c0",
  silver: "#c0c0c0",
  beige: "#f5f5dc",
};

export const RECOMMENDED_COLORS = [
  { name: "Merah", hex: "#ef4444" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Ungu", hex: "#a855f7" },
  { name: "Biru", hex: "#3b82f6" },
  { name: "Hijau", hex: "#22c55e" },
  { name: "Kuning", hex: "#eab308" },
  { name: "Oranye", hex: "#f97316" },
  { name: "Coklat", hex: "#845427" },
  { name: "Abu-abu", hex: "#6b7280" },
  { name: "Hitam", hex: "#000000" },
  { name: "Putih", hex: "#ffffff" },
  { name: "Light Beige", hex: "#F5F5DC" },
  { name: "Gold", hex: "#FFD700" },
  { name: "Silver", hex: "#C0C0C0" },
];

export const createEmptyProduct = () => ({
  name: "",
  description: "",
  price: "",
  productCode: "",
  category: PRODUCT_CATEGORIES[0],
  colors: [],
  discountPercentage: 0,
  orderLink: "",
  weight: 0,
  stock: 0,
  material: "",
  dimensions: { length: 0, width: 0, height: 0 },
});

export const createProductForEdit = (product) => ({
  ...product,
  colors: product.colors || [],
  discountPercentage: product.discountPercentage || 0,
  orderLink: product.orderLink || "",
  weight: product.weight || 0,
  material: product.material || "",
  dimensions: product.dimensions || { length: 0, width: 0, height: 0 },
});

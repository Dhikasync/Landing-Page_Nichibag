import React, { useState } from "react";
import { X, Percent, Box, Weight, Ruler, Package } from "lucide-react";
import Swal from "sweetalert2";
import { api } from "../../api/client";
import ColorManager from "./ColorManager";
import {
  PRODUCT_CATEGORIES,
  createEmptyProduct,
  createProductForEdit,
} from "../constants/product";

/** Modal tambah/edit produk. */
const ProductFormModal = ({ product, isEditing, onClose, onSaved }) => {
  const [form, setForm] = useState(() =>
    isEditing && product ? createProductForEdit(product) : createEmptyProduct()
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("dimensions.")) {
      const field = name.split(".")[1];
      setForm((prev) => ({
        ...prev,
        dimensions: { ...prev.dimensions, [field]: value },
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.colors || form.colors.length === 0) {
      Swal.fire(
        "Peringatan",
        "Produk harus memiliki minimal satu varian warna.",
        "warning"
      );
      return;
    }

    const { images: _unusedImages, ...productData } = form;
    const url = isEditing ? `/products/${productData._id}` : "/products";
    const method = isEditing ? "put" : "post";

    try {
      await api[method](url, productData);
      Swal.fire("Sukses!", "Produk berhasil disimpan.", "success");
      onSaved();
      onClose();
    } catch (error) {
      Swal.fire(
        "Error",
        `Gagal menyimpan produk: ${error.response?.data?.msg || error.message}`,
        "error"
      );
    }
  };

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/30 flex items-center justify-center z-50 p-4">
      <div className="relative bg-white p-8 rounded-lg w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 z-10"
        >
          <X size={24} />
        </button>
        <h2 className="text-2xl font-bold mb-6">
          {isEditing ? "Edit Produk" : "Tambah Produk Baru"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* NAMA PRODUK & KODE PRODUK */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Nama Produk
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nama Produk"
                className="w-full p-3 border rounded-lg"
                required
              />
            </div>
            <div>
              <label
                htmlFor="productCode"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Kode Produk
              </label>
              <input
                type="text"
                id="productCode"
                name="productCode"
                value={form.productCode}
                onChange={handleChange}
                placeholder="cth: NB-001"
                className="w-full p-3 border rounded-lg"
              />
            </div>
          </div>

          {/* KATEGORI */}
          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Kategori
            </label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg bg-white"
              required
            >
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* HARGA & DISKON */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="price"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Harga
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                  Rp
                </span>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Harga"
                  className="w-full p-3 pl-8 border rounded-lg"
                  required
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="discountPercentage"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Diskon (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="discountPercentage"
                  name="discountPercentage"
                  value={form.discountPercentage}
                  onChange={handleChange}
                  placeholder="0"
                  className="w-full p-3 pr-8 border rounded-lg"
                />
                <Percent
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>
          </div>

          {/* DESKRIPSI */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Deskripsi Produk
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Deskripsi Produk"
              className="w-full p-3 border rounded-lg"
              rows="4"
              required
            />
          </div>

          {/* DETAIL SPESIFIKASI */}
          <div className="space-y-4 pt-4 border-t">
            <label className="block text-base font-semibold text-gray-800">
              Detail Spesifikasi
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="material"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Bahan
                </label>
                <div className="relative">
                  <Box
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    id="material"
                    name="material"
                    value={form.material}
                    onChange={handleChange}
                    placeholder="cth: Kraft Paper"
                    className="w-full p-3 pl-10 border rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="weight"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Berat (gram)
                </label>
                <div className="relative">
                  <Weight
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="number"
                    id="weight"
                    name="weight"
                    value={form.weight}
                    onChange={handleChange}
                    placeholder="0"
                    className="w-full p-3 pl-10 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="stock"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Stok (pcs)
                </label>
                <div className="relative">
                  <Package
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="number"
                    id="stock"
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    placeholder="0"
                    min="0"
                    className="w-full p-3 pl-10 border rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                ["length", "Panjang (cm)"],
                ["width", "Lebar (cm)"],
                ["height", "Tinggi (cm)"],
              ].map(([field, label]) => (
                <div key={field}>
                  <label
                    htmlFor={`dimensions_${field}`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    {label}
                  </label>
                  <div className="relative">
                    <Ruler
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="number"
                      id={`dimensions_${field}`}
                      name={`dimensions.${field}`}
                      value={form.dimensions[field]}
                      onChange={handleChange}
                      placeholder="0"
                      className="w-full p-2 pl-9 border rounded-md"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <ColorManager
            colors={form.colors}
            onColorsChange={(colors) =>
              setForm((prev) => ({ ...prev, colors }))
            }
          />

          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-pink-500 text-white rounded-lg font-semibold hover:bg-pink-600"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;

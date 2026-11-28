import React, { useState, useEffect } from "react";
import { PlusCircle, Edit, Trash2, ImageOff } from "lucide-react";
import Swal from "sweetalert2";
import { api, resolveImageUrl } from "../api/client";
import ProductFormModal from "./components/ProductFormModal";

const KelolaProduk = () => {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch {
      Swal.fire("Error", "Gagal memuat data produk.", "error");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenModal = (product = null) => {
    setIsEditing(Boolean(product));
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Anda Yakin?",
      text: "Produk ini akan dihapus permanen!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonText: "Batal",
      confirmButtonText: "Ya, hapus!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`/products/${id}`);
          Swal.fire("Terhapus!", "Produk berhasil dihapus.", "success");
          fetchProducts();
        } catch {
          Swal.fire("Error", "Gagal menghapus produk.", "error");
        }
      }
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Kelola Produk</h1>
        <button
          onClick={() => handleOpenModal()}
          className="bg-pink-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-pink-600 transition"
        >
          <PlusCircle size={20} /> Tambah Produk
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 font-medium">
            <tr>
              <th className="p-4 text-left">Gambar</th>
              <th className="p-4 text-left">Nama Produk</th>
              <th className="p-4 text-left">Harga</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-b hover:bg-gray-50">
                <td className="p-4">
                  {product.colors?.[0]?.imageUrls?.[0] ? (
                    <img
                      src={resolveImageUrl(product.colors[0].imageUrls[0])}
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center text-gray-400">
                      <ImageOff size={24} />
                    </div>
                  )}
                </td>
                <td className="p-4 font-medium">{product.name}</td>
                <td className="p-4 text-gray-800">
                  Rp{(product.price ?? 0).toLocaleString("id-ID")}
                </td>
                <td className="p-4">
                  <div className="flex justify-center items-center gap-3">
                    <button
                      onClick={() => handleOpenModal(product)}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(product._id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <ProductFormModal
          key={selectedProduct?._id || "new"}
          product={selectedProduct}
          isEditing={isEditing}
          onClose={handleCloseModal}
          onSaved={fetchProducts}
        />
      )}
    </div>
  );
};

export default KelolaProduk;

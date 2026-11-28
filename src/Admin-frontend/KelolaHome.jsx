import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { api } from "../api/client";
import SectionManager from "./components/SectionManager";

const KelolaHome = (props) => {
  const [carouselImages, setCarouselImages] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catalogProducts, setCatalogProducts] = useState([]);

  const fetchData = async () => {
    try {
      const [carouselRes, featuredRes, categoryRes] = await Promise.all([
        api.get("/home/carousel"),
        api.get("/home/featured-products"),
        api.get("/home/categories"),
      ]);

      setCarouselImages(carouselRes.data);
      setFeaturedProducts(featuredRes.data);
      setCategories(categoryRes.data);
    } catch (error) {
      console.error("Gagal memuat data layout Home:", error);
    }

    try {
      const productRes = await api.get("/products");
      setCatalogProducts(Array.isArray(productRes.data) ? productRes.data : []);
    } catch (error) {
      console.error("Gagal memuat katalog produk:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = (type, id) => {
    Swal.fire({
      title: "Anda Yakin?",
      text: "Item ini akan dihapus permanen!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonText: "Batal",
      confirmButtonText: "Ya, hapus!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`/home/${type}/${id}`);
          await fetchData();
          Swal.fire("Terhapus!", "Item berhasil dihapus.", "success");
        } catch {
          Swal.fire("Error", "Gagal menghapus item.", "error");
        }
      }
    });
  };

  const handleAdd = async (type, data) => {
    await api.post(`/home/${type}`, data);
    await fetchData();
  };

  const handleEdit = async (type, id, data) => {
    await api.put(`/home/${type}/${id}`, data);
    await fetchData();
  };

  return (
    <div className="p-8 max-w-7xl mx-auto bg-gray-50 min-h-screen" {...props}>
      <h2 className="text-3xl font-bold mb-8 text-gray-900">
        Kelola Halaman Utama
      </h2>

      <SectionManager
        title="Gambar Carousel"
        items={carouselImages}
        onDelete={(id) => handleDelete("carousel", id)}
        onAdd={(data) => handleAdd("carousel", data)}
        onEdit={(id, data) => handleEdit("carousel", id, data)}
        limit={4}
      />

      <SectionManager
        title="Produk Terlaris"
        items={featuredProducts}
        onDelete={(id) => handleDelete("featured-products", id)}
        onAdd={(data) => handleAdd("featured-products", data)}
        onEdit={(id, data) => handleEdit("featured-products", id, data)}
        limit={6}
        catalogProducts={catalogProducts}
      />

      <SectionManager
        title="Kategori Unggulan"
        items={categories}
        onDelete={(id) => handleDelete("categories", id)}
        onAdd={(data) => handleAdd("categories", data)}
        onEdit={(id, data) => handleEdit("categories", id, data)}
        limit={6}
        catalogProducts={catalogProducts}
      />
    </div>
  );
};

export default KelolaHome;

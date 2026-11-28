import React, { useState, useEffect, useRef } from "react";
import { Upload, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { api, resolveImageUrl } from "../../api/client";
import {
  COLOR_NAME_TO_HEX,
  RECOMMENDED_COLORS,
} from "../constants/product";

/**
 * Mengelola varian warna beserta upload gambarnya.
 * `colors` dan `onColorsChange` dikontrol oleh form induk.
 */
const ColorManager = ({ colors, onColorsChange }) => {
  const [newColor, setNewColor] = useState({ name: "", hex: "#000000" });
  const [colorImageFiles, setColorImageFiles] = useState([]);
  const [colorImagePreviews, setColorImagePreviews] = useState([]);
  const previewsRef = useRef([]);

  useEffect(() => {
    previewsRef.current = colorImagePreviews;
  }, [colorImagePreviews]);

  // Cabut object URL hanya saat komponen benar-benar hilang.
  useEffect(() => {
    return () => {
      previewsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handleColorNameChange = (e) => {
    const name = e.target.value;
    const lowerCaseName = name.toLowerCase().trim();
    const hex = COLOR_NAME_TO_HEX[lowerCaseName] || newColor.hex;
    setNewColor({ name, hex });
  };

  const handleSelectRecommendedColor = (color) => {
    setNewColor({ name: color.name, hex: color.hex });
  };

  const handleColorFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setColorImageFiles((prev) => [...prev, ...files]);
      setColorImagePreviews((prev) => [
        ...prev,
        ...files.map((file) => URL.createObjectURL(file)),
      ]);
    }
  };

  const handleRemoveColorImage = (index) => {
    URL.revokeObjectURL(colorImagePreviews[index]);
    setColorImageFiles((prev) => prev.filter((_, i) => i !== index));
    setColorImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddColor = async () => {
    if (!newColor.name || !newColor.hex || colorImageFiles.length === 0) {
      Swal.fire(
        "Peringatan",
        "Nama warna, kode hex, dan minimal satu gambar wajib diisi.",
        "warning"
      );
      return;
    }
    if (
      colors.some(
        (c) => c.name.toLowerCase() === newColor.name.trim().toLowerCase()
      )
    ) {
      Swal.fire("Peringatan", `Warna "${newColor.name}" sudah ada.`, "warning");
      return;
    }

    const formData = new FormData();
    for (const file of colorImageFiles) {
      formData.append("images", file);
    }

    try {
      const uploadRes = await api.post("/api/upload", formData);
      onColorsChange([
        ...colors,
        { ...newColor, imageUrls: uploadRes.data.imageUrls },
      ]);
      setNewColor({ name: "", hex: "#000000" });
      setColorImageFiles([]);
      setColorImagePreviews([]);
    } catch {
      Swal.fire("Error", "Gagal meng-upload gambar untuk warna.", "error");
    }
  };

  const handleRemoveColor = (nameToRemove) => {
    onColorsChange(colors.filter((color) => color.name !== nameToRemove));
  };

  return (
    <div className="space-y-4 pt-4 border-t">
      <label className="block text-base font-semibold text-gray-800">
        Kelola Warna & Gambar Variasi
      </label>
      <p className="text-sm text-gray-500 -mt-3">
        Setiap produk harus memiliki minimal satu varian warna. Anda
        bisa mengupload banyak gambar untuk satu warna.
      </p>
      <div className="p-4 border rounded-lg bg-gray-50 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Pilih Warna</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={newColor.hex}
                onChange={(e) =>
                  setNewColor({ ...newColor, hex: e.target.value })
                }
                className="h-10 w-12 p-1 rounded-md border-gray-300 cursor-pointer"
              />
              <input
                type="text"
                value={newColor.name}
                onChange={handleColorNameChange}
                placeholder="Ketik Nama Warna"
                className="p-2 border rounded-md w-full"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Upload Gambar (bisa lebih dari 1)
            </label>
            <label className="flex items-center justify-center gap-2 w-full px-3 py-2 bg-white border-2 border-dashed rounded-lg cursor-pointer hover:border-pink-500 h-10">
              <Upload size={16} />
              <span className="text-sm font-medium">
                {colorImageFiles.length > 0
                  ? `${colorImageFiles.length} gambar dipilih`
                  : "Pilih Gambar"}
              </span>
              <input
                type="file"
                onChange={handleColorFileChange}
                className="hidden"
                accept="image/*"
                multiple
              />
            </label>
          </div>
        </div>

        {colorImagePreviews.length > 0 && (
          <div>
            <label className="text-sm font-medium">Pratinjau:</label>
            <div className="mt-2 flex flex-wrap gap-2 border p-2 rounded-md bg-white">
              {colorImagePreviews.map((preview, index) => (
                <div key={index} className="relative">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-20 h-20 rounded-md object-cover border-2 border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveColorImage(index)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-sm hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-sm text-gray-600">
          <p className="mb-2">Pilih dari rekomendasi:</p>
          <div className="flex flex-wrap gap-2">
            {RECOMMENDED_COLORS.map((color) => (
              <button
                type="button"
                key={color.name}
                onClick={() => handleSelectRecommendedColor(color)}
                className="flex items-center gap-2 px-3 py-1 border rounded-full hover:bg-gray-100 transition"
              >
                <span
                  className="w-3 h-3 rounded-full border border-gray-400"
                  style={{ backgroundColor: color.hex }}
                />
                {color.name}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddColor}
          className="bg-gray-700 text-white px-4 py-2 rounded-md font-semibold text-sm hover:bg-gray-800 transition-all"
        >
          Tambah Varian Warna
        </button>
      </div>

      {colors.length > 0 && (
        <div className="space-y-3">
          <label className="text-sm font-medium">Varian Tersimpan:</label>
          {colors.map((color) => (
            <div
              key={color.name}
              className="flex items-start gap-3 p-3 bg-white border rounded-lg"
            >
              <div className="flex-shrink-0 flex flex-col items-center gap-1 w-20">
                <div
                  className="w-6 h-6 rounded-full border"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="text-xs text-center break-words">
                  {color.name}
                </span>
              </div>
              <div className="flex-grow flex flex-wrap gap-2">
                {color.imageUrls.map((url, imgIndex) => (
                  <img
                    key={`${color.name}-${imgIndex}`}
                    src={resolveImageUrl(url)}
                    alt={`${color.name}-${imgIndex}`}
                    className="w-16 h-16 object-cover rounded-md border"
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleRemoveColor(color.name)}
                className="text-gray-400 hover:text-red-500 flex-shrink-0"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ColorManager;

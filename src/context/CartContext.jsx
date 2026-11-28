import React, { createContext, useState, useEffect, useContext } from 'react';

const CartContext = createContext(null);

// Hook ini sengaja tinggal bersama provider agar context tetap satu sumber.
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart harus dipakai di dalam <CartProvider>.");
  }
  return context;
};

const readStoredCart = () => {
  try {
    const savedCart = localStorage.getItem('nichibag_cart');
    const parsed = savedCart ? JSON.parse(savedCart) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  // Ambil data dari LocalStorage saat awal load
  const [cart, setCart] = useState(readStoredCart);

  // Simpan ke LocalStorage setiap kali cart berubah
  useEffect(() => {
    localStorage.setItem('nichibag_cart', JSON.stringify(cart));
  }, [cart]);

  // Fungsi Tambah ke Keranjang (FIXED)
  const addToCart = (product, selectedColor, quantity) => {
    setCart((prevCart) => {
      // Cek apakah produk dengan warna yang sama sudah ada
      const existingItemIndex = prevCart.findIndex(
        (item) => item._id === product._id && item.selectedColor?.name === selectedColor?.name
      );

      if (existingItemIndex > -1) {
        // Jika ada, update quantity-nya
        const newCart = [...prevCart];

        // PERBAIKAN:
        // Jangan lakukan: newCart[existingItemIndex].quantity += quantity;
        // Lakukan ini (buat object baru untuk item tersebut):
        newCart[existingItemIndex] = {
          ...newCart[existingItemIndex],
          quantity: newCart[existingItemIndex].quantity + quantity
        };

        return newCart;
      } else {
        // Jika belum, tambahkan item baru
        return [...prevCart, { ...product, selectedColor, quantity }];
      }
    });
  };

  // Fungsi Hapus dari Keranjang
  const removeFromCart = (id, colorName) => {
    setCart((prevCart) => 
      prevCart.filter(item => !(item._id === id && item.selectedColor?.name === colorName))
    );
  };

  // Fungsi Update Quantity
  const updateQuantity = (id, colorName, amount) => {
    setCart((prevCart) => 
      prevCart.map(item => {
        if (item._id === id && item.selectedColor?.name === colorName) {
          return { ...item, quantity: Math.max(1, item.quantity + amount) };
        }
        return item;
      })
    );
  };

  // Hitung Total Harga
  const getTotalPrice = () => {
    return cart.reduce((total, item) => {
      const price = item.discountPrice || item.price;
      return total + (price * item.quantity);
    }, 0);
  };

  // Hitung Total Item (untuk Badge di Navbar)
  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, getTotalPrice, getTotalItems }}>
      {children}
    </CartContext.Provider>
  );
};
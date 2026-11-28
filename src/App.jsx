// src/App.jsx

import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Komponen Layout
import AdminLayout from "./Admin-frontend/AdminLayout.jsx";

// Komponen Halaman User
import Navbar from "./frontend/Navbar.jsx";
import Footer from "./frontend/Footer.jsx";
import Home from "./frontend/home.jsx";
import About from "./frontend/about.jsx";
import Services from "./frontend/Services.jsx";
import Contact from "./frontend/contact.jsx";
import Katalog from "./frontend/Katalog.jsx";
import ProductDetail from "./frontend/ProdukDetail.jsx";
import CartPage from "./frontend/CartPage.jsx";

// Komponen Halaman Admin
import LoginPage from "./Admin-frontend/Login.jsx";
import Dashboard from "./Admin-frontend/Dashboad.jsx";
import KelolaHome from "./Admin-frontend/KelolaHome.jsx";
import KelolaProduk from "./Admin-frontend/Product.jsx";
import AboutAdmin from "./Admin-frontend/AboutAdmin.jsx";
import ManageServices from "./Admin-frontend/ManageServices.jsx";

// Wrapper untuk Halaman User
const UserPages = ({ children }) => (
  <>
    <Navbar />
    {children}
    <Footer />
  </>
);

const App = () => {
  return (
   <CartProvider>
    <Router>
      <Routes>
        {/* Halaman Login Admin (Tanpa Layout) */}
        <Route path="/login" element={<LoginPage />} />
        {/* Alias lama agar tautan /Admin yang sudah beredar tetap berfungsi */}
        {/* caseSensitive penting: React Router mencocokkan path secara
            case-insensitive, sehingga alias huruf kapital jika tanpa ini akan
            menangkap rute lowercase dan memicu loop redirect. */}
        <Route path="/Admin" caseSensitive element={<Navigate to="/login" replace />} />
        <Route path="/Dashboard" caseSensitive element={<Navigate to="/dashboard" replace />} />
        <Route path="/kelola-Produk" caseSensitive element={<Navigate to="/kelola-produk" replace />} />

        {/* Halaman Admin (Menggunakan AdminLayout + proteksi token) */}
        <Route path="/dashboard" element={<ProtectedRoute><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>} />
        <Route path="/kelola-home" element={<ProtectedRoute><AdminLayout><KelolaHome /></AdminLayout></ProtectedRoute>} />
        <Route path="/kelola-produk" element={<ProtectedRoute><AdminLayout><KelolaProduk /></AdminLayout></ProtectedRoute>} />
        <Route path="/kelola-services" element={<ProtectedRoute><AdminLayout><ManageServices /></AdminLayout></ProtectedRoute>} />
        <Route path="/kelola-about" element={<ProtectedRoute><AdminLayout><AboutAdmin /></AdminLayout></ProtectedRoute>} />

        {/* Halaman User (Menggunakan Layout User) */}
        <Route path="/" element={<UserPages><Home /></UserPages>} />
        <Route path="/about" element={<UserPages><About /></UserPages>} />
        <Route path="/services" element={<UserPages><Services /></UserPages>} />
        <Route path="/contact" element={<UserPages><Contact /></UserPages>} />
        <Route path="/katalog" element={<UserPages><Katalog /></UserPages>} />
        <Route path="/product/:id" element={<UserPages><ProductDetail /></UserPages>} />
        <Route path="/cart" element={<UserPages><CartPage /></UserPages>} />

        {/* Fallback untuk URL yang tidak dikenal */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
    </CartProvider> 
  );
};

export default App;
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { CatalogProvider } from './context/CatalogContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CategoriesPage from './pages/CategoriesPage';
import ContactPage from './pages/ContactPage';
import AuthPage from './pages/AuthPage';
import CartPage from './pages/CartPage';
import AdminErpPage from './pages/AdminErpPage';
import './App.css';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <CatalogProvider>
            <CartProvider>
              <BrowserRouter>
                <ScrollToTop />
                <div className="app-shell">
                  <Navbar />
                  <main className="app-main">
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/products" element={<ProductsPage />} />
                      <Route path="/products/:id" element={<ProductDetailsPage />} />
                      <Route path="/categories" element={<CategoriesPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="/auth" element={<AuthPage />} />
                      <Route path="/cart" element={<CartPage />} />
                      <Route path="/admin" element={<AdminErpPage />} />
                      <Route path="*" element={<HomePage />} />
                    </Routes>
                  </main>
                  <Footer />
                  <CartDrawer />
                </div>
              </BrowserRouter>
            </CartProvider>
          </CatalogProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

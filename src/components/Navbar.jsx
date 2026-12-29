import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Languages, LayoutDashboard, Menu, Moon, ShoppingCart, Sun, User, X, LogOut } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, openDrawer } = useCart();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 18);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleNavClick = (path, sectionId) => {
    setMobileOpen(false);
    if (location.pathname === '/' && sectionId) {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(path);
  };

  return (
    <header className={`navbar-wrapper no-print ${isScrolled ? 'navbar-wrapper--scrolled' : ''}`}>
      <div className="container navbar">
        <BrandLogo />

        <nav className="navbar__links" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            {t('nav.home')}
          </NavLink>
          <NavLink
            to="/products"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            {t('nav.products')}
          </NavLink>
          <NavLink
            to="/categories"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            {t('nav.categories')}
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            {t('nav.about')}
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            {t('nav.contact')}
          </NavLink>
        </nav>

        <div className="navbar__actions">
          <div className="lang-switch" role="group" aria-label="Language switcher">
            <Languages size={15} className="lang-switch__icon" />
            <button
              type="button"
              className={`lang-switch__btn ${language === 'en' ? 'lang-switch__btn--active' : ''}`}
              onClick={() => setLanguage('en')}
            >
              EN
            </button>
            <button
              type="button"
              className={`lang-switch__btn ${language === 'ta' ? 'lang-switch__btn--active' : ''}`}
              onClick={() => setLanguage('ta')}
            >
              தமிழ்
            </button>
          </div>

          <button
            type="button"
            className="navbar__theme-btn"
            onClick={toggleTheme}
            title={theme === 'light' ? t('nav.darkMode') : t('nav.lightMode')}
            aria-label={theme === 'light' ? t('nav.darkMode') : t('nav.lightMode')}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {user?.role === 'admin' && (
            <Link to="/admin" className="btn btn--primary navbar__erp-btn">
              <LayoutDashboard size={15} />
              <span>Admin ERP</span>
            </Link>
          )}

          {user ? (
            <div className="navbar__user-pill">
              <Link to="/auth" className="navbar__user-link" title={`${user.name}`}>
                <User size={16} />
                <span className="navbar__user-name">{user.name}</span>
              </Link>
              <button
                type="button"
                className="navbar__logout-btn"
                onClick={logout}
                title={t('nav.signOut')}
                aria-label={t('nav.signOut')}
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn btn--outline-sm navbar__auth-btn">
              <User size={16} />
              <span>{t('nav.loginRegister')}</span>
            </Link>
          )}

          <button
            type="button"
            className="navbar__cart-btn"
            onClick={openDrawer}
            aria-label={`Open shopping cart with ${totalItems} items`}
          >
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span className="navbar__cart-badge">{totalItems}</span>
            )}
          </button>

          <button
            type="button"
            className="navbar__mobile-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <div className={`mobile-nav ${mobileOpen ? 'mobile-nav--open' : ''}`}>
        <div className="mobile-nav__inner">
          <button
            type="button"
            className="mobile-nav__link"
            onClick={() => handleNavClick('/', 'hero')}
          >
            {t('nav.home')}
          </button>
          <button
            type="button"
            className="mobile-nav__link"
            onClick={() => handleNavClick('/products')}
          >
            {t('nav.products')}
          </button>
          <button
            type="button"
            className="mobile-nav__link"
            onClick={() => handleNavClick('/categories')}
          >
            {t('nav.categories')}
          </button>
          <button
            type="button"
            className="mobile-nav__link"
            onClick={() => handleNavClick('/about')}
          >
            {t('nav.about')}
          </button>
          <button
            type="button"
            className="mobile-nav__link"
            onClick={() => handleNavClick('/contact')}
          >
            {t('nav.contact')}
          </button>

          <div className="mobile-nav__lang-row">
            <button
              type="button"
              className={`lang-switch__btn ${language === 'en' ? 'lang-switch__btn--active' : ''}`}
              onClick={() => setLanguage('en')}
            >
              English
            </button>
            <button
              type="button"
              className={`lang-switch__btn ${language === 'ta' ? 'lang-switch__btn--active' : ''}`}
              onClick={() => setLanguage('ta')}
            >
              தமிழ்
            </button>
            <button
              type="button"
              className="lang-switch__btn mobile-nav__theme-btn"
              onClick={toggleTheme}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              <span>{theme === 'light' ? t('nav.darkMode') : t('nav.lightMode')}</span>
            </button>
          </div>

          <div className="mobile-nav__footer">
            {user?.role === 'admin' && (
              <Link to="/admin" className="btn btn--primary full-width">
                <LayoutDashboard size={17} />
                Admin Billing ERP
              </Link>
            )}
            {user ? (
              <button
                type="button"
                className="btn btn--outline full-width"
                onClick={logout}
              >
                <LogOut size={17} />
                {t('nav.signOut')} ({user.name})
              </button>
            ) : (
              <Link to="/auth" className="btn btn--primary full-width">
                <User size={17} />
                {t('nav.loginRegister')}
              </Link>
            )}
            <Link to="/cart" className="btn btn--outline full-width">
              <ShoppingCart size={17} />
              {t('nav.viewCart')} ({totalItems})
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

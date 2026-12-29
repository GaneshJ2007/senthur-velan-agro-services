import { Link } from 'react-router-dom';
import {
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { SHOP_INFO } from '../data/mockProducts';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeCategory } from '../data/translations';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { user } = useAuth();
  const { categories } = useCatalog();
  const { language, t } = useLanguage();

  return (
    <footer className="footer no-print">
      <div className="container footer__main">
        {/* Brand Column */}
        <div className="footer__brand-col">
          <BrandLogo variant="dark" />
          <p className="footer__desc">{t('footer.desc')}</p>

          <div className="footer__socials" aria-label="Social Media Links">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="footer__social-link"
            >
              <Facebook size={18} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="footer__social-link"
            >
              <Instagram size={18} />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="footer__social-link"
            >
              <Youtube size={18} />
            </a>
            <a
              href={`https://wa.me/${SHOP_INFO.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="footer__social-link"
            >
              <MessageCircle size={18} />
            </a>
          </div>
        </div>

        {/* Quick Navigation */}
        <div className="footer__col">
          <h4 className="footer__heading">{t('footer.quickLinks')}</h4>
          <ul className="footer__list">
            <li>
              <Link to="/">{t('nav.home')}</Link>
            </li>
            <li>
              <Link to="/products">{t('nav.products')}</Link>
            </li>
            <li>
              <Link to="/categories">{t('nav.categories')}</Link>
            </li>
            <li>
              <Link to="/about">{t('nav.about')}</Link>
            </li>
            <li>
              <Link to="/contact">{t('nav.contact')}</Link>
            </li>
            <li>
              <Link to="/auth">
                {user ? `${t('footer.account')} (${user.name})` : t('nav.loginRegister')}
              </Link>
            </li>
          </ul>
        </div>

        {/* Product Categories */}
        <div className="footer__col">
          <h4 className="footer__heading">{t('footer.categoriesTitle')}</h4>
          <ul className="footer__list">
            {categories.map((rawCat) => {
              const cat = localizeCategory(rawCat, language);
              return (
                <li key={cat.id}>
                  <Link to={`/products?category=${cat.slug}`}>{cat.name}</Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Contact Details */}
        <div className="footer__col">
          <h4 className="footer__heading">{t('footer.contactTitle')}</h4>
          <ul className="footer__contact-list">
            <li>
              <MapPin size={17} />
              <span>{SHOP_INFO.address}</span>
            </li>
            <li>
              <Phone size={17} />
              <span>
                <a href={`tel:${SHOP_INFO.phone.replace(/\s+/g, '')}`}>
                  {SHOP_INFO.phone}
                </a>
                {SHOP_INFO.altPhone && (
                  <>
                    {' / '}
                    <a href={`tel:${SHOP_INFO.altPhone.replace(/\s+/g, '')}`}>
                      {SHOP_INFO.altPhone}
                    </a>
                  </>
                )}
              </span>
            </li>
            <li>
              <Mail size={17} />
              <a href={`mailto:${SHOP_INFO.email}`}>{SHOP_INFO.email}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>
            &copy; {currentYear} {t('brand.fullName')}. {t('footer.rights')}
          </p>
          <p className="footer__bottom-note">{t('footer.bottomNote')}</p>
        </div>
      </div>
    </footer>
  );
}

import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck } from 'lucide-react';
import ProductCard from './ProductCard';
import { useLanguage } from '../context/LanguageContext';

export default function FeaturedProducts({ products = [], isLoading = false }) {
  const { t } = useLanguage();

  return (
    <section id="featured-products" className="section">
      <div className="container">
        <div className="section-header section-header--split">
          <div>
            <span className="section-eyebrow">
              <PackageCheck size={15} />
              {t('featuredSection.eyebrow')}
            </span>
            <h2 className="section-title">{t('featuredSection.title')}</h2>
            <p className="section-subtitle">{t('featuredSection.subtitle')}</p>
          </div>
          <Link to="/products" className="btn btn--outline">
            <span>{t('featuredSection.viewAll')}</span>
            <ArrowRight size={17} />
          </Link>
        </div>

        {isLoading ? (
          <div className="products-grid">
            {[1, 2, 3, 4].map((skeleton) => (
              <div key={skeleton} className="product-card product-card--skeleton" />
            ))}
          </div>
        ) : (
          <div className="products-grid">
            {products.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="section-footer-cta">
          <Link to="/products" className="btn btn--primary btn--lg">
            <span>{t('featuredSection.viewAll')}</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}

import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, ShoppingCart, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeProduct } from '../data/translations';

export default function ProductCard({ product: rawProduct }) {
  const { addToCart } = useCart();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const product = localizeProduct(rawProduct, language);
  const isOutOfStock = Number(rawProduct.stockCount) <= 0;
  const isLowStock = !isOutOfStock && rawProduct.availability.toLowerCase().includes('low');

  const openProductDetails = () => {
    navigate(`/products/${product.id}`);
  };

  const handleCardKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openProductDetails();
    }
  };

  return (
    <article
      className="product-card"
      onClick={openProductDetails}
      onKeyDown={handleCardKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`${product.name} - ${t('productCard.viewDetails')}`}
    >
      <div className="product-card__media">
        <img
          src={product.image}
          alt={product.name}
          className="product-card__image"
          loading="lazy"
        />
        <span
          className={`product-card__status ${
            isOutOfStock
              ? 'product-card__status--out'
              : isLowStock
              ? 'product-card__status--low'
              : 'product-card__status--in'
          }`}
        >
          {isOutOfStock || isLowStock ? (
            <AlertCircle size={13} />
          ) : (
            <CheckCircle2 size={13} />
          )}
          {isOutOfStock
            ? 'Out of Stock'
            : isLowStock
            ? t('productCard.lowStock')
            : t('productCard.inStock')}
        </span>
      </div>

      <div className="product-card__body">
        <span className="product-card__category">{product.category}</span>
        <h3 className="product-card__title">
          <Link
            to={`/products/${product.id}`}
            onClick={(e) => e.stopPropagation()}
          >
            {product.name}
          </Link>
        </h3>

        <div className="product-card__meta">
          <div className="product-card__price-wrap">
            <span className="product-card__price">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <span className="product-card__unit">/ {product.unit}</span>
          </div>
          {product.npkRatio && (
            <span className="product-card__npk">{product.npkRatio}</span>
          )}
        </div>

        <div className="product-card__actions">
          <Link
            to={`/products/${product.id}`}
            className="btn btn--outline-card"
            onClick={(e) => e.stopPropagation()}
          >
            <Eye size={14} />
            <span>{t('productCard.viewDetails')}</span>
          </Link>
          <button
            type="button"
            className="btn btn--primary-card"
            disabled={isOutOfStock}
            onClick={(e) => {
              e.stopPropagation();
              if (!isOutOfStock) addToCart(rawProduct, 1);
            }}
          >
            <ShoppingCart size={14} />
            <span>{isOutOfStock ? 'Out of Stock' : t('productCard.addToCart')}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

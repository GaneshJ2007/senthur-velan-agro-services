import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Leaf,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Sprout,
} from 'lucide-react';
import { getAllProducts, getProductById } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeProduct } from '../data/translations';
import ProductCard from '../components/ProductCard';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { language, t } = useLanguage();
  const [rawProduct, setRawProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setQuantity(1);

    getProductById(id).then(async (res) => {
      if (!isMounted) return;
      setRawProduct(res.data);
      if (res.data) {
        const allRes = await getAllProducts();
        if (isMounted) {
          setRelated(
            allRes.data
              .filter((p) => p.id !== res.data.id)
              .slice(0, 4)
          );
        }
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container page-content">
        <div className="detail-skeleton" />
      </div>
    );
  }

  if (!rawProduct) {
    return (
      <div className="container page-content empty-state">
        <h2>{t('productDetail.notFoundTitle')}</h2>
        <p>{t('productDetail.notFoundDesc')}</p>
        <Link to="/products" className="btn btn--primary">
          {t('productDetail.backToAll')}
        </Link>
      </div>
    );
  }

  const product = localizeProduct(rawProduct, language);
  const isLowStock = rawProduct.availability.toLowerCase().includes('low');

  return (
    <section className="page-section">
      <div className="container page-content">
        <Link to="/products" className="back-link">
          <ArrowLeft size={16} />
          <span>{t('productDetail.backToProducts')}</span>
        </Link>

        <div className="product-detail">
          <div className="product-detail__media">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="product-detail__info">
            <div className="product-detail__badges">
              <span className="detail-badge detail-badge--cat">{product.category}</span>
              <span className="detail-badge detail-badge--stock">
                <CheckCircle2 size={14} />
                {isLowStock ? t('productCard.lowStock') : t('productCard.inStock')}
              </span>
            </div>

            <h1 className="product-detail__title">{product.name}</h1>
            <p className="product-detail__sku">SKU: {product.sku}</p>

            <div className="product-detail__price-box">
              <span className="product-detail__price">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              <span className="product-detail__unit">
                {t('productDetail.per')} {product.unit}
              </span>
            </div>

            <p className="product-detail__desc">{product.description}</p>

            <div className="product-detail__specs">
              <div className="spec-item">
                <Leaf size={18} />
                <div>
                  <span>{t('productDetail.nutrientGrade')}</span>
                  <strong>{product.npkRatio}</strong>
                </div>
              </div>
              <div className="spec-item">
                <Sprout size={18} />
                <div>
                  <span>{t('productDetail.recommendedCrops')}</span>
                  <strong>{product.cropSuitability}</strong>
                </div>
              </div>
              <div className="spec-item">
                <Package size={18} />
                <div>
                  <span>{t('productDetail.recommendedDosage')}</span>
                  <strong>{product.dosage}</strong>
                </div>
              </div>
            </div>

            {product.benefits && (
              <div className="product-detail__benefits">
                <h3>{t('productDetail.keyBenefits')}</h3>
                <ul>
                  {product.benefits.map((b, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={16} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="product-detail__purchase">
              <div className="qty-stepper qty-stepper--lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn--primary btn--lg"
                onClick={() => addToCart(rawProduct, quantity)}
              >
                <ShoppingCart size={18} />
                <span>{t('productCard.addToCart')}</span>
              </button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="related-section">
            <h2 className="section-title">{t('productDetail.relatedTitle')}</h2>
            <div className="products-grid">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

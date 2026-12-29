import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { SHOP_INFO } from '../data/mockProducts';
import { localizeProduct } from '../data/translations';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleRequestOrder = () => {
    if (!user) return;
    setOrderPlaced(true);
    clearCart();
  };

  const whatsappSummaryUrl = `https://wa.me/${
    SHOP_INFO.whatsappNumber
  }?text=${encodeURIComponent(
    `Hello ${SHOP_INFO.name},\nCustomer: ${user?.name || 'Guest'} (${
      user?.email || ''
    })\nI would like to order:\n${items
      .map(
        (i) =>
          `- ${i.name} (${i.unit}) x ${i.quantity} = ₹${(
            i.price * i.quantity
          ).toLocaleString('en-IN')}`
      )
      .join('\n')}\nEstimated Total: ₹${subtotal.toLocaleString('en-IN')}`
  )}`;

  return (
    <section className="page-section">
      <div className="page-banner">
        <div className="container">
          <span className="section-eyebrow section-eyebrow--light">
            <ShoppingBag size={15} />
            {t('cart.bannerEyebrow')}
          </span>
          <h1 className="page-banner__title">{t('cart.bannerTitle')}</h1>
          <p className="page-banner__subtitle">{t('cart.bannerSubtitle')}</p>
        </div>
      </div>

      <div className="container page-content">
        {orderPlaced ? (
          <div className="empty-state">
            <CheckCircle2 size={52} className="text-leaf" />
            <h2>{t('cart.orderSuccessTitle')}</h2>
            <p>{t('cart.orderSuccessDesc')}</p>
            <Link to="/products" className="btn btn--primary">
              {t('cart.continueBrowsing')}
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <ShoppingBag size={52} strokeWidth={1.5} />
            <h2>{t('cart.emptyPageTitle')}</h2>
            <p>{t('cart.emptyPageDesc')}</p>
            <Link to="/products" className="btn btn--primary">
              {t('cart.exploreBtn')}
            </Link>
          </div>
        ) : (
          <div className="cart-page-grid">
            <div className="cart-items-list">
              {items.map((rawItem) => {
                const item = localizeProduct(rawItem, language);
                return (
                  <div key={item.id} className="cart-row">
                    <img src={item.image} alt={item.name} className="cart-row__img" />
                    <div className="cart-row__info">
                      <span className="cart-row__cat">{item.category}</span>
                      <h3>{item.name}</h3>
                      <p>
                        ₹{item.price.toLocaleString('en-IN')} / {item.unit}
                      </p>
                    </div>
                    <div className="qty-stepper">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="cart-row__total">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                    <button
                      type="button"
                      className="cart-drawer__remove"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="cart-summary-card">
              <h3>{t('cart.estimateTitle')}</h3>
              <div className="cart-summary-row">
                <span>{t('cart.itemsSubtotal')}</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="cart-summary-row">
                <span>{t('cart.transportLabel')}</span>
                <span>{t('cart.transportValue')}</span>
              </div>
              <div className="cart-summary-total">
                <span>{t('cart.estimatedTotal')}</span>
                <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
              </div>

              {user ? (
                <>
                  <button
                    type="button"
                    className="btn btn--primary btn--lg full-width"
                    onClick={handleRequestOrder}
                  >
                    {t('cart.placeOrderBtn')}
                  </button>

                  <a
                    href={whatsappSummaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--whatsapp full-width"
                  >
                    <MessageCircle size={18} />
                    <span>{t('cart.whatsappOrderBtn')}</span>
                  </a>
                </>
              ) : (
                <div className="cart-login-gate">
                  <div className="cart-login-gate__notice">
                    <Lock size={18} />
                    <span>
                      <strong>{t('cart.loginNoticeBold')}</strong>{' '}
                      {t('cart.loginNoticeText')}
                    </span>
                  </div>
                  <Link
                    to="/auth?redirect=/cart&reason=order"
                    className="btn btn--primary btn--lg full-width"
                  >
                    <Lock size={17} />
                    <span>{t('cart.loginRegisterToPurchase')}</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

import { Link } from 'react-router-dom';
import { Lock, Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeProduct } from '../data/translations';

export default function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    toastMessage,
  } = useCart();
  const { user } = useAuth();
  const { language, t } = useLanguage();

  return (
    <>
      {/* Live Toast Feedback */}
      {toastMessage && (
        <div className="cart-toast" role="status" aria-live="polite">
          <ShoppingBag size={17} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Backdrop */}
      <div
        className={`cart-drawer-backdrop ${
          isDrawerOpen ? 'cart-drawer-backdrop--open' : ''
        }`}
        onClick={closeDrawer}
        aria-hidden={!isDrawerOpen}
      />

      {/* Slide-over Panel */}
      <aside
        className={`cart-drawer ${isDrawerOpen ? 'cart-drawer--open' : ''}`}
        aria-label="Shopping Cart"
      >
        <div className="cart-drawer__header">
          <div className="cart-drawer__title-wrap">
            <ShoppingBag size={20} />
            <h3>
              {t('cart.yourCart')} ({totalItems})
            </h3>
          </div>
          <button
            type="button"
            className="cart-drawer__close"
            onClick={closeDrawer}
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        <div className="cart-drawer__body">
          {items.length === 0 ? (
            <div className="cart-drawer__empty">
              <ShoppingBag size={44} strokeWidth={1.5} />
              <h4>{t('cart.emptyTitle')}</h4>
              <p>{t('cart.emptyDesc')}</p>
              <Link to="/products" onClick={closeDrawer} className="btn btn--primary">
                {t('cart.browseBtn')}
              </Link>
            </div>
          ) : (
            <ul className="cart-drawer__list">
              {items.map((rawItem) => {
                const item = localizeProduct(rawItem, language);
                return (
                  <li key={item.id} className="cart-drawer__item">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="cart-drawer__item-img"
                    />
                    <div className="cart-drawer__item-info">
                      <span className="cart-drawer__item-cat">{item.category}</span>
                      <h4 className="cart-drawer__item-name">{item.name}</h4>
                      <div className="cart-drawer__item-price">
                        ₹{item.price.toLocaleString('en-IN')} / {item.unit}
                      </div>
                      <div className="cart-drawer__item-controls">
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="cart-drawer__remove"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer__footer">
            <div className="cart-drawer__subtotal">
              <span>{t('cart.subtotal')}</span>
              <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
            </div>
            {user ? (
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="btn btn--primary full-width"
              >
                <span>{t('cart.viewFullAndPurchase')}</span>
                <ArrowRight size={17} />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth?redirect=/cart&reason=order"
                  onClick={closeDrawer}
                  className="btn btn--primary full-width"
                >
                  <Lock size={16} />
                  <span>{t('cart.loginToPurchaseBtn')}</span>
                </Link>
                <Link
                  to="/cart"
                  onClick={closeDrawer}
                  className="btn btn--outline full-width"
                >
                  <span>{t('cart.reviewCartItems')}</span>
                </Link>
              </>
            )}
          </div>
        )}
      </aside>
    </>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import '../styles/Erp.css';

export default function AdminErpPage() {
  const { user } = useAuth();
  const { refreshCatalog } = useCatalog();

  const [erpStatus, setErpStatus] = useState('checking'); // 'checking' | 'online' | 'offline'

  const checkErpHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard', { headers: { Accept: 'application/json' } });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        setErpStatus('online');
        refreshCatalog();
        return true;
      }
    } catch {
      // ERP server is not reachable yet
    }
    setErpStatus('offline');
    return false;
  }, [refreshCatalog]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    checkErpHealth();
  }, [user, checkErpHealth]);

  useEffect(() => {
    if (user?.role !== 'admin' || erpStatus !== 'offline') return undefined;
    const timer = setInterval(() => {
      checkErpHealth();
    }, 1500);
    return () => clearInterval(timer);
  }, [user, erpStatus, checkErpHealth]);

  if (!user || user.role !== 'admin') {
    return (
      <section className="page-section">
        <div className="container page-content">
          <div className="empty-state">
            <Lock size={52} strokeWidth={1.5} className="text-leaf" />
            <h2>Admin ERP Access Required</h2>
            <p>
              This Billing &amp; Stock ERP module is restricted to the shop
              administrator. Please sign in with your administrator account to
              continue.
            </p>
            <div className="empty-state__actions">
              <Link
                to="/auth?redirect=/admin&reason=admin"
                className="btn btn--primary"
              >
                <ShieldCheck size={17} />
                <span>Sign In as Admin</span>
              </Link>
              <Link to="/" className="btn btn--outline">
                Back to Storefront
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section erp-page erp-page--embed">
      <div className="erp-header-bar erp-header-bar--compact no-print">
        <div className="container erp-header-bar__inner">
          <div>
            <span className="section-eyebrow section-eyebrow--light">
              <ShieldCheck size={15} />
              Admin Billing ERP (SQLite)
            </span>
            <h1 className="erp-header-bar__title">
              Senthur Velan Agro — Billing &amp; Inventory ERP
            </h1>
            <p className="erp-header-bar__sub">
              Signed in as <strong>{user.email}</strong> • Products, stock, and
              prices added or updated here automatically sync with the Online
              Sales Website.
            </p>
          </div>
        </div>
      </div>

      {erpStatus === 'offline' ? (
        <div className="container erp-container">
          <div className="empty-state">
            <AlertTriangle size={48} strokeWidth={1.6} className="text-leaf" />
            <h2>Starting ERP Backend Server...</h2>
            <p>
              If the ERP does not appear automatically in a few seconds, restart
              your terminal with <code>npm run dev</code> so the SQLite billing
              server on port <code>3456</code> starts.
            </p>
            <div className="empty-state__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={checkErpHealth}
              >
                <RefreshCw size={16} />
                <span>Retry Connection</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="erp-iframe-wrap">
          <iframe
            src="/erp/"
            title="Senthur Velan Agro Services — Billing & Inventory ERP"
            className="erp-iframe"
          />
        </div>
      )}
    </section>
  );
}

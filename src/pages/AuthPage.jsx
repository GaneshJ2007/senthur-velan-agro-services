import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Info, LayoutDashboard, Lock, LogOut, Mail, Phone, ShieldCheck, Sprout, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/';
  const reason = searchParams.get('reason');
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user, login, register, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password.trim()) {
      setError(t('auth.errEmailPass'));
      return;
    }
    if (mode === 'register' && !form.name.trim()) {
      setError(t('auth.errName'));
      return;
    }

    setLoading(true);
    try {
      let res;
      if (mode === 'login') {
        res = await login({ email: form.email, password: form.password });
      } else {
        res = await register(form);
      }
      if (res?.user?.role === 'admin' && !searchParams.get('redirect')) {
        navigate('/admin');
      } else {
        navigate(redirectPath);
      }
    } catch (err) {
      setError(err?.message || t('auth.errFailed'));
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <section className="page-section auth-page">
        <div className="container auth-container">
          <div className="auth-card">
            <div className="auth-card__header">
              <div className="auth-card__icon">
                <CheckCircle2 size={28} />
              </div>
              <h1>
                {t('auth.welcomeUser')}, {user.name}
              </h1>
              <p>{t('auth.signedInDesc')}</p>
            </div>

            <div className="auth-account-details">
              <div className="auth-account-row">
                <User size={16} />
                <span>{user.name}</span>
              </div>
              <div className="auth-account-row">
                <Mail size={16} />
                <span>{user.email}</span>
              </div>
              {user.phone && (
                <div className="auth-account-row">
                  <Phone size={16} />
                  <span>{user.phone}</span>
                </div>
              )}
            </div>

            <div className="auth-account-actions">
              {user.role === 'admin' && (
                <Link to="/admin" className="btn btn--primary full-width">
                  <LayoutDashboard size={17} />
                  <span>Open Billing ERP Dashboard</span>
                </Link>
              )}
              <Link to="/" className={`btn ${user.role === 'admin' ? 'btn--outline' : 'btn--primary'} full-width`}>
                {t('auth.goHome')}
              </Link>
              <Link to="/products" className="btn btn--outline full-width">
                {t('auth.browseFertilizers')}
              </Link>
              <button
                type="button"
                className="btn btn--outline full-width"
                onClick={logout}
              >
                <LogOut size={16} />
                <span>{t('auth.logout')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section auth-page">
      <div className="container auth-container">
        <div className="auth-card">
          <div className="auth-card__header">
            <div className="auth-card__icon">
              <Sprout size={26} />
            </div>
            <h1>
              {mode === 'login' ? t('auth.welcomeBack') : t('auth.createAccount')}
            </h1>
            <p>
              {mode === 'login'
                ? t('auth.loginSubtitle')
                : t('auth.registerSubtitle')}
            </p>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'auth-tab--active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              {t('auth.loginTab')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'auth-tab--active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              {t('auth.registerTab')}
            </button>
          </div>

          {reason === 'order' && (
            <div className="form-alert form-alert--success">
              <Info size={18} />
              <span>
                <strong>{t('auth.orderNoticeBold')}</strong>{' '}
                {t('auth.orderNoticeText')}
              </span>
            </div>
          )}

          {reason === 'admin' && (
            <div className="form-alert form-alert--success">
              <ShieldCheck size={18} />
              <span>
                <strong>Admin ERP Login:</strong> Please sign in with your
                administrator credentials to open Billing &amp; Stock ERP.
              </span>
            </div>
          )}

          {error && <div className="form-alert form-alert--error">{error}</div>}

          <form onSubmit={handleSubmit} className="contact-form">
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label htmlFor="auth-name">{t('auth.fullName')}</label>
                  <div className="input-with-icon">
                    <User size={17} />
                    <input
                      id="auth-name"
                      type="text"
                      name="name"
                      placeholder={t('auth.enterName')}
                      value={form.name}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="auth-phone">{t('auth.mobileNumber')}</label>
                  <div className="input-with-icon">
                    <Phone size={17} />
                    <input
                      id="auth-phone"
                      type="tel"
                      name="phone"
                      placeholder="+91 80726 00642"
                      value={form.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="auth-email">
                {mode === 'login' ? t('auth.loginIdentifierLabel') : t('auth.emailLabel')}
              </label>
              <div className="input-with-icon">
                <Mail size={17} />
                <input
                  id="auth-email"
                  type={mode === 'login' ? 'text' : 'email'}
                  name="email"
                  placeholder={
                    mode === 'login' ? 'admin or farmer@example.com' : 'farmer@example.com'
                  }
                  value={form.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="auth-password">{t('auth.passwordLabel')}</label>
              <div className="input-with-icon">
                <Lock size={17} />
                <input
                  id="auth-password"
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--lg full-width"
              disabled={loading}
            >
              {loading
                ? t('auth.pleaseWait')
                : mode === 'login'
                ? t('auth.loginBtn')
                : t('auth.registerBtn')}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

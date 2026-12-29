import { Link } from 'react-router-dom';
import { ArrowRight, PhoneCall, ShieldCheck, Sprout, Truck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function HeroSection() {
  const { t } = useLanguage();

  const scrollToContact = () => {
    const contactEl = document.getElementById('contact-section');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="hero" className="hero">
      <div
        className="hero__bg"
        style={{ backgroundImage: "url('/images/hero-farm.jpg')" }}
        role="img"
        aria-label="Lush green agricultural farm fields at sunrise"
      />
      <div className="hero__overlay" />

      <div className="container hero__content">
        <div className="hero__badge">
          <Sprout size={16} />
          <span>{t('hero.badge')}</span>
        </div>

        <h1 className="hero__title">{t('hero.title')}</h1>

        <p className="hero__description">{t('hero.description')}</p>

        <div className="hero__actions">
          <Link to="/products" className="btn btn--hero-primary">
            <span>{t('hero.exploreBtn')}</span>
            <ArrowRight size={18} />
          </Link>
          <button
            type="button"
            onClick={scrollToContact}
            className="btn btn--hero-secondary"
          >
            <PhoneCall size={18} />
            <span>{t('hero.contactBtn')}</span>
          </button>
        </div>

        <div className="hero__highlights">
          <div className="hero__highlight-item">
            <ShieldCheck size={20} className="hero__highlight-icon" />
            <div>
              <strong>{t('hero.highlight1Title')}</strong>
              <span>{t('hero.highlight1Sub')}</span>
            </div>
          </div>
          <div className="hero__highlight-item">
            <Sprout size={20} className="hero__highlight-icon" />
            <div>
              <strong>{t('hero.highlight2Title')}</strong>
              <span>{t('hero.highlight2Sub')}</span>
            </div>
          </div>
          <div className="hero__highlight-item">
            <Truck size={20} className="hero__highlight-icon" />
            <div>
              <strong>{t('hero.highlight3Title')}</strong>
              <span>{t('hero.highlight3Sub')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

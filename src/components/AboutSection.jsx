import { Link } from 'react-router-dom';
import { ArrowRight, Award, CheckCircle2, Store } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function AboutSection() {
  const { t } = useLanguage();

  return (
    <section id="about-section" className="section section--tinted">
      <div className="container">
        <div className="about-grid">
          <div className="about-media">
            <div className="about-media__frame">
              <img
                src="/images/about-shop.jpg"
                alt={`${t('brand.fullName')} agricultural store and fertilizer depot`}
                className="about-media__img"
                loading="lazy"
              />
            </div>
            <div className="about-media__badge">
              <Award size={24} className="about-media__badge-icon" />
              <div>
                <strong>{t('aboutSection.badgeTitle')}</strong>
                <span>{t('aboutSection.badgeSub')}</span>
              </div>
            </div>
          </div>

          <div className="about-content">
            <span className="section-eyebrow">
              <Store size={15} />
              {t('aboutSection.eyebrow')}
            </span>

            <h2 className="section-title">{t('aboutSection.title')}</h2>

            <p className="about-content__lead">{t('aboutSection.lead')}</p>

            <p className="about-content__text">{t('aboutSection.body')}</p>

            <ul className="about-checklist">
              <li>
                <CheckCircle2 size={18} />
                <span>{t('aboutSection.check1')}</span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>{t('aboutSection.check2')}</span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>{t('aboutSection.check3')}</span>
              </li>
            </ul>

            <div className="about-content__actions">
              <Link to="/about" className="btn btn--primary">
                <span>{t('aboutSection.learnMore')}</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/contact" className="btn btn--outline">
                {t('aboutSection.visitStore')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

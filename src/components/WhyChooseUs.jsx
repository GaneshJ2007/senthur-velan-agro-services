import { BadgeIndianRupee, Headphones, ShieldCheck, Sprout, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const ICONS = [ShieldCheck, BadgeIndianRupee, Sprout, Headphones];

export default function WhyChooseUs() {
  const { t } = useLanguage();
  const items = t('whyUs.items');

  return (
    <section id="why-choose-us" className="section">
      <div className="container">
        <div className="section-header section-header--center">
          <span className="section-eyebrow">
            <Sparkles size={15} />
            {t('whyUs.eyebrow')}
          </span>
          <h2 className="section-title">{t('whyUs.title')}</h2>
          <p className="section-subtitle">{t('whyUs.subtitle')}</p>
        </div>

        <div className="features-grid">
          {items.map((feature, index) => {
            const IconComponent = ICONS[index] || ShieldCheck;
            return (
              <article key={feature.title} className="feature-card">
                <div className="feature-card__top">
                  <div className="feature-card__icon-wrap">
                    <IconComponent size={26} />
                  </div>
                  <span className="feature-card__num">0{index + 1}</span>
                </div>
                <h3 className="feature-card__title">{feature.title}</h3>
                <p className="feature-card__desc">{feature.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

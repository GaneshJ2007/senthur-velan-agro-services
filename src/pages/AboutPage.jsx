import { Store } from 'lucide-react';
import AboutSection from '../components/AboutSection';
import WhyChooseUs from '../components/WhyChooseUs';
import { useLanguage } from '../context/LanguageContext';

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <section className="page-section">
      <div className="page-banner">
        <div className="container">
          <span className="section-eyebrow section-eyebrow--light">
            <Store size={15} />
            {t('aboutPage.eyebrow')}
          </span>
          <h1 className="page-banner__title">{t('brand.fullName')}</h1>
          <p className="page-banner__subtitle">{t('aboutPage.subtitle')}</p>
        </div>
      </div>

      <AboutSection />
      <WhyChooseUs />
    </section>
  );
}

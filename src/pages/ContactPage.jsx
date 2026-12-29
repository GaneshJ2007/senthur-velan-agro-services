import { Phone } from 'lucide-react';
import ContactSection from '../components/ContactSection';
import { useLanguage } from '../context/LanguageContext';

export default function ContactPage() {
  const { t } = useLanguage();

  return (
    <section className="page-section">
      <div className="page-banner">
        <div className="container">
          <span className="section-eyebrow section-eyebrow--light">
            <Phone size={15} />
            {t('contactPage.eyebrow')}
          </span>
          <h1 className="page-banner__title">{t('contactPage.title')}</h1>
          <p className="page-banner__subtitle">{t('contactPage.subtitle')}</p>
        </div>
      </div>

      <ContactSection />
    </section>
  );
}

import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Store,
} from 'lucide-react';
import { SHOP_INFO } from '../data/mockProducts';
import { submitContactEnquiry } from '../services/productService';
import { useLanguage } from '../context/LanguageContext';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  message: '',
};

export default function ContactSection() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { t } = useLanguage();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.message.trim()) {
      setError(t('contact.validationError'));
      return;
    }

    setSubmitting(true);
    try {
      await submitContactEnquiry(formData);
      setSubmitted(true);
      setFormData(INITIAL_FORM);
    } catch {
      setError(t('contact.submitError'));
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = `https://wa.me/${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent(
    'Hello Senthur Velan Agro Services, I would like to enquire about fertilizer availability and pricing.'
  )}`;

  const mapsUrl = SHOP_INFO.mapCoordinates.mapsUrl;
  const embedMapUrl = SHOP_INFO.mapCoordinates.embedUrl;

  return (
    <section id="contact-section" className="section section--tinted">
      <div className="container">
        <div className="section-header section-header--center">
          <span className="section-eyebrow">
            <Phone size={15} />
            {t('contact.eyebrow')}
          </span>
          <h2 className="section-title">{t('contact.title')}</h2>
          <p className="section-subtitle">{t('contact.subtitle')}</p>
        </div>

        <div className="contact-layout">
          {/* Left Column: Shop Info + WhatsApp + Map */}
          <div className="contact-info-col">
            <div className="contact-card">
              <div className="contact-card__shop-header">
                <div className="contact-card__shop-icon">
                  <Store size={24} />
                </div>
                <div>
                  <h3 className="contact-card__shop-name">{t('brand.fullName')}</h3>
                  <p className="contact-card__shop-sub">{t('brand.shortSub')}</p>
                </div>
              </div>

              <div className="contact-details-list">
                <div className="contact-detail-item">
                  <Phone size={19} className="contact-detail-item__icon" />
                  <div>
                    <span className="contact-detail-item__label">
                      {t('contact.phoneLabel')}
                    </span>
                    <div className="contact-detail-item__phones">
                      <a
                        href={`tel:${SHOP_INFO.phone.replace(/\s+/g, '')}`}
                        className="contact-detail-item__value"
                      >
                        {SHOP_INFO.phone}
                      </a>
                      {SHOP_INFO.altPhone && (
                        <>
                          <span>, </span>
                          <a
                            href={`tel:${SHOP_INFO.altPhone.replace(/\s+/g, '')}`}
                            className="contact-detail-item__value"
                          >
                            {SHOP_INFO.altPhone}
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="contact-detail-item">
                  <Mail size={19} className="contact-detail-item__icon" />
                  <div>
                    <span className="contact-detail-item__label">
                      {t('contact.emailLabel')}
                    </span>
                    <a
                      href={`mailto:${SHOP_INFO.email}`}
                      className="contact-detail-item__value"
                    >
                      {SHOP_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="contact-detail-item">
                  <MapPin size={19} className="contact-detail-item__icon" />
                  <div>
                    <span className="contact-detail-item__label">
                      {t('contact.addressLabel')}
                    </span>
                    <p className="contact-detail-item__value">{SHOP_INFO.address}</p>
                  </div>
                </div>

                <div className="contact-detail-item">
                  <Clock size={19} className="contact-detail-item__icon" />
                  <div>
                    <span className="contact-detail-item__label">
                      {t('contact.hoursLabel')}
                    </span>
                    <p className="contact-detail-item__value">
                      {t('contact.timings')}
                    </p>
                  </div>
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--whatsapp full-width"
              >
                <MessageCircle size={19} />
                <span>{t('contact.whatsappBtn')}</span>
              </a>
            </div>

            {/* Interactive Google Maps Location */}
            <div className="map-placeholder">
              <iframe
                title={`${SHOP_INFO.name} Location Map`}
                src={embedMapUrl}
                className="map-placeholder__iframe"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="map-placeholder__overlay">
                <div>
                  <span className="map-placeholder__badge">
                    {t('contact.mapBadge')} ({SHOP_INFO.mapCoordinates.dms})
                  </span>
                  <h4>{t('brand.fullName')}</h4>
                  <p>{t('contact.mapSub')}</p>
                </div>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--outline-sm"
                >
                  <span>{t('contact.openMap')}</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="contact-form-card">
            <h3 className="contact-form-card__title">{t('contact.formTitle')}</h3>
            <p className="contact-form-card__subtitle">{t('contact.formSubtitle')}</p>

            {submitted && (
              <div className="form-alert form-alert--success" role="status">
                <CheckCircle2 size={20} />
                <div>
                  <strong>{t('contact.successTitle')}</strong>
                  <p>{t('contact.successBody')}</p>
                </div>
              </div>
            )}

            {error && (
              <div className="form-alert form-alert--error" role="alert">
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="contact-form" noValidate>
              <div className="form-group">
                <label htmlFor="contact-name">{t('contact.nameLabel')}</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder={t('contact.namePlaceholder')}
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="contact-email">{t('contact.emailInputLabel')}</label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder={t('contact.emailPlaceholder')}
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="contact-phone">{t('contact.phoneInputLabel')}</label>
                  <input
                    id="contact-phone"
                    type="tel"
                    name="phone"
                    placeholder="+91 80726 00642"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="contact-message">{t('contact.messageLabel')}</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  placeholder={t('contact.messagePlaceholder')}
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn--primary btn--lg full-width"
                disabled={submitting}
              >
                <Send size={18} />
                <span>
                  {submitting ? t('contact.sendingBtn') : t('contact.submitBtn')}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

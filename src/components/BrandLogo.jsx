import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function BrandLogo({ variant = 'light', compact = false }) {
  const isDarkBg = variant === 'dark';
  const { t } = useLanguage();

  return (
    <Link
      to="/"
      className={`brand-logo ${isDarkBg ? 'brand-logo--dark-bg' : ''} ${
        compact ? 'brand-logo--compact' : ''
      }`}
      aria-label={`${t('brand.fullName')} Home`}
    >
      <span className="brand-logo__mark" aria-hidden="true">
        <svg
          width="38"
          height="38"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            width="40"
            height="40"
            rx="10"
            fill={isDarkBg ? '#2e7d32' : '#143d25'}
          />
          <path
            d="M20 31V17"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M20 21C14.5 21 11 17.2 11 12C16.2 12 20 15.4 20 21Z"
            fill="#66BB6A"
          />
          <path
            d="M20 18.5C20 13 23.8 9.5 29 9.5C29 14.8 25.5 18.5 20 18.5Z"
            fill="#A5D6A7"
          />
          <path
            d="M12.5 31H27.5"
            stroke="#C8E6C9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="brand-logo__text">
        <span className="brand-logo__title">{t('brand.title')}</span>
        <span className="brand-logo__subtitle">{t('brand.subtitle')}</span>
      </span>
    </Link>
  );
}

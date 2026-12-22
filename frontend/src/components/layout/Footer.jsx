import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import styles from './Footer.module.css';

const SOCIAL_LINKS = [
  {
    key: 'whatsapp',
    labelAr: 'واتساب',
    labelEn: 'WhatsApp',
    href: 'https://wa.me/',
    color: '#25D366',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.1.55 4.15 1.59 5.96L0 24l6.26-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.41ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.88 9.88 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.85-9.91 9.85Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
      </svg>
    ),
  },
  {
    key: 'facebook',
    labelAr: 'فيسبوك',
    labelEn: 'Facebook',
    href: 'https://facebook.com/',
    color: '#1877F2',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.32l-.53 3.49h-2.79V24C19.61 23.1 24 18.1 24 12.07Z" />
      </svg>
    ),
  },
  {
    key: 'instagram',
    labelAr: 'إنستغرام',
    labelEn: 'Instagram',
    href: 'https://instagram.com/',
    color: '#E4405F',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.31-1.46.72-2.12 1.39A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.39 2.12.66.67 1.33 1.08 2.12 1.39.76.3 1.64.5 2.91.56 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.12-1.39 5.88 5.88 0 0 0 1.39-2.12c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.39-2.12A5.88 5.88 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32Zm0 10.16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm7.85-10.41a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0Z" />
      </svg>
    ),
  },
  {
    key: 'snapchat',
    labelAr: 'سناب شات',
    labelEn: 'Snapchat',
    href: 'https://snapchat.com/',
    color: '#FFFC00',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.17 2c3.02 0 5.45 2.13 5.71 5.42.06.78.02 1.72-.04 2.38.28.13.6.2.94.2.52 0 .97-.19 1.24-.32.16-.07.33-.11.5-.11.46 0 .88.29 1.01.73.12.42-.06.92-.53 1.15-.55.27-1.19.44-1.7.6-.22.07-.37.24-.35.47.17 1.38 1.44 2.9 3.12 3.55.44.17.71.56.66.99-.06.45-.44.8-.93.92-.82.2-1.74.33-2.16.57-.17.1-.22.3-.27.58-.11.55-.31 1.03-.98 1.03-.27 0-.59-.08-.95-.14-.4-.07-.86-.14-1.36-.14-.55 0-1.07.11-1.63.48-.68.45-1.35.99-2.29.99-.93 0-1.6-.54-2.28-.99-.56-.37-1.08-.48-1.63-.48-.5 0-.96.07-1.36.14-.36.06-.68.14-.95.14-.67 0-.87-.48-.98-1.03-.05-.28-.1-.48-.27-.58-.42-.24-1.34-.37-2.16-.57-.49-.12-.87-.47-.93-.92-.05-.43.22-.82.66-.99 1.68-.65 2.95-2.17 3.12-3.55.02-.23-.13-.4-.35-.47-.51-.16-1.15-.33-1.7-.6-.47-.23-.65-.73-.53-1.15.13-.44.55-.73 1.01-.73.17 0 .34.04.5.11.27.13.72.32 1.24.32.34 0 .66-.07.94-.2-.06-.66-.1-1.6-.04-2.38C6.72 4.13 9.15 2 12.17 2Z" />
      </svg>
    ),
  },
];

export function Footer() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language !== 'en';
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.trustStrip} aria-label={isAr ? 'حسابات التواصل الاجتماعي' : 'Social Media'}>
          {SOCIAL_LINKS.map((s) => (
            <a
              key={s.key}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.trustBadge}
              style={{ textDecoration: 'none' }}
            >
              <span style={{ color: s.color, display: 'inline-flex' }}>{s.icon}</span>
              <span>{isAr ? s.labelAr : s.labelEn}</span>
            </a>
          ))}
        </div>

        <div className={styles.grid}>
          <div>
            <h2 className={styles.heading}>{t('footer.aboutTitle')}</h2>
            <p className={styles.text}>{t('footer.aboutText')}</p>
          </div>
          <div>
            <h2 className={styles.heading}>{t('footer.shopTitle')}</h2>
            <ul className={styles.list}>
              <li><Link to="/c/perfume">{t('nav.perfume')}</Link></li>
              <li><Link to="/c/makeup">{t('nav.makeup')}</Link></li>
              <li><Link to="/c/skincare">{t('nav.skincare')}</Link></li>
              <li><Link to="/c/gifts">{t('nav.gifts')}</Link></li>
              <li><Link to="/quiz">{t('nav.quiz')}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className={styles.heading}>{t('footer.helpTitle')}</h2>
            <ul className={styles.list}>
              <li><Link to="/track">{t('footer.trackOrder')}</Link></li>
              <li><Link to="/pages/shipping">{t('footer.shipping')}</Link></li>
              <li><Link to="/pages/returns">{t('footer.returns')}</Link></li>
              <li><Link to="/pages/authenticity">{t('footer.authenticity')}</Link></li>
              <li><Link to="/pages/faq">{t('footer.faq')}</Link></li>
              <li><Link to="/pages/contact">{t('footer.contact')}</Link></li>
            </ul>
          </div>
        </div>
        <div className={styles.bottom}>{t('footer.rights', { year })}</div>
      </div>
    </footer>
  );
}

import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import styles from './Footer.module.css';

export function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container">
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

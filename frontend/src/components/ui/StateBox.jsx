import styles from './StateBox.module.css';

export function StateBox({ code, title, description, actions, badge }) {
  return (
    <section className={styles.box} aria-live="polite">
      {badge && <div style={{ marginBlockEnd: 'var(--space-3)' }}>{badge}</div>}
      {code && <div className={styles.code}>{code}</div>}
      <h1 className={styles.title}>{title}</h1>
      {description && <p className={styles.desc}>{description}</p>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </section>
  );
}

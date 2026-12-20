import styles from './Skeleton.module.css';

export function Skeleton({ width = '100%', height = '1rem', className = '' }) {
  return (
    <span
      className={`${styles.skeleton} ${className}`}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export function PageSkeleton() {
  return (
    <div className={`container ${styles.pageSkeleton}`} role="status" aria-live="polite">
      <Skeleton width="40%" height="2rem" />
      <Skeleton width="100%" height="12rem" />
      <div className={styles.grid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} height="16rem" />
        ))}
      </div>
    </div>
  );
}

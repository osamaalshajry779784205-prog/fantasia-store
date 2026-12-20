import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import styles from './ConfirmDialog.module.css';

export function ConfirmDialog({ open, title, description, onConfirm, onCancel, danger = true }) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') onCancel();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className={styles.dialog}>
        <h2 id="confirm-dialog-title" style={{ marginBlockStart: 0 }}>{title}</h2>
        <p id="confirm-dialog-desc" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
          {description}
        </p>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} data-testid="confirm-dialog-ok">
            {t('common.confirm')}
          </Button>
        </div>
      </div>
    </div>
  );
}

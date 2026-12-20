import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { StateBox } from '../components/ui/StateBox';
import { Button } from '../components/ui/Button';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="container">
      <StateBox
        code={t('errors.notFoundCode')}
        title={t('errors.notFoundTitle')}
        description={t('errors.notFoundDesc')}
        actions={
          <Link to="/">
            <Button>{t('common.backHome')}</Button>
          </Link>
        }
      />
    </div>
  );
}

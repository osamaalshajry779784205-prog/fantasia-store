import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { StateBox } from '../components/ui/StateBox';
import { Button } from '../components/ui/Button';

export default function ForbiddenPage() {
  const { t } = useTranslation();
  return (
    <div className="container">
      <StateBox
        code={t('errors.forbiddenCode')}
        title={t('errors.forbiddenTitle')}
        description={t('errors.forbiddenDesc')}
        actions={
          <>
            <Link to="/login">
              <Button>{t('auth.login')}</Button>
            </Link>
            <Link to="/">
              <Button variant="secondary">{t('common.backHome')}</Button>
            </Link>
          </>
        }
      />
    </div>
  );
}

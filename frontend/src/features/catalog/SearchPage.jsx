import { useTranslation } from 'react-i18next';
import { SearchBox } from '../../components/common/SearchBox';

export default function SearchPage() {
  const { t } = useTranslation();
  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)', maxWidth: 680 }}>
      <h1>{t('nav.search')}</h1>
      <SearchBox />
    </div>
  );
}

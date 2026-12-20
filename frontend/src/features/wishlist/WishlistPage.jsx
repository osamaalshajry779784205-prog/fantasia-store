import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiClient } from '../../api/client';
import { useCartStore } from '../../store/cartStore';
import { ProductCard } from '../../components/common/ProductCard';
import { Button } from '../../components/ui/Button';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { StateBox } from '../../components/ui/StateBox';

export default function WishlistPage() {
  const { t, i18n } = useTranslation();
  const wishlist = useCartStore((s) => s.wishlist);
  const lang = i18n.language === 'en' ? 'en' : 'ar';

  const { data: products, isLoading } = useQuery({
    queryKey: ['wishlist-products', wishlist],
    queryFn: () => apiClient.getProductsByIds(wishlist),
    enabled: wishlist.length > 0,
  });

  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiClient.getTaxonomy(),
  });

  if (wishlist.length === 0) {
    return (
      <div className="container">
        <StateBox
          title={t('wishlist.emptyTitle')}
          description={t('wishlist.emptyDesc')}
          actions={
            <Link to="/catalog">
              <Button>{t('nav.catalog')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (isLoading) return <PageSkeleton />;

  const brandsMap = new Map((taxonomy?.brands ?? []).map((b) => [b.id, b]));

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-6) var(--space-12)' }}>
      <h1>{t('wishlist.title')}</h1>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(225px, 1fr))',
          gap: 'var(--space-4)',
        }}
      >
        {(products ?? []).map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            brandName={brandsMap.get(product.brandId)?.name[lang]}
          />
        ))}
      </div>
    </div>
  );
}

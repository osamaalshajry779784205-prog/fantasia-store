import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { StateBox } from '../components/ui/StateBox';

const PAGES = {
  shipping: {
    title: { ar: 'الشحن والتوصيل', en: 'Shipping & Delivery' },
    body: {
      ar: 'يتم توصيل الطلبات خلال 2–5 أيام عمل داخل المملكة و5–8 أيام لدول الخليج. الدفع عند الاستلام متاح في النسخة الأولى (سياسة تجريبية لمشروع جامعي).',
      en: 'Orders ship within 2–5 business days domestically and 5–8 days regionally. Cash on delivery is supported in v1 (demo university project policy).',
    },
  },
  returns: {
    title: { ar: 'سياسة الاسترجاع', en: 'Return Policy' },
    body: {
      ar: 'يُقبل الاسترجاع خلال 14 يوماً من الاستلام بشرط بقاء العطر أو مستحضر التجميل في غلافه الأصلي غير المفتوح حفاظاً على السلامة والصحة العامة.',
      en: 'Returns are accepted within 14 days of delivery only if perfumes and cosmetics remain sealed in their original unopened packaging for hygiene reasons.',
    },
  },
  authenticity: {
    title: { ar: 'ضمان الأصالة', en: 'Authenticity Guarantee' },
    body: {
      ar: 'يلتزم متجر فنتازيا ستور بتوفير منتجات أصلية 100٪ مع رقم دفعة (Batch Code) واضح وتاريخ صلاحية بعد الفتح (PAO). (نص تجريبي).',
      en: 'Fantasia Store guarantees 100% authentic items with clear batch codes and PAO expiry indicators. (Demo text).',
    },
  },
  faq: {
    title: { ar: 'الأسئلة الشائعة', en: 'Frequently Asked Questions' },
    body: {
      ar: 'هل يمكنني الطلب كضيف؟ نعم. هل اختبار العطور يستخدم ذكاءً اصطناعياً؟ لا، إنه نظام قواعد شفاف يقارن إجاباتك بخصائص العطور.',
      en: 'Can I check out as a guest? Yes. Does the scent quiz use AI? No, it is a transparent rule-based matcher.',
    },
  },
  contact: {
    title: { ar: 'تواصل معنا', en: 'Contact Us' },
    body: {
      ar: 'البريد التجريبي للدعم: support@example.com — ساعات العمل الافتراضية: الأحد إلى الخميس 9 صباحاً – 5 مساءً.',
      en: 'Demo support email: support@example.com — Demo hours: Sunday–Thursday, 9 AM – 5 PM.',
    },
  },
};

export default function InfoPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const entry = PAGES[slug];

  if (!entry) {
    return (
      <div className="container">
        <StateBox
          code="404"
          title={t('errors.notFoundTitle')}
          description={t('errors.notFoundDesc')}
          actions={<Link to="/"><Button>{t('common.backHome')}</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)', maxWidth: 760 }}>
      <Badge tone="warning">{t('common.demoBadge')}</Badge>
      <h1 style={{ marginBlockStart: 'var(--space-3)' }}>{entry.title[lang]}</h1>
      <p style={{ fontSize: 'var(--text-base)', lineHeight: 1.8 }}>{entry.body[lang]}</p>
      <Link to="/catalog">
        <Button variant="secondary">{t('nav.catalog')}</Button>
      </Link>
    </div>
  );
}

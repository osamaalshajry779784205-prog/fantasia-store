import { Link, useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { isApiMode } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { StateBox } from '../components/ui/StateBox';

const PAGES = {
  shipping: {
    title: { ar: 'الشحن والتوصيل', en: 'Shipping & Delivery' },
    body: {
      ar: 'يتم توصيل الطلبات خلال 2–5 أيام عمل. الدفع عند الاستلام متاح لجميع الطلبات.',
      en: 'Orders ship within 2–5 business days. Cash on delivery is available for all orders.',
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
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'en' ? 'en' : 'ar';
  const entry = PAGES[slug];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const backLabel = lang === 'ar' ? 'العودة' : 'Back';

  function handleBack() {
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  }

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
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBlockEnd: 'var(--space-4)' }}>
        <button
          type="button"
          onClick={handleBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 999,
            border: 'none',
            background: 'var(--color-primary)',
            color: '#ffffff',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 3px 10px rgba(74, 25, 66, 0.25)',
          }}
        >
          <BackIcon size={16} aria-hidden="true" />
          <span>{backLabel}</span>
        </button>
        {!isApiMode && <Badge tone="warning">{t('common.demoBadge')}</Badge>}
      </div>
      <h1 style={{ marginBlockStart: 0 }}>{entry.title[lang]}</h1>
      <p style={{ fontSize: 'var(--text-base)', lineHeight: 1.8 }}>{entry.body[lang]}</p>
      <Link to="/">
        <Button variant="secondary">{t('nav.all')}</Button>
      </Link>
    </div>
  );
}

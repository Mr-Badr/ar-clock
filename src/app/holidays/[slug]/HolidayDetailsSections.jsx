import { Suspense } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Gift,
  Landmark,
  MessageCircle,
  Moon,
  PackageCheck,
  Sparkles,
} from 'lucide-react';
import AdInArticle from '@/components/ads/AdInArticle';
import AdMultiplex from '@/components/ads/AdMultiplex';
import ReviewMeta from '@/components/site/ReviewMeta';
import SourcesPanel from '@/components/site/SourcesPanel';
import HistoricalTable from './HistoricalTable';
import NextEventCard from './NextEventCard';
import RelatedEvents from './RelatedEvents';
import HolidayInternalLinks from './HolidayInternalLinks';
import styles from '../HolidaysV4.module.css';
import { getAffiliateLink } from '@/lib/affiliate-config';
import { getGiftPicks } from '@/lib/holidays/gift-picks';
import { FlowerLotus, Handbag, HandPalm, ImageSquare, SprayBottle } from '@phosphor-icons/react/ssr';
import { getSiteUrl } from '@/lib/site-config';
import EmbedCodeSnippet from '@/components/shared/EmbedCodeSnippet.client';

const CATEGORY_CALCULATORS = {
  islamic: [
    { href: '/tools/islamic/aqiqah',      label: 'حاسبة العقيقة',       desc: 'عدد الذبائح وتكلفتها التقديرية',  accent: 'var(--amber)' },
    { href: '/tools/health/fasting',     label: 'حاسبة الصيام',        desc: 'مواعيد الإمساك والإفطار وعدد الساعات', accent: 'var(--accent)' },
    { href: '/tools/islamic/wasiyya',     label: 'حاسبة الوصية الشرعية', desc: 'كم يجوز أن توصي من تركتك',   accent: 'var(--text-secondary)' },
  ],
  national: [
    { href: '/tools/gulf-finance/end-of-service-benefits', label: 'نهاية الخدمة السعودية', desc: 'مكافأة الاستقالة والفصل وفق نظام العمل', accent: 'var(--green)' },
    { href: '/tools/gulf-finance/article-77-compensation',  label: 'تعويض المادة 77',      desc: 'تعويض الفصل التعسفي وفق نظام العمل',     accent: 'var(--blue)' },
    { href: '/tools/gulf-finance/uae-end-of-service',      label: 'نهاية خدمة الإمارات',  desc: 'مكافأة الإمارات: 21 و30 يوماً',         accent: 'var(--accent-alt)' },
  ],
  support: [
    { href: '/tools/gulf-finance/end-of-service-benefits', label: 'نهاية الخدمة السعودية', desc: 'مكافأة الاستقالة والفصل وفق نظام العمل', accent: 'var(--green)' },
    { href: '/tools/gulf-finance/article-77-compensation',  label: 'تعويض المادة 77',      desc: 'تعويض الفصل التعسفي بحد أدنى أجر شهرين',  accent: 'var(--blue)' },
    { href: '/tools/gulf-finance/sick-leave',           label: 'الإجازة المرضية',    desc: 'راتبك أثناء المرض وفق المادة 117',      accent: 'var(--amber)' },
    { href: '/tools/domestic-worker/domestic-worker-cost', label: 'تكلفة استقدام عاملة', desc: 'الرسوم الحكومية الفعلية عبر مساند',      accent: 'var(--calc-cat-finance)' },
    { href: '/tools/islamic/nafaqah',               label: 'حاسبة النفقة',        desc: 'تقدير نفقة الزوجة والأولاد',              accent: 'var(--amber)' },
    { href: '/tools/gulf-finance/jordan-income-tax',    label: 'ضريبة الدخل الأردن',    desc: 'شرائح 5%–30% + إعفاءات — صافي الراتب',    accent: 'var(--blue)' },
    { href: '/tools/gulf-finance/egypt-water-bill',     label: 'فاتورة المياه مصر',     desc: 'شرائح تصاعدية + رسم الصرف الصحي',         accent: 'var(--blue)' },
    { href: '/tools/gulf-finance/traffic-fine-discount', label: 'خصم المخالفات المرورية', desc: 'خصم 25% خلال 45 يوماً من التسجيل',  accent: 'var(--blue)' },
  ],
  school: [
    { href: '/tools/education/gpa',           label: 'المعدل التراكمي',    desc: 'احسب GPA بدقة وفق جدول درجاتك',     accent: 'var(--blue)' },
    { href: '/tools/education/gpa-to-percent', label: 'تحويل المعدل',      desc: 'حوّل GPA إلى نسبة مئوية',            accent: 'var(--accent)' },
    { href: '/tools/education/weighted-grade', label: 'الدرجة النهائية بالأوزان', desc: 'كم تحتاج في الاختبار النهائي؟', accent: 'var(--blue)' },
    { href: '/tools/gulf-finance/annual-leave',  label: 'حاسبة الإجازات',    desc: 'أيام إجازتك المستحقة قانونياً',      accent: 'var(--green)' },
    { href: '/tools/education/saudi-school-calendar', label: 'التقويم الدراسي السعودي', desc: 'بداية الدراسة وكل الإجازات 1448', accent: 'var(--calc-cat-education)' },
  ],
  social: [
    { href: '/tools/health/pregnancy', label: 'حاسبة الحمل',    desc: 'موعد الولادة وأسبوع الحمل بدقة',   accent: 'var(--blue)' },
    { href: '/tools/health/ovulation', label: 'حاسبة التبويض',  desc: 'أيام الخصوبة في دورتك',             accent: 'var(--accent)' },
    { href: '/tools/health/bmi',       label: 'مؤشر كتلة الجسم', desc: 'تقييم وزنك الصحي بالمعايير الدولية', accent: 'var(--green)' },
  ],
  business: [
    { href: '/tools/gulf-finance/article-77-compensation', label: 'تعويض المادة 77', desc: 'تعويض الفصل التعسفي وفق نظام العمل',   accent: 'var(--blue)' },
    { href: '/tools/domestic-worker/domestic-worker-cost', label: 'تكلفة استقدام عاملة', desc: 'الرسوم الحكومية الفعلية عبر مساند',      accent: 'var(--calc-cat-finance)' },
    { href: '/tools/gulf-finance/end-of-service-benefits', label: 'نهاية الخدمة السعودية', desc: 'مكافأة الاستقالة والفصل وفق نظام العمل', accent: 'var(--green)' },
    { href: '/tools/gulf-finance/working-days',       label: 'أيام العمل بين تاريخين', desc: 'عطلة نهاية الأسبوع الصحيحة لكل دولة', accent: 'var(--blue)' },
  ],
  astronomy: [
    { href: '/tools/health/fasting',   label: 'حاسبة الصيام',   desc: 'ساعات الصيام في أي مدينة وشهر',     accent: 'var(--accent)' },
    { href: '/tools/islamic/iddah',    label: 'حاسبة العدة الشرعية', desc: 'حساب هجري دقيق للأرملة والمطلقة',   accent: 'var(--amber)' },
    { href: '/tools/health/pregnancy', label: 'حاسبة الحمل',    desc: 'موعد الولادة بالتقويمين',            accent: 'var(--blue)' },
  ],
  holidays: [
    { href: '/tools/gulf-finance/traffic-fine-discount', label: 'خصم المخالفات المرورية', desc: 'خصم 25% خلال 45 يوماً من التسجيل', accent: 'var(--blue)' },
    { href: '/tools/domestic-worker/domestic-worker-cost', label: 'تكلفة استقدام عاملة',   desc: 'الرسوم الحكومية الفعلية عبر مساند',   accent: 'var(--amber)' },
    { href: '/tools/gulf-finance/end-of-service-benefits', label: 'نهاية الخدمة السعودية', desc: 'مكافأة الاستقالة والفصل وفق نظام العمل', accent: 'var(--green)' },
  ],
};

// eg/jo/kw/bh/qa dropped 2026-08-03 — their EOS calculators were removed hub-wide (thin
// duplicates of ZenHR/LegalHub/Jisr's real all-8-country tools, see docs/PLAN.md §13).
// COUNTRY_EOS_LINK[countryCode] returning undefined for those codes is intentional; the
// lookup already falls back to `baseCalcs` gracefully (see RelatedCalculatorsWidget below).
const COUNTRY_EOS_LINK = {
  sa: { href: '/tools/gulf-finance/end-of-service-benefits', label: 'نهاية الخدمة السعودية', desc: 'مكافأة الاستقالة والفصل وفق نظام العمل', accent: 'var(--blue)' },
  ae: { href: '/tools/gulf-finance/uae-end-of-service', label: 'نهاية خدمة الإمارات', desc: 'مكافأة الإمارات: 21 و30 يوماً',       accent: 'var(--accent-alt)' },
};
const EOS_LINKED_CATEGORIES = new Set(['business', 'social', 'support']);

function RelatedCalculatorsWidget({ categoryId, countryCode }) {
  const baseCalcs = CATEGORY_CALCULATORS[categoryId];
  const eosLink = countryCode && EOS_LINKED_CATEGORIES.has(categoryId) ? COUNTRY_EOS_LINK[countryCode] : null;
  const calcs = eosLink
    ? [eosLink, ...(baseCalcs || [])].filter((item, index, arr) => arr.findIndex((i) => i.href === item.href) === index)
    : baseCalcs;
  if (!calcs?.length) return null;

  return (
    <section style={{ marginTop: 'var(--space-10)', marginBottom: 'var(--space-2)' }} aria-labelledby="related-calcs-h">
      <h2
        id="related-calcs-h"
        style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', marginBottom: 'var(--space-1)' }}
      >
        أدوات ذات صلة
      </h2>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }}>
        حاسبات مجانية مرتبطة بهذه المناسبة
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(140px, 100%), 1fr))', gap: 'var(--space-3)' }}>
        {calcs.map(({ href, label, desc, accent }) => (
          <Link
            key={href}
            href={href}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-1)',
              padding: 'var(--space-3) var(--space-4)',
              background: 'var(--bg-surface-2)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              textDecoration: 'none',
              transition: 'border-color 0.15s',
            }}
          >
            <span style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: `color-mix(in srgb, ${accent} 12%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 'var(--space-1)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-3" /><path d="M18 2h4v4" /><path d="m14 10 7-7" />
              </svg>
            </span>
            <strong style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--font-semibold)', color: 'var(--text-primary)', lineHeight: 'var(--leading-snug)' }}>
              {label}
            </strong>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', lineHeight: 'var(--leading-snug)' }}>
              {desc}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// Amazon gift ideas (src/lib/holidays/gift-picks.js): only for mapped events whose store has an
// approved Associates tag; otherwise renders nothing. Links are sponsored + disclosed.
const GIFT_VISUALS = {
  perfume: { Icon: SprayBottle, tone: 'var(--gold-subtle)', ink: 'var(--gold-text, var(--gold))' },
  skincare: { Icon: FlowerLotus, tone: 'var(--green-subtle)', ink: 'var(--green-text)' },
  frame: { Icon: ImageSquare, tone: 'var(--blue-subtle)', ink: 'var(--blue-text)' },
  massager: { Icon: HandPalm, tone: 'var(--amber-subtle)', ink: 'var(--amber-text)' },
  bag: { Icon: Handbag, tone: 'var(--red-subtle)', ink: 'var(--red-text)' },
};

function GiftPicks({ slug }) {
  const gifts = getGiftPicks(slug);
  if (!gifts) return null;
  return (
    <section style={{ marginBottom: 'var(--space-8)' }} aria-labelledby="gift-picks-h">
      <h2 id="gift-picks-h" style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
        {gifts.heading}: 5 أفكار تفرح بها أمك
      </h2>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', marginBottom: 'var(--space-4)' }}>
        اضغط على أي فكرة لترى الخيارات والأسعار، واطلب قبل الموعد بأسبوع على الأقل حتى تصل الهدية في وقتها.
      </p>
      <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 'var(--space-3)', listStyle: 'none', padding: 0, margin: 0 }}>
        {gifts.picks.map((pick) => {
          const visual = GIFT_VISUALS[pick.key] || { Icon: Gift, tone: 'var(--accent-soft)', ink: 'var(--accent)' };
          const { Icon } = visual;
          return (
            <li key={pick.key} style={{ display: 'flex', flexDirection: 'column', background: 'var(--bg-surface-2)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <a href={pick.href} target="_blank" rel="sponsored nofollow noopener noreferrer" tabIndex={-1} aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 112, background: visual.tone, color: visual.ink }}>
                <Icon size={56} weight="duotone" />
              </a>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', padding: 'var(--space-4)', flexGrow: 1 }}>
                <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', margin: 0 }}>{pick.title}</h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', margin: 0, flexGrow: 1 }}>{pick.why}</p>
                <a href={pick.href} target="_blank" rel="sponsored nofollow noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-2)', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-md)', background: 'var(--accent)', color: 'var(--text-on-accent)', fontSize: 'var(--text-sm)', fontWeight: 'var(--font-bold)', textDecoration: 'none' }}>
                  شاهد الأسعار على أمازون
                  <ArrowLeft size={14} aria-hidden="true" />
                </a>
              </div>
            </li>
          );
        })}
      </ul>
      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-3)' }}>
        روابط تسويق بالعمولة: إذا اشتريت عبرها نحصل على عمولة صغيرة من أمازون دون أي تكلفة إضافية عليك. As an Amazon Associate we earn from qualifying purchases.
      </p>
    </section>
  );
}

// Shown only on salary-day-* pages, and only once a real link is configured —
// see docs/high-value-tools-tracker.md ("Track A extension") and
// src/lib/affiliate-config.js. An empty link means this renders nothing.
function RemittanceCallout({ slug }) {
  const link = getAffiliateLink('remittance');
  if (!link || !slug?.startsWith('salary-day-')) return null;

  return (
    <section
      style={{
        marginTop: 'var(--space-8)',
        padding: 'var(--space-4) var(--space-5)',
        background: 'var(--bg-surface-2)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
      }}
      aria-labelledby="remittance-callout-h"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <span
          style={{
            width: 36,
            height: 36,
            flexShrink: 0,
            borderRadius: 'var(--radius-full)',
            background: 'var(--green-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-hidden="true"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green-text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 1l4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="M7 23l-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </svg>
        </span>
        <h2 id="remittance-callout-h" style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', margin: 0 }}>
          وصل راتبك؟
        </h2>
      </div>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', margin: 0 }}>
        إذا كنت تخطط لتحويل جزء من راتبك لعائلتك، قارن الرسوم وسعر الصرف قبل الإرسال — الفرق بين مزود
        وآخر قد يصل لعشرات الريالات في نفس الحوالة.
      </p>
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer sponsored"
        style={{
          alignSelf: 'flex-start',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 'var(--space-1)',
          fontSize: 'var(--text-sm)',
          fontWeight: 'var(--font-semibold)',
          color: 'var(--green-text)',
          textDecoration: 'none',
        }}
      >
        قارن طرق التحويل
        <ArrowLeft size={14} aria-hidden="true" />
      </a>
    </section>
  );
}

// Only the small, curated set also registered in
// `src/app/embed/countdown/[slug]/page.jsx` (EMBEDDABLE_COUNTDOWNS) gets this
// block — keep both lists in sync.
const EMBEDDABLE_COUNTDOWN_SLUGS = new Set(['ramadan', 'eid-al-fitr', 'eid-al-adha']);

function CountdownEmbedCallout({ slug, eventName }) {
  if (!EMBEDDABLE_COUNTDOWN_SLUGS.has(slug)) return null;

  return (
    <section style={{ marginTop: 'var(--space-8)' }} aria-labelledby="countdown-embed-h">
      <h2 id="countdown-embed-h" style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
        شارك عداد {eventName} على موقعك
      </h2>
      <EmbedCodeSnippet
        embedUrl={`${getSiteUrl()}/embed/countdown/${slug}`}
        title={`عداد ${eventName}`}
        hint={`هل تدير موقعاً أو منتدى؟ أضف عداد ${eventName} إليه مجاناً بنسخ الكود التالي:`}
        width={340}
        height={220}
      />
    </section>
  );
}

const INTENT_ICON_BY_VALUE = {
  '\u{1F319}': Moon,
  '\u263D': Moon,
  '\u{1F54C}': Landmark,
  '\u{1F6D2}': PackageCheck,
  '\u{1F48C}': MessageCircle,
  '\u{1F5D3}\uFE0F': CalendarDays,
  '\u{1F4C5}': CalendarDays,
  '\u{1F389}': Gift,
  '\u{1F4DA}': BookOpen,
};

function resolveIntentIcon(card) {
  const iconValue = typeof card?.icon === 'string' ? card.icon : '';
  if (INTENT_ICON_BY_VALUE[iconValue]) return INTENT_ICON_BY_VALUE[iconValue];

  const searchable = `${card?.title || ''} ${card?.description || ''}`;
  if (/روح|رمضان|هجري|عبادة|دعاء|إسلام/i.test(searchable)) return Moon;
  if (/شراء|تجهيز|احتياج|ميزانية|دفع|راتب|معاش/i.test(searchable)) return PackageCheck;
  if (/رسائل|تهاني|مشاركة|تهنئة/i.test(searchable)) return MessageCircle;
  if (/خطة|موعد|تاريخ|أيام|تقويم/i.test(searchable)) return CalendarDays;
  if (/مدرس|تعليم|اختبار|نتائج/i.test(searchable)) return BookOpen;
  return Sparkles;
}

function getIntentCtaText(card) {
  const text = typeof card?.ctaText === 'string' ? card.ctaText.trim() : '';
  if (!text || text === 'المزيد') return 'افتح الخطوة';
  return text;
}

function IntentLink({ href, children, style }) {
  const safeHref = typeof href === 'string' && href.trim() ? href : '/holidays';
  const defaultStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-1)',
    color: 'var(--accent)',
    fontSize: 'var(--text-sm)',
    fontWeight: 'var(--font-semibold)',
    textDecoration: 'none',
    marginTop: 'var(--space-1)',
  };
  const linkStyle = style || defaultStyle;

  if (safeHref.startsWith('/')) {
    return (
      <Link href={safeHref} style={linkStyle}>
        {children}
      </Link>
    );
  }

  return (
    <a href={safeHref} style={linkStyle}>
      {children}
    </a>
  );
}

function QuickFactsTable({ facts }) {
  if (!facts?.length) return null;

  return (
    <dl style={{ margin: 0 }}>
      {facts.map((f, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--space-4)', paddingBlock: 'var(--space-3)', borderBottom: i < facts.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
          <dt style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', fontWeight: 'var(--font-medium)', flexShrink: 0 }}>{f.label}</dt>
          <dd style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', fontWeight: 'var(--font-semibold)', margin: 0, textAlign: 'start' }}>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function HolidayDetailsSections({
  slug,
  event,
  seo,
  pageModel,
  hijriYearNum,
  currentYear,
  countryDatesSlot,
}) {
  const meta = pageModel?.meta || {};
  const sections = pageModel?.sections || {};
  const quickFacts = Array.isArray(sections.quickFacts) ? sections.quickFacts : [];
  const intentCards = Array.isArray(sections.intentCards) ? sections.intentCards.slice(0, 3) : [];
  const about = sections.about || {};
  const aboutItems = Array.isArray(about.items) ? about.items : [];
  const aboutNotes = Array.isArray(about.notes) ? about.notes : [];
  const recurringYears = sections.recurringYears || null;
  const engagement = Array.isArray(sections.engagement) ? sections.engagement.slice(0, 2) : [];
  const faq = Array.isArray(sections.faq) ? sections.faq : [];
  const sources = Array.isArray(sections.sources) ? sections.sources : [];
  const relatedSlugs = Array.isArray(sections.relatedSlugs) ? sections.relatedSlugs : [];
  const displayTitle = meta.displayTitle || event.name;
  const hasAboutContent = aboutItems.length > 0 || aboutNotes.length > 0;
  const intentHeading = meta.intentHeading || `خطوات مفيدة قبل ${displayTitle}`;

  const sourcePanelItems = sources
    .filter((s) => s.url || s.href)
    .map((s) => ({ label: s.label, href: s.url || s.href, description: s.description }));

  return (
    <>
      {quickFacts.length > 0 && (
        <section style={{ marginBottom: 'var(--space-8)' }}>
          <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
            حقائق سريعة قبل الاعتماد على موعد {displayTitle}
          </h2>
          <QuickFactsTable facts={quickFacts} />
        </section>
      )}

      {intentCards.length > 0 && (
        <section style={{ marginBottom: 'var(--space-8)' }} aria-label="أبرز الإجراءات">
          <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', marginBottom: 'var(--space-5)' }}>
            {intentHeading}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: 'var(--space-3)' }}>
            {intentCards.map((card, i) => {
              const Icon = resolveIntentIcon(card);
              const safeHref = typeof card.ctaHref === 'string' && card.ctaHref.trim() ? card.ctaHref : '/holidays';
              const isExternal = !safeHref.startsWith('/');

              return (
                <article key={i} style={{ position: 'relative' }}>
                  <IntentLink href={safeHref}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-3)',
                      padding: 'var(--space-4)',
                      background: 'var(--bg-surface-2)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-lg)',
                      textDecoration: 'none',
                      height: '100%',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 'var(--radius-md)', color: 'var(--accent)', background: 'var(--accent-soft)', flexShrink: 0 }}>
                        <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-alt)', fontWeight: 700, letterSpacing: '0.04em' }}>{i + 1}/{intentCards.length}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', flexGrow: 1 }}>
                      <h3 style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--font-semibold)', color: 'var(--text-primary)', margin: 0, lineHeight: 'var(--leading-snug)' }}>{card.title}</h3>
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', margin: 0 }}>{card.description}</p>
                    </div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-1)', fontSize: 'var(--text-xs)', color: 'var(--accent)', fontWeight: 'var(--font-semibold)' }}>
                      {getIntentCtaText(card)}
                      <ArrowLeft size={12} aria-hidden="true" />
                    </span>
                  </IntentLink>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <GiftPicks slug={slug} />

      {hasAboutContent ? (
        <section className={styles.aboutSection} aria-labelledby="holiday-about-heading">
          <div className={styles.sectionHead}>
            <h2 id="holiday-about-heading" className={styles.sectionTitle}>
              {about.heading || `ما الذي يعنيه موعد ${displayTitle}؟`}
            </h2>
          </div>

          {aboutItems.length > 0 ? (
            <div className={styles.aboutBody}>
              {aboutItems.map((item, i) => (
                <article key={i} className={styles.aboutItem}>
                  <h3 className={styles.aboutItemTitle}>{item.heading}</h3>
                  <p className={styles.aboutItemCopy}>{item.content}</p>
                </article>
              ))}
            </div>
          ) : null}
          {aboutNotes.length > 0 ? (
            <div className={styles.methodNotes}>
              {aboutNotes.map((note) => (
                <p key={note.id}>
                  {note.kind === 'link' ? (
                    <>
                      {note.label}:{' '}
                      <a href={note.href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-link)' }}>
                        {note.text}
                      </a>
                    </>
                  ) : note.text}
                </p>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {countryDatesSlot}
      {/* Hijri events: the recurring-years copy is the table's intro (one heading, not two). */}
      <HistoricalTable
        event={event}
        hijriYear={hijriYearNum}
        currentYear={currentYear}
        lead={recurringYears?.contextParagraph || ''}
        sourceNote={recurringYears?.sourceNote || ''}
      />

      {recurringYears && event.type !== 'hijri' && (
        <section style={{ marginTop: 'var(--space-8)' }} aria-labelledby="recurring-h">
          <h2 id="recurring-h" style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
            مواعيد السنوات: {displayTitle}
          </h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', marginBottom: 'var(--space-4)' }}>
            {recurringYears.contextParagraph}
          </p>
          {recurringYears.sourceNote && (
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontStyle: 'italic' }}>
              {recurringYears.sourceNote}
            </p>
          )}
        </section>
      )}

      {/* Second in-article ad right after the date tables (the most-read block on phones),
          not after the FAQ: the old spot left ~8,000px of the Ramadan page without an ad. */}
      <AdInArticle slotId={`mid-holiday-${slug}-2`} />

      {engagement.length > 0 && (
        <section style={{ marginTop: 'var(--space-10)' }} aria-labelledby="engagement-h">
          <h2 id="engagement-h" style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', marginBottom: 'var(--space-5)' }}>
            تفاصيل صغيرة تغيّر طريقة التخطيط لـ {displayTitle}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {engagement.map((item, index) => (
              <article
                key={`${item.type}-${index}`}
                style={{
                  paddingBlock: 'var(--space-4)',
                  paddingInline: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-1)',
                  borderBottom: index < engagement.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                }}
              >
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-alt)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {item.subcategory || item.type}
                </span>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', margin: 0 }}>
                  {item.text}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      <RelatedCalculatorsWidget categoryId={event.category} countryCode={event._countryCode} />

      <RemittanceCallout slug={slug} />

      <CountdownEmbedCallout slug={slug} eventName={displayTitle} />

      {faq.length > 0 && (
        <section style={{ marginTop: 'var(--space-10)' }} aria-labelledby="faq-h">
          <h2 id="faq-h" style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', marginBottom: 'var(--space-5)' }}>
            أسئلة قبل الاعتماد على موعد {displayTitle}
          </h2>
          <div className={styles.faqList}>
            {faq.map((faqItem, i) => {
              return (
              <details key={i} className={styles.faqItem} open={i === 0 ? true : undefined}>
                <summary className={styles.faqSummary}>
                  <span>{faqItem.question}</span>
                  <span aria-hidden style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xl)', marginRight: 'var(--space-2)', flexShrink: 0 }}>+</span>
                </summary>
                <p className={styles.faqAnswer}>
                  {faqItem.answer}
                </p>
              </details>
              );
            })}
          </div>
        </section>
      )}

      <HolidayInternalLinks
        event={event}
        displayTitle={displayTitle}
        currentYear={currentYear}
        hijriYearNum={hijriYearNum}
      />

      <ReviewMeta authorId="badr" reviewedAt={seo?.seoMeta?.dateModified || undefined} />

      {sourcePanelItems.length > 0 && (
        <SourcesPanel sources={sourcePanelItems} />
      )}

      <Suspense fallback={null}>
        <NextEventCard currentSlug={slug} />
      </Suspense>

      <AdMultiplex slotId={`end-holiday-${slug}`} />

      <Suspense fallback={
        <div style={{ marginTop: 'var(--space-12)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(220px,100%),1fr))', gap: 'var(--space-3)' }}>
          {[1, 2, 3, 4].map(i => <div key={i} className="alarm-item" style={{ height: '80px', opacity: 0.4 }} />)}
        </div>
      }>
        <RelatedEvents currentSlug={slug} relatedSlugs={relatedSlugs} />
      </Suspense>

      <div className={styles.finalCta}>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
          انتقل إلى فهرس المناسبات إذا كنت تقارن أكثر من موعد أو تخطط لشهر كامل.
        </p>
        <Link
          href="/holidays"
          className="btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-3) var(--space-8)',
            background: 'var(--accent)',
            color: 'var(--text-on-accent)',
            borderRadius: 'var(--radius-md)',
            fontWeight: 'var(--font-semibold)',
            fontSize: 'var(--text-base)',
            textDecoration: 'none',
          }}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          كل المناسبات
        </Link>
      </div>
    </>
  );
}

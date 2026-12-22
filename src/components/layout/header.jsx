// layout/header.jsx
//
// Mobile/tablet layout, 2026-08-27, REVERTED same day. First pass moved the logo to the center
// with the burger/theme split to opposite edges (owner: "logo in middle, theme switcher in
// left and burger menu right"). Owner follow-up reversed that call: "logo in righ, and two
// buttons in left: theme switcher then burger menu in left" — plus "make the navbar longer in
// width not too small in center." So `.header-actions` is back, wrapping ThemeToggle then
// MobileMenu together (in that DOM order) as one group at the end of the pill, and logo is back
// to being the first child — this is genuinely the ORIGINAL pre-2026-08-27 structure, just with
// `.header-inner` now stretched wider on mobile/tablet (see header.css) instead of hugging its
// content, so the logo and the icon group land at opposite outer edges of a properly wide bar
// rather than sitting close together in a small centered pill.
import Link from "next/link";
import NavLinks from "./NavLinks";
import ThemeToggle from "./ThemeToggle";
import MobileMenu from "./MobileMenu";
import HeaderRouteWarmup from "./HeaderRouteWarmup";
import HeaderScrollEffect from "./HeaderScrollEffect";
import { SITE_BRAND } from "@/lib/site-config";
import "./header.css";

// "/tools" sits in the nav-links row, last (owner 2026-08-20); since 2026-12-22 it is a plain
// link, no special button. No search trigger here at all anymore — it moved into the hero
// (src/components/hero/HeroSearchTrigger.client.jsx). "/" (الرئيسية) is still dropped from the
// DESKTOP pill only (logo already goes home) — it stays in NAV_LINKS so the mobile drawer (no
// persistent logo while it's open) still offers it explicitly.
export const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  {
    href: "/date",
    label: "التاريخ والتحويل",
    panelIcon: "CalendarDots",
    panelDescription: "أدوات احترافية للتواريخ والتحويل بين التقويمين الهجري والميلادي",
    sublinks: [
      { href: '/date/today/hijri',           label: 'التاريخ الهجري اليوم',  icon: 'Moon',                   description: 'عرض تاريخ اليوم بالتقويم الهجري'       },
      { href: '/date/today/gregorian',       label: 'التاريخ الميلادي اليوم', icon: 'Sun',                    description: 'عرض تاريخ اليوم بالتقويم الميلادي'      },
      { href: '/date/converter',             label: 'محول التاريخ',           icon: 'ArrowsCounterClockwise', description: 'تحويل بين الهجري والميلادي'              },
      { href: '/date/country',               label: 'التاريخ حسب الدولة',     icon: 'Globe',                  description: 'التاريخ الهجري في الدول العربية'        },
      { href: '/date/calendar/hijri',        label: 'التقويم الهجري',         icon: 'Calendar',               description: 'عرض تقويم السنة الهجرية كاملة'          },
      { href: '/date/calendar',              label: 'التقويم الميلادي',       icon: 'CalendarDots',           description: 'عرض تقويم السنة الميلادية كاملة'        },
      { href: '/date/hijri-to-gregorian',    label: 'هجري إلى ميلادي',       icon: 'ArrowsLeftRight',        description: 'تحويل سريع من الهجري للميلادي'          },
      { href: '/date/gregorian-to-hijri',    label: 'ميلادي إلى هجري',       icon: 'ArrowsLeftRight',        description: 'تحويل سريع من الميلادي للهجري'          },
    ],
  },
  { href: "/time-difference", label: "فرق التوقيت" },
  { href: "/time-now",        label: "الوقت الان"   },
  { href: "/holidays",        label: "المناسبات"   },
  { href: "/countdown",       label: "عداد تنازلي"  },
  // Owner, 2026-12-22: the four new sections live in one "اكتشف" group so the bar stays short.
  // It has no page of its own (no `href`): desktop opens the panel with a button, the mobile
  // drawer shows an accordion. The panel's links are in the server HTML of every page, which
  // gives Google a sitewide internal link to each section hub.
  {
    id: "discover",
    label: "اكتشف",
    panelIcon: "Compass",
    panelDescription: "أدلة عملية للمغتربين، ودروس لغات بنطق عربي، وبطاقات تهنئة، واختبارات",
    sublinks: [
      { href: "/abroad", label: "دليل المغتربين",   icon: "AirplaneTilt", description: "عقود العمل والامتحانات في أوروبا خطوة بخطوة" },
      { href: "/abroad/scholarships", label: "المنح الدراسية", icon: "GraduationCap", description: "المنح الممولة المفتوحة الآن ومواعيدها الرسمية" },
      { href: "/learn",  label: "تعلّم اللغات",      icon: "Translate",    description: "الإنجليزية والفرنسية والألمانية بنطق عربي" },
      { href: "/cards",  label: "بطاقات التهنئة",    icon: "Gift",         description: "صمّم بطاقة عيد أو مناسبة وأرسلها" },
      { href: "/tests",  label: "اختبار الشخصية",    icon: "Brain",        description: "السمات الخمس الكبرى مع نتيجة فورية" },
    ],
  },
  // Owner, 2026-12-22: "/tools" is a plain link like the others (the border-beam button is gone).
  { href: "/tools", label: "الأدوات" },
];

const DESKTOP_NAV_LINKS = NAV_LINKS.filter((link) => link.href !== "/");

export default function Header() {
  const primaryRoutes = NAV_LINKS.map((link) => link.href).filter(Boolean);

  return (
    <>
      <header className="header-nav" id="main-header">
        <div className="header-inner" data-nosnippet>

          <Link
            href="/"
            prefetch
            aria-label={`${SITE_BRAND} - الصفحة الرئيسية`}
            className="header-logo"
          >
            <img
              src="/img/logo.svg"
              alt={SITE_BRAND}
              className="header-logo-img"
              width={32}
              height={32}
            />
          </Link>

          <nav className="header-center-nav" aria-label="التنقل الرئيسي">
            <NavLinks links={DESKTOP_NAV_LINKS} />
          </nav>

          <div className="header-actions">
            <ThemeToggle />
            <MobileMenu links={NAV_LINKS} />
          </div>

        </div>
      </header>

      <HeaderScrollEffect />
      <HeaderRouteWarmup routes={primaryRoutes} />
    </>
  );
}

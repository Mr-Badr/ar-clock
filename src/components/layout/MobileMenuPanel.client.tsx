// layout/MobileMenuPanel.client.tsx
"use client";

import Link from "next/link";
import type { ElementType } from "react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import {
  Moon, Sun,
  ArrowsCounterClockwise,
  Calendar, CalendarDots,
  ArrowsLeftRight,
  Globe,
  AirplaneTilt, Translate, Gift, Brain, GraduationCap,
} from "@phosphor-icons/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { useIntentPrefetch } from "./useIntentPrefetch";

type SubLink = {
  href: string;
  label: string;
  icon?: string;
  description?: string;
};

// No `href` = a group with no page of its own (e.g. "اكتشف"); it renders as an accordion only.
type NavLink = {
  href?: string;
  id?: string;
  label: string;
  sublinks?: SubLink[];
};

function getPhosphorIcon(name: string | undefined): ElementType | null {
  if (!name) return null;

  const iconMap: Record<string, ElementType> = {
    Moon, Sun, ArrowsCounterClockwise, Calendar, CalendarDots,
    ArrowsLeftRight, Globe, AirplaneTilt, Translate, Gift, Brain, GraduationCap,
  };

  return iconMap[name] ?? null;
}

export default function MobileMenuPanel({
  links,
  open,
  onClose,
}: {
  links: NavLink[];
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { getPrefetchHandlers, prefetchMany } = useIntentPrefetch();

  const isActive = (href: string | undefined) =>
    !href ? false : href === "/" ? pathname === "/" : pathname.startsWith(href);
  const isGroupActive = (link: NavLink) =>
    isActive(link.href) || Boolean(link.sublinks?.some((sublink) => isActive(sublink.href)));

  // Owner, 2026-08-27: "if he click in a space out of menu the menu should close, not just from
  // the close button" — Escape is the keyboard equivalent of that same "dismiss the overlay"
  // intent, and MobileMenu.tsx already unmounts this whole component on close, so the listener
  // is cleaned up for free without an `open` guard here.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Owner, 2026-08-28 (real iPhone report): "when i open menu in navbar i see the menu blur
  // and glassy not the content" — root cause is a well-documented iOS Safari quirk: a
  // `position:fixed` element nested INSIDE another `position:fixed` ancestor doesn't get its
  // own independent stacking context on iOS — it stays scoped to its parent's, and can get
  // mis-layered relative to its own siblings. This component was rendered deep inside
  // `<header className="header-nav">` (itself `position:fixed`, via header.jsx → MobileMenu →
  // here), so the backdrop and the menu panel — both fixed, both descendants of that same fixed
  // header — were exactly the nested-fixed setup this bug hits: iOS could paint the blurred
  // backdrop over the menu's own content instead of behind it. Desktop/Android Chrome, and even
  // Safari's own dev-tools device emulation, don't reproduce this — it's a real-device-only
  // WebKit quirk, which is why it wasn't caught earlier. Fixed the standard, correct way (used
  // industry-wide for exactly this class of bug): portal the whole overlay straight to
  // `document.body` instead of leaving it nested inside the header, so it's never inside another
  // fixed ancestor's stacking scope on any browser/device, iOS included.
  return createPortal(
    <>
      {/* Owner: "everything behind the menu should be glassy and blur, when the menu is open,
          and if he click in a space out of menu the menu should close, not just from the close
          button." A full-viewport fixed layer, blurred + tinted, sitting just below the header
          pill and this panel (both `--z-sticky`) so they stay crisp/interactive above it; a
          click anywhere on it (i.e. anywhere that isn't the header or the panel) closes the
          menu — the standard "click outside" mechanism, implemented as "click ON the backdrop"
          rather than a document-wide listener that has to distinguish inside/outside itself. */}
      <div
        className="header-mobile-backdrop"
        aria-hidden="true"
        onClick={onClose}
      />

      <nav
        className={cn("header-mobile-menu", open && "open")}
        aria-label="القائمة المتنقلة"
        aria-hidden={!open}
      >
        {/* Owner, 2026-08-27 follow-up: "the first section that have close button should not
            appear at all, he can close the navbar by clicking same button of burger menu or
            click outside navbar" — the head row (close button, previously kicker/title text
            before that) is gone entirely now. The burger button itself already toggles
            open/closed (MobileMenu.tsx's `handleToggle`), and the backdrop click-outside above
            closes it too, so a third, dedicated close control was redundant. */}
        <div className="header-mobile-menu-body rtl">
        {links.map((link) => (
          <div key={link.href ?? link.id ?? link.label}>
            {/* The dedicated "/tools" rich-category accordion (CALC_CATEGORIES) was removed
                2026-08-09 (owner directive: no more calculators dropdown anywhere in the
                navbar — "/tools" now renders through the same generic sublinks/plain-link
                logic as every other nav item below, and since it has no `sublinks`, it
                falls through to a plain link). */}
            {link.sublinks ? (() => {
              const sublinkHrefs = link.sublinks.map((sublink) => sublink.href);
              const warm = link.href ? [link.href, ...sublinkHrefs] : sublinkHrefs;
              const groupActive = isGroupActive(link);
              // Only the closest match lights up (/abroad/scholarships, not also /abroad).
              const bestHref = link.sublinks
                .filter((sublink) => isActive(sublink.href))
                .sort((x, y) => y.href.length - x.href.length)[0]?.href;
              return (
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value={link.href ?? link.id ?? link.label} className="border-none">
                    <AccordionTrigger
                      onMouseEnter={() => prefetchMany(warm)}
                      onFocus={() => prefetchMany(warm)}
                      className={cn(
                        "header-mobile-link header-mobile-link--accordion",
                        groupActive && "active"
                      )}
                    >
                      <span>{link.label}</span>
                    </AccordionTrigger>

                    <AccordionContent className="header-mobile-sublist">
                      {link.sublinks.map((sublink) => {
                        const SubIcon = getPhosphorIcon(sublink.icon);
                        const active = link.href ? pathname === sublink.href : sublink.href === bestHref;
                        return (
                          <Link
                            key={sublink.href}
                            href={sublink.href}
                            prefetch
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "header-mobile-sublink",
                              active && "active"
                            )}
                            {...getPrefetchHandlers(sublink.href)}
                          >
                            {SubIcon ? (
                              <span className="header-mobile-sublink-icon" aria-hidden="true">
                                <SubIcon
                                  size={15}
                                  weight={active ? "duotone" : "regular"}
                                />
                              </span>
                            ) : null}
                            <span className="header-mobile-sublink-copy">
                              <span>{sublink.label}</span>
                              {sublink.description ? (
                                <small>{sublink.description}</small>
                              ) : null}
                            </span>
                          </Link>
                        );
                      })}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              );
            })() : link.href ? (
              <Link
                href={link.href}
                prefetch
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "header-mobile-link",
                  isActive(link.href) && "active"
                )}
                {...getPrefetchHandlers(link.href)}
              >
                {link.label}
              </Link>
            ) : null}
          </div>
        ))}
        </div>
      </nav>
    </>,
    document.body,
  );
}

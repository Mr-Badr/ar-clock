"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import type { ElementType } from "react";
import {
  AirplaneTilt,
  ArrowsCounterClockwise,
  ArrowsLeftRight,
  Brain,
  Calendar,
  CalendarDots,
  CaretDown,
  Compass,
  Gift,
  Globe,
  GraduationCap,
  Moon,
  Sun,
  Translate,
} from "@phosphor-icons/react/ssr";

// ─────────────────────────────────────────────────
// Generic nav types
// ─────────────────────────────────────────────────

type SubLink = {
  href: string;
  label: string;
  icon?: string;
  description?: string;
};

// A link with `sublinks` but no `href` is a group (e.g. "اكتشف"): it has no page of its own,
// so its trigger is a button that toggles the panel and the panel has no "استعرض الكل" link.
type NavLink = {
  href?: string;
  id?: string;
  label: string;
  sublinks?: SubLink[];
  panelDescription?: string;
  panelIcon?: string;
};

const ICONS: Record<string, ElementType> = {
  AirplaneTilt,
  ArrowsCounterClockwise,
  ArrowsLeftRight,
  Brain,
  Calendar,
  CalendarDots,
  Compass,
  Gift,
  Globe,
  GraduationCap,
  Moon,
  Sun,
  Translate,
};

// The "الحاسبات" mega menu was removed 2026-08-09 (owner): "/tools" is a single plain link.

// ─────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────

function getMegaMenuAlignment(key: string): "right" | "center" | "left" {
  if (key === "/date") return "right";
  if (key === "discover") return "left";
  return "center";
}

function getPanelLabel(link: NavLink): string {
  if (link.panelIcon) return link.label.slice(0, 1);
  if (link.sublinks?.[0]?.label) return link.sublinks[0].label.slice(0, 1);
  return link.label.slice(0, 1);
}

function getIcon(name: string | undefined): ElementType | null {
  if (!name) return null;
  return ICONS[name] ?? null;
}

// ─────────────────────────────────────────────────
// Main NavLinks component
// ─────────────────────────────────────────────────

export default function NavLinks({ links }: { links: NavLink[] }) {
  const [openHref, setOpenHref] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openPanel = useCallback((href: string) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenHref(href);
  }, []);

  const scheduleClose = useCallback(() => {
    closeTimerRef.current = setTimeout(() => setOpenHref(null), 120);
  }, []);

  const closeNow = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenHref(null);
  }, []);

  return (
    <ul className="header-nav-list" dir="rtl">
      {links.map((link) => {
        const PanelIcon = getIcon(link.panelIcon);
        const key = link.href ?? link.id ?? link.label;
        const isOpen = openHref === key;
        const panelId = `nav-panel-${key.replace(/[^a-z0-9]/gi, "") || "group"}`;

        if (!link.sublinks?.length) {
          if (!link.href) return null;
          return (
            <li key={key} className="header-nav-item">
              <Link href={link.href} prefetch className="header-nav-link">
                {link.label}
                <span className="header-nav-underline" aria-hidden="true" />
              </Link>
            </li>
          );
        }

        return (
          <li
            key={key}
            className="header-nav-item header-nav-item--has-panel"
            onMouseEnter={() => openPanel(key)}
            onMouseLeave={scheduleClose}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) closeNow();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeNow();
            }}
          >
            {link.href ? (
              <Link
                href={link.href}
                prefetch
                className="header-nav-link header-nav-link--trigger"
                aria-haspopup="true"
                aria-expanded={isOpen}
              >
                {link.label}
                <CaretDown className="header-nav-caret" size={14} weight="bold" aria-hidden="true" />
                <span className="header-nav-underline" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                className="header-nav-link header-nav-link--trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => (isOpen ? closeNow() : openPanel(key))}
              >
                {link.label}
                <CaretDown className="header-nav-caret" size={14} weight="bold" aria-hidden="true" />
                <span className="header-nav-underline" aria-hidden="true" />
              </button>
            )}

            <div
              id={panelId}
              className={[
                "nav-mega-content",
                `nav-mega-content--${getMegaMenuAlignment(key)}`,
                isOpen ? "is-open" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onMouseEnter={() => openPanel(key)}
              onMouseLeave={scheduleClose}
            >
              <div className="nav-mega-menu nav-mega-menu--default">
                <div className="nav-mega-panel">
                  <div className="nav-mega-panel-inner">
                    <div className="nav-mega-panel-icon" aria-hidden="true">
                      {PanelIcon ? (
                        <PanelIcon size={22} weight="duotone" />
                      ) : (
                        getPanelLabel(link)
                      )}
                    </div>
                    <p className="nav-mega-panel-title">{link.label}</p>
                    <p className="nav-mega-panel-desc">
                      {link.panelDescription ?? `اختر من أدوات ${link.label}`}
                    </p>
                    {link.href ? (
                      <Link
                        href={link.href}
                        prefetch
                        className="nav-mega-panel-cta"
                        onClick={closeNow}
                      >
                        استعرض الكل
                        <span className="nav-mega-cta-arrow" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </div>

                <div className="nav-mega-links">
                  {link.sublinks.map((sublink) => {
                    const SublinkIcon = getIcon(sublink.icon);
                    return (
                      <Link
                        key={sublink.href}
                        href={sublink.href}
                        prefetch
                        className="nav-mega-item"
                        onClick={closeNow}
                      >
                        <span className="nav-mega-icon" aria-hidden="true">
                          {SublinkIcon ? (
                            <SublinkIcon size={18} weight="duotone" />
                          ) : null}
                        </span>
                        <span className="nav-mega-text">
                          <span className="nav-mega-label">{sublink.label}</span>
                          {sublink.description ? (
                            <span className="nav-mega-desc">{sublink.description}</span>
                          ) : null}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

'use client';

/**
 * Fire a GA4 event if gtag is loaded (consent/analytics mode handled by
 * AnalyticsProvider). Never throws, never blocks the UI — analytics must not
 * be able to break a tool.
 *
 * Countdown events (see .claude/BUSINESS_INTELLIGENCE.md §"retention features"):
 *   countdown_template_pick · countdown_create · countdown_view_shared ·
 *   countdown_share · countdown_story · countdown_calendar · countdown_fullscreen ·
 *   countdown_save · countdown_remove
 */
export function trackEvent(name, params = {}) {
  try {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag('event', name, params);
  } catch {
    // ignore
  }
}

"use client";

import { useState, useSyncExternalStore } from 'react';
import { Check, LinkSimple, ShareNetwork, WhatsappLogo } from '@phosphor-icons/react';

import styles from './Shell.module.css';

const noopSubscribe = () => () => {};

/**
 * ShareBar: WhatsApp (wa.me), copy link, and the native share sheet when the browser has one.
 * url must be the absolute canonical URL (server passes `${getSiteUrl()}${page.path}`).
 */
export default function ShareBar({ url, title, label = 'شارك الصفحة مع من يحتاجها' }) {
  const canNativeShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator !== 'undefined' && typeof navigator.share === 'function',
    () => false,
  );
  const [copied, setCopied] = useState(false);
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('انسخ الرابط:', url);
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, url });
    } catch {
      // Reader closed the share sheet: nothing to do.
    }
  }

  return (
    <div className={styles.share}>
      <p className={styles.shareLabel}>{label}</p>
      <a className={styles.shareBtn} href={waHref} target="_blank" rel="noopener noreferrer">
        <WhatsappLogo size={20} weight="duotone" aria-hidden="true" />
        واتساب
      </a>
      <button type="button" className={styles.shareBtn} onClick={copy} data-done={copied ? 'true' : 'false'}>
        {copied ? <Check size={20} aria-hidden="true" /> : <LinkSimple size={20} aria-hidden="true" />}
        <span aria-live="polite">{copied ? 'تم النسخ' : 'انسخ الرابط'}</span>
      </button>
      {canNativeShare ? (
        <button type="button" className={styles.shareBtn} onClick={nativeShare}>
          <ShareNetwork size={20} aria-hidden="true" />
          مشاركة
        </button>
      ) : null}
    </div>
  );
}

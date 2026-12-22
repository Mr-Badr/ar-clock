'use client';

import { useState } from 'react';
import { Check, CopySimple } from '@phosphor-icons/react';
import { copyText } from './card-actions';
import styles from './GreetingList.module.css';

/** One-tap copy for a ready greeting; the button label itself confirms the copy. */
export default function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const onClick = async () => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button type="button" className={styles.copy} onClick={onClick} data-copied={copied || undefined}>
      {copied ? <Check size={18} weight="bold" aria-hidden="true" /> : <CopySimple size={18} aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'تم النسخ' : 'نسخ'}</span>
    </button>
  );
}

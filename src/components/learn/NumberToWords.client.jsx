'use client';

import { useId, useState } from 'react';
import { Check, CopySimple } from '@phosphor-icons/react';

import SpeakButton from '@/components/kit/SpeakButton.client';
import { MAX_NUMBER, frenchNumberToWords, germanNumberToWords } from '@/lib/learn/number-words';

import styles from './NumberToWords.module.css';

const DEFAULT_VALUE = '1234';

/** Accepts Western and Arabic-Indic digits; returns an integer 0–MAX_NUMBER, or null. */
function parseNumber(raw) {
  const text = String(raw || '')
    .trim()
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\u066C/g, ',');
  // Separators only count as thousands separators in groups of three ("1.000", "12 500");
  // "12.5" or "12,5" is a fraction and is rejected, not silently read as 125.
  if (!/^\d+$/.test(text) && !/^\d{1,3}([\s.,'’_]\d{3})+$/.test(text)) return null;
  const digits = text.replace(/[\s.,'’_]/g, '');
  if (!/^\d{1,7}$/.test(digits)) return null;
  const n = Number(digits);
  return Number.isInteger(n) && n >= 0 && n <= MAX_NUMBER ? n : null;
}

// Long German compounds (neunhundertneunundneunzigtausend…) otherwise break at any letter on a
// phone. Soft hyphens after hundert / tausend / und let them wrap at real word parts, with the
// hyphen a German reader expects. Display only: copy and speech use the plain word.
function withSoftHyphens(word) {
  return word.replace(/(hundert|tausend|und)(?!$)/g, '$1\u00AD');
}

function CopyWord({ text, label }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button type="button" className={styles.iconBtn} onClick={copy} aria-label={`انسخ ${label}`}>
      {copied ? <Check size={20} weight="bold" aria-hidden="true" /> : <CopySimple size={20} weight="duotone" aria-hidden="true" />}
      <span className={styles.btnText}>{copied ? 'تم النسخ' : 'نسخ'}</span>
    </button>
  );
}

/** Island "numberToWords" on /learn/german/numbers: type a number, read it in German (and French). */
export default function NumberToWords() {
  const id = useId();
  const [raw, setRaw] = useState(DEFAULT_VALUE);
  const [showFrench, setShowFrench] = useState(false);
  const n = parseNumber(raw);
  const german = n === null ? '' : germanNumberToWords(n);
  const french = n === null ? '' : frenchNumberToWords(n);
  const invalid = raw.trim() !== '' && n === null;

  return (
    <div className={styles.box}>
      <label htmlFor={`${id}-n`} className={styles.label}>
        الرقم (من 0 إلى 999999)
      </label>
      <input
        id={`${id}-n`}
        className={styles.input}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        value={raw}
        onChange={(event) => setRaw(event.target.value.slice(0, 9))}
        aria-invalid={invalid || undefined}
        aria-describedby={`${id}-hint`}
      />
      <p id={`${id}-hint`} className={invalid ? styles.error : styles.hint} aria-live="polite">
        {invalid ? 'اكتب رقماً صحيحاً بين 0 و999999، بلا كسور.' : 'يمكنك الكتابة بالأرقام العربية أو الغربية.'}
      </p>

      <div className={styles.result} aria-live="polite">
        <p className={styles.resultLabel}>بالألمانية</p>
        <p className={styles.words} lang="de" dir="ltr">
          {german ? withSoftHyphens(german) : '…'}
        </p>
        {german ? (
          <div className={styles.actions}>
            <CopyWord text={german} label="الكتابة الألمانية" />
            <SpeakButton text={german} lang="de" />
          </div>
        ) : null}
      </div>

      <button
        type="button"
        className={styles.toggle}
        aria-pressed={showFrench}
        onClick={() => setShowFrench((v) => !v)}
      >
        {showFrench ? 'أخفِ المقارنة بالفرنسية' : 'قارن بالفرنسية'}
      </button>

      {showFrench ? (
        <div className={styles.result} aria-live="polite">
          <p className={styles.resultLabel}>بالفرنسية</p>
          <p className={styles.words} lang="fr" dir="ltr">
            {french || '…'}
          </p>
          {french ? (
            <div className={styles.actions}>
              <CopyWord text={french} label="الكتابة الفرنسية" />
              <SpeakButton text={french} lang="fr" />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

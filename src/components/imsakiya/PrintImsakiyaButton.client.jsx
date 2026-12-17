'use client';
/** Opens the browser print dialog; "حفظ كـ PDF" is available there on every platform. */
import { Printer } from 'lucide-react';
import styles from './ImsakiyaToday.module.css';

export default function PrintImsakiyaButton() {
  return (
    <button type="button" className={`${styles.print} ims-no-print`} onClick={() => window.print()}>
      <Printer size={18} aria-hidden="true" />
      اطبع الإمساكية أو احفظها بصيغة PDF
    </button>
  );
}

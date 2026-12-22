"use client";

import { useState, useSyncExternalStore } from 'react';
import { SpeakerHigh } from '@phosphor-icons/react';

import styles from './Islands.module.css';

const LANG_TAGS = { de: 'de', fr: 'fr', en: 'en', it: 'it', es: 'es', nl: 'nl', sv: 'sv', tr: 'tr' };

// Voices load asynchronously in Chrome; subscribe to voiceschanged so the button appears as soon
// as a matching voice exists and stays hidden when none does (no broken button).
function subscribeVoices(callback) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return () => {};
  window.speechSynthesis.addEventListener?.('voiceschanged', callback);
  return () => window.speechSynthesis.removeEventListener?.('voiceschanged', callback);
}

function findVoice(lang) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const prefix = (LANG_TAGS[lang] || lang || '').toLowerCase();
  if (!prefix) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.find((voice) => voice.lang?.toLowerCase().startsWith(prefix)) || null;
}

/** Small speech button for one word. Hidden when the browser has no voice for `lang`. */
export default function SpeakButton({ text, lang }) {
  const voiceName = useSyncExternalStore(
    subscribeVoices,
    () => findVoice(lang)?.name ?? null,
    () => null,
  );
  const [speaking, setSpeaking] = useState(false);

  if (!voiceName || !text) return null;

  function speak() {
    const voice = findVoice(lang);
    if (!voice) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.85;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <button
      type="button"
      className={styles.speak}
      onClick={speak}
      data-speaking={speaking ? 'true' : 'false'}
      aria-label={`استمع إلى نطق ${text}`}
    >
      <SpeakerHigh size={20} weight="duotone" aria-hidden="true" />
    </button>
  );
}

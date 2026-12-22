"use client";

import { useCallback, useId, useRef, useState } from 'react';
import { ArrowsClockwise, CaretLeft, CaretRight, Cards, SquaresFour } from '@phosphor-icons/react';

import SpeakButton from './SpeakButton.client';
import styles from './Deck.module.css';

/**
 * WordDeck: vocabulary as an app-like deck. Server-rendered like any client component, so every
 * word, meaning, pronunciation, example and memory trick is in the HTML.
 *
 *  - Grid mode (default): 2-up tappable tiles. Front = numeral badge (optional), word, Arabic
 *    meaning, Arabic-script pronunciation, speak button. Tapping flips the tile to its back
 *    (example + memory trick). Both faces share one grid cell, so flipping never moves the layout.
 *  - Card mode (opt-in toggle): one big flashcard at a time; flip with tap / Space / Enter, move
 *    with the prev/next buttons, ← → keys or a horizontal swipe; progress bar + counter.
 *
 * items: [{ word, meaning, say?, badge?, example?, exampleMeaning?, note?, chip? }]
 */
// Longest single word drives the fitted font size (multi-word phrases wrap between words).
function longestWord(text) {
  return Math.max(...String(text).split(/\s+/).map((part) => part.length));
}

function hasBack(item) {
  return Boolean(item.example || item.note || item.chip);
}

function BackFace({ item, lang }) {
  return (
    <>
      {item.chip ? <span className={styles.backChip}><bdi>{item.chip}</bdi></span> : null}
      {item.example ? (
        <p className={styles.example}>
          <span className={styles.exampleTerm} lang={lang} dir="ltr">{item.example}</span>
          {item.exampleMeaning ? <span className={styles.exampleMeaning}>{item.exampleMeaning}</span> : null}
        </p>
      ) : null}
      {item.note ? <p className={styles.trick}>{item.note}</p> : null}
    </>
  );
}

function Tile({ item, lang, speak }) {
  const [flipped, setFlipped] = useState(false);
  const back = hasBack(item);
  return (
    <li className={styles.tile} data-flipped={flipped ? 'true' : 'false'} data-badge={item.badge ? 'true' : 'false'}>
      <div className={`${styles.face} ${styles.front}`}>
        {item.badge ? <span className={styles.badge} aria-hidden="true">{item.badge}</span> : null}
        <p className={styles.term} lang={lang} dir="ltr" data-short={String(item.word).replace(/\s/g, '').length <= 3 ? 'true' : undefined} style={{ '--len': Math.max(4, longestWord(item.word)) }}>{item.word}</p>
        <p className={styles.meaning}>
          {item.badge ? <span className="sr-only">{item.badge}: </span> : null}
          {item.meaning}
        </p>
        {item.say ? (
          <p className={styles.say}>
            <span className="sr-only">النطق: </span>
            {item.say}
          </p>
        ) : null}
      </div>
      {back ? (
        <div className={`${styles.face} ${styles.back}`}>
          <BackFace item={item} lang={lang} />
        </div>
      ) : null}
      {back ? (
        <button
          type="button"
          className={styles.flip}
          aria-pressed={flipped}
          aria-label={flipped ? `${item.word}: ارجع إلى الكلمة` : `${item.word}: اعرض المثال`}
          onClick={() => setFlipped((value) => !value)}
        >
          <ArrowsClockwise size={14} weight="bold" aria-hidden="true" className={styles.flipIcon} />
        </button>
      ) : null}
      {speak ? (
        <span className={styles.speakSlot}>
          <SpeakButton text={item.speak || item.word} lang={lang} />
        </span>
      ) : null}
    </li>
  );
}

function Flashcards({ list, lang, speak }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const start = useRef(null);
  const total = list.length;
  const item = list[index];

  const go = useCallback(
    (step) => {
      setIndex((value) => Math.min(total - 1, Math.max(0, value + step)));
      setFlipped(false);
    },
    [total],
  );

  function onKeyDown(event) {
    // RTL: the next card sits to the left.
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); go(-1); }
    else if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); setFlipped((value) => !value); }
  }

  function onPointerDown(event) {
    start.current = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event) {
    const from = start.current;
    start.current = null;
    if (!from) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      go(dx < 0 ? 1 : -1);
    } else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && !event.target.closest('button')) {
      setFlipped((value) => !value);
    }
  }

  return (
    <div className={styles.flash}>
      <div className={styles.flashTop}>
        <span className={styles.counter}>
          {index + 1} / {total}
        </span>
        <div className={styles.flashBar} aria-hidden="true">
          <div className={styles.flashBarFill} style={{ transform: `scaleX(${(index + 1) / total})` }} />
        </div>
      </div>
      <div
        className={styles.card}
        data-flipped={flipped ? 'true' : 'false'}
        role="group"
        aria-roledescription="بطاقة"
        aria-label={`البطاقة ${index + 1} من ${total}`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { start.current = null; }}
      >
        <div className={`${styles.cardFace} ${styles.cardFront}`} aria-hidden={flipped}>
          {item.badge ? <span className={styles.cardBadge}>{item.badge}</span> : null}
          <p className={styles.cardTerm} lang={lang} dir="ltr" style={{ '--len': Math.max(5, longestWord(item.word)) }}>{item.word}</p>
          {item.say ? <p className={styles.cardSay}>{item.say}</p> : null}
          <span className={styles.cardHint}>اضغط لترى المعنى</span>
        </div>
        <div className={`${styles.cardFace} ${styles.cardBack}`} aria-hidden={!flipped} aria-live="polite">
          {flipped ? <p className={styles.cardBackWord} lang={lang} dir="ltr">{item.badge ? `${item.badge} · ${item.word}` : item.word}</p> : null}
          <p className={styles.cardMeaning}>{flipped ? item.meaning : ''}</p>
          {flipped ? <BackFace item={item} lang={lang} /> : null}
        </div>
        {speak ? (
          <span className={styles.cardSpeak}>
            <SpeakButton text={item.speak || item.word} lang={lang} />
          </span>
        ) : null}
      </div>
      <div className={styles.flashNav}>
        <button type="button" className={styles.navBtn} onClick={() => go(-1)} disabled={index === 0} aria-label="البطاقة السابقة">
          <CaretRight size={20} weight="bold" aria-hidden="true" />
        </button>
        <button type="button" className={styles.flipBtn} onClick={() => setFlipped((value) => !value)} aria-pressed={flipped}>
          <ArrowsClockwise size={18} weight="bold" aria-hidden="true" />
          {flipped ? 'اعرض الكلمة' : 'اقلب البطاقة'}
        </button>
        <button type="button" className={styles.navBtn} onClick={() => go(1)} disabled={index === total - 1} aria-label="البطاقة التالية">
          <CaretLeft size={20} weight="bold" aria-hidden="true" />
        </button>
      </div>
      {index === total - 1 && flipped ? (
        <p className={styles.flashDone} role="status">
          أنهيت كل البطاقات.{' '}
          <button type="button" className={styles.linkBtn} onClick={() => { setIndex(0); setFlipped(false); }}>
            ابدأ من جديد
          </button>
        </p>
      ) : null}
    </div>
  );
}

export default function WordDeck({ lang = 'en', items, speak = false, label }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.word);
  const [mode, setMode] = useState('grid');
  const id = useId();
  if (!list.length) return null;
  const canFlash = list.length >= 4;
  const anyBack = list.some(hasBack);
  const wide = Math.max(...list.map((item) => String(item.word).length)) > 14;
  return (
    <div className={styles.deck}>
      <div className={styles.deckBar}>
        <p className={styles.deckHint}>
          {label || `${list.length} ${list.length <= 10 ? 'كلمات' : 'كلمة'}`}
          {anyBack ? <span className={styles.deckHintSub}> · اضغط البطاقة لترى المثال</span> : null}
        </p>
        {canFlash ? (
          <div className={styles.modes} role="group" aria-label="طريقة العرض">
            <button type="button" className={styles.modeBtn} aria-pressed={mode === 'grid'} aria-controls={id} onClick={() => setMode('grid')}>
              <SquaresFour size={16} weight="bold" aria-hidden="true" />
              الكل
            </button>
            <button type="button" className={styles.modeBtn} aria-pressed={mode === 'cards'} aria-controls={id} onClick={() => setMode('cards')}>
              <Cards size={16} weight="bold" aria-hidden="true" />
              بطاقات
            </button>
          </div>
        ) : null}
      </div>
      <div id={id}>
        {mode === 'cards' ? <Flashcards list={list} lang={lang} speak={speak} /> : null}
        <ul className={`${styles.tiles} ${wide ? styles.tilesWide : ''}`} hidden={mode === 'cards'}>
          {list.map((item) => (
            <Tile key={item.word} item={item} lang={lang} speak={speak} />
          ))}
        </ul>
      </div>
    </div>
  );
}

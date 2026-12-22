'use client';

import { LIMITS } from '@/lib/cards/render';
import styles from './CardMaker.module.css';

/** Greeting phrase chips. */
export function HeadlineField({ uid, config, state, update }) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>عبارة التهنئة</legend>
      <div className={styles.chips}>
        {config.headlines.map((text, index) => (
          <label key={text} className={styles.chip} data-active={index === state.headlineIndex || undefined}>
            <input
              type="radio"
              name={`${uid}-headline`}
              checked={index === state.headlineIndex}
              onChange={() => update({ headlineIndex: index })}
              className={styles.srOnlyInput}
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Name (+ family form, recent names). Sits right under the preview so the card visibly changes
 * while the visitor types, on a phone too.
 */
export function NameField({ uid, config, state, update, nameRef, recentNames }) {
  const otherNames = recentNames.filter((n) => n !== state.name).slice(0, 4);
  return (
    <div className={styles.field}>
      <label htmlFor={`${uid}-name`} className={styles.label}>
        {state.family ? 'اسم العائلة' : 'اسم من تهنئه'}
      </label>
      <input
        ref={nameRef}
        id={`${uid}-name`}
        type="text"
        dir="auto"
        autoComplete="off"
        enterKeyHint="done"
        maxLength={LIMITS.name}
        value={state.name}
        placeholder={state.family ? 'مثال: آل سالم أو محمد العلي' : 'اكتب الاسم'}
        onChange={(e) => update({ name: e.target.value })}
        className={styles.input}
      />
      {otherNames.length ? (
        <div className={styles.recent} aria-label="أسماء استخدمتها مؤخراً">
          {otherNames.map((n) => (
            <button key={n} type="button" className={styles.recentChip} onClick={() => update({ name: n })}>
              <bdi>{n}</bdi>
            </button>
          ))}
        </div>
      ) : null}
      {config.allowFamily ? (
        <label className={styles.check}>
          <input type="checkbox" checked={state.family} onChange={(e) => update({ family: e.target.checked })} />
          <span>تهنئة لعائلة كاملة (تُكتب «عائلة …» على البطاقة)</span>
        </label>
      ) : null}
    </div>
  );
}

/** Optional sender name and short message (+ ready-made messages). */
export default function CardFields({ uid, config, state, update }) {
  const messageLeft = LIMITS.message - Array.from(state.message).length;
  return (
    <div className={styles.fields}>
      <div className={styles.field}>
        <label htmlFor={`${uid}-sender`} className={styles.label}>
          اسمك <span className={styles.optional}>(اختياري)</span>
        </label>
        <input
          id={`${uid}-sender`}
          type="text"
          dir="auto"
          autoComplete="name"
          maxLength={LIMITS.sender}
          value={state.sender}
          placeholder="يظهر أسفل البطاقة"
          onChange={(e) => update({ sender: e.target.value })}
          className={styles.input}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={`${uid}-message`} className={styles.label}>
          رسالة قصيرة <span className={styles.optional}>(اختياري)</span>
        </label>
        <textarea
          id={`${uid}-message`}
          dir="auto"
          rows={2}
          maxLength={LIMITS.message}
          value={state.message}
          onChange={(e) => update({ message: e.target.value })}
          aria-describedby={`${uid}-message-hint`}
          className={styles.textarea}
        />
        <div className={styles.messageMeta}>
          <span id={`${uid}-message-hint`}>أو اختر رسالة جاهزة:</span>
          <span aria-hidden="true">{messageLeft}</span>
        </div>
        <div className={styles.suggestions}>
          {config.messages.map((text) => (
            <button
              key={text}
              type="button"
              className={styles.suggestion}
              aria-pressed={state.message === text}
              onClick={() => update({ message: state.message === text ? '' : text })}
            >
              {text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

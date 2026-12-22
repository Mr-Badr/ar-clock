import CopyButton from './CopyButton.client';
import styles from './GreetingList.module.css';

/**
 * Ready greetings grouped by audience (family, friends, colleagues…), one group at a time behind
 * a row of chips. CSS-only switching (native radios + :has), so it works before hydration, causes
 * no layout shift, and every greeting stays in the server HTML. Each item: one-tap copy.
 * groups: [{ id, title, note?, items: string[] }] (at most 8 groups: see the CSS index rules).
 */
export default function GreetingList({ groups }) {
  if (!groups?.length) return null;
  const list = groups.slice(0, 8);
  const name = `greet-${list.map((g) => g.id).join('-')}`;
  return (
    <div className={styles.tabs}>
      <fieldset className={styles.chipsField}>
        <legend className={styles.legend}>لمن سترسلها؟</legend>
        <div className={styles.chips}>
          {list.map((group, i) => (
            <label key={group.id} className={styles.chip}>
              <input
                type="radio"
                name={name}
                value={i}
                defaultChecked={i === 0}
                className={styles.radio}
                aria-controls={`greet-${group.id}`}
              />
              {group.title}
              <span className={styles.count} aria-hidden="true">
                {group.items.length}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {list.map((group, i) => (
        <section
          key={group.id}
          id={`greet-${group.id}`}
          data-panel={i}
          className={styles.panel}
          aria-labelledby={`greet-${group.id}-title`}
        >
          <h3 id={`greet-${group.id}-title`} className={styles.panelTitle}>
            {group.title}
          </h3>
          {group.note ? <p className={styles.note}>{group.note}</p> : null}
          <ul className={styles.list}>
            {group.items.map((text) => (
              <li key={text} className={styles.item}>
                <p className={styles.text}>{text}</p>
                <CopyButton text={text} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

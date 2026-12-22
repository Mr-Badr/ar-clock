import styles from './Blocks.module.css';

/**
 * CardTable: a real <table> ≥ md; below md each row becomes a stacked card of label/value
 * pairs (column label repeated via data-label). Every column stays visible at 375px and the
 * table never scrolls sideways. Explicit ARIA roles keep table semantics when CSS switches
 * the display mode (Safari drops them otherwise).
 *
 * columns: [{ key, label }]   rows: object[]   caption?: string
 * The first column is the row header (th scope="row").
 */
export function CardTable({ columns, rows, caption }) {
  const cols = (Array.isArray(columns) ? columns : []).filter((col) => col && col.key);
  const list = Array.isArray(rows) ? rows : [];
  if (!cols.length || !list.length) return null;

  return (
    <figure className={styles.tableWrap}>
      <table className={styles.table} role="table">
        {caption ? <caption className={styles.caption}>{caption}</caption> : null}
        <thead role="rowgroup">
          <tr role="row">
            {cols.map((col) => (
              <th key={col.key} scope="col" role="columnheader">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {list.map((row, rowIndex) => (
            <tr key={rowIndex} role="row">
              {cols.map((col, colIndex) => {
                const value = row?.[col.key];
                const text = value === undefined || value === null || value === '' ? '—' : value;
                return colIndex === 0 ? (
                  <th key={col.key} scope="row" role="rowheader" data-label={col.label}><span><bdi>{text}</bdi></span></th>
                ) : (
                  <td key={col.key} role="cell" data-label={col.label}><span><bdi>{text}</bdi></span></td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

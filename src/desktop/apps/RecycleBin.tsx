import styles from './RecycleBin.module.css';

const DELETED_ITEMS = [
  'off-by-one error (1998–2026)',
  'a semicolon I swear I typed',
  'merge conflict #47',
  "'it works on my machine'",
  'three hours of debugging a typo',
  'rm -rf / (just kidding — see the terminal)',
];

/** Recycle Bin desktop app — pure joke content, no real delete semantics. CLAUDE.md §3.5 "tone:
 * full fun" / "jokes must never block navigation" — it's a decoration, not a feature. */
export default function RecycleBin() {
  return (
    <div className={styles.wrap}>
      <p>Recycle Bin is empty. These were deleted long ago:</p>
      {DELETED_ITEMS.map((item) => (
        <div key={item} className={styles.item}>
          · {item}
        </div>
      ))}
    </div>
  );
}

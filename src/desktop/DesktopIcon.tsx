import type { ReactNode } from 'react';
import styles from './DesktopIcon.module.css';

/** One double-clickable icon — used both on the desktop surface (`Desktop.tsx`) and inside the
 * Games folder window (`GamesFolder.tsx`). CLAUDE.md §5 Phase 4. */
export default function DesktopIcon({
  label,
  icon,
  onOpen,
  light,
}: {
  label: string;
  icon: ReactNode;
  onOpen: () => void;
  light?: boolean;
}) {
  return (
    <button
      type="button"
      className={`${styles.icon} ${light ? styles.light : ''}`}
      onDoubleClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onOpen();
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

import { Line, Html } from '@react-three/drei';
import { theme } from '../../app/theme';

interface LeaderProps {
  /** Local-space anchor point on the part itself. */
  from: [number, number, number];
  /** Local-space offset (added to `from`) where the label sits. */
  labelOffset: [number, number, number];
  label: string;
  /** 0 = invisible, 1 = fully shown — fades in near the end of the explode (CLAUDE.md §3). */
  progress: number;
}

/**
 * A thin dashed leader line from an exploded project part to its VT323
 * label, CAD-drawing style — CLAUDE.md §3 "Open it up path": "a thin
 * leader line to a VT323 label... a subtle dashed explode-path line".
 */
export default function Leader({ from, labelOffset, label, progress }: LeaderProps) {
  if (progress <= 0.01) return null;

  const to: [number, number, number] = [from[0] + labelOffset[0], from[1] + labelOffset[1], from[2] + labelOffset[2]];

  return (
    <group>
      <Line
        points={[from, to]}
        color={theme.muted}
        dashed
        dashSize={0.006}
        gapSize={0.005}
        lineWidth={1}
        transparent
        opacity={progress * 0.8}
      />
      <Html position={to} center distanceFactor={2.6} style={{ pointerEvents: 'none', opacity: progress }}>
        <div
          style={{
            fontFamily: 'var(--font-terminal, monospace)',
            fontSize: '13px',
            color: theme.accent,
            background: 'rgba(5, 6, 5, 0.65)',
            padding: '1px 6px',
            borderRadius: '2px',
            whiteSpace: 'nowrap',
            border: `1px solid ${theme.muted}`,
          }}
        >
          {label}
        </div>
      </Html>
    </group>
  );
}

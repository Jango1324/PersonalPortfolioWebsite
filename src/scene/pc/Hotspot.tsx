import { useEffect, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines, Line, Html } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import type { Group } from 'three';
import type { PartId } from '../../data/types';
import { useAppStore } from '../../state/store';
import { theme } from '../../app/theme';
import DimGroup from './DimGroup';

const LIFT_SCALE = 1.06;
const LIFT_EASE = 0.18;
const CALLOUT_OFFSET: [number, number, number] = [0, 0.09, 0.03];

interface HotspotProps {
  id: PartId;
  position: [number, number, number];
  /** Small-caps name shown in the CAD callout, e.g. "MOTHERBOARD". */
  componentName: string;
  /** The project it maps to, e.g. "UAE National Robotics Team". */
  projectTitle: string;
  /** Only responds to hover/click once the teardown view has fully settled — CLAUDE.md §3. */
  enabled: boolean;
  children: ReactNode;
}

/**
 * Wraps one exploded project part — CLAUDE.md §3 "Open it up path": nothing
 * is labelled by default. Hovering lifts the part slightly, gives it a thin
 * warm outline, dims every other part to ~40% (via the shared `hoveredPart`
 * store field other `DimGroup`-wrapped parts read), and shows one CAD
 * callout with a leader line (component name, project title, "click to
 * open"). Click opens the project panel. Touch: first tap hovers, a second
 * tap on the same part opens it.
 */
export default function Hotspot({ id, position, componentName, projectTitle, enabled, children }: HotspotProps) {
  const hoveredPart = useAppStore((s) => s.hoveredPart);
  const setHoveredPart = useAppStore((s) => s.setHoveredPart);
  const focusPart = useAppStore((s) => s.focusPart);
  const liftRef = useRef<Group>(null);
  const touchArmedRef = useRef(false);
  const suppressClickRef = useRef(false);

  const isHovered = hoveredPart === id;
  const dimmed = enabled && hoveredPart !== null && !isHovered;

  useEffect(() => {
    if (!isHovered) touchArmedRef.current = false;
  }, [isHovered]);

  useFrame(() => {
    const group = liftRef.current;
    if (!group) return;
    const targetScale = enabled && isHovered ? LIFT_SCALE : 1;
    const current = group.scale.x;
    const next = current + (targetScale - current) * LIFT_EASE;
    group.scale.setScalar(next);
  });

  const onPointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled) return;
    e.stopPropagation();
    if (e.pointerType === 'touch') return; // touch uses onPointerDown below for the double-tap
    setHoveredPart(id);
  };
  const onPointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled || e.pointerType === 'touch') return;
    e.stopPropagation();
    // Read the live store value rather than the render-time closure, so a fast mouse move onto
    // a different part (which already set *its* id as hovered) isn't clobbered by this stale out.
    if (useAppStore.getState().hoveredPart === id) setHoveredPart(null);
  };
  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled || e.pointerType !== 'touch') return;
    if (!touchArmedRef.current) {
      e.stopPropagation();
      touchArmedRef.current = true;
      suppressClickRef.current = true;
      setHoveredPart(id);
    }
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!enabled) return;
    e.stopPropagation();
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    focusPart(id);
  };

  return (
    <group position={position} onPointerOver={onPointerOver} onPointerOut={onPointerOut} onPointerDown={onPointerDown} onClick={onClick}>
      <group ref={liftRef}>
        <DimGroup opacity={dimmed ? 0.4 : 1}>
          {children}
          {isHovered && enabled && <Outlines thickness={2.5} color={theme.warn} />}
        </DimGroup>
      </group>

      {isHovered && enabled && (
        <group>
          <Line points={[[0, 0, 0], CALLOUT_OFFSET]} color={theme.warn} dashed dashSize={0.006} gapSize={0.005} lineWidth={1} />
          <Html position={CALLOUT_OFFSET} center distanceFactor={2.4} style={{ pointerEvents: 'none' }}>
            <div
              style={{
                fontFamily: 'var(--font-ui, sans-serif)',
                background: 'rgba(5, 6, 5, 0.85)',
                border: `1px solid ${theme.warn}`,
                borderRadius: '3px',
                padding: '6px 10px',
                whiteSpace: 'nowrap',
                textAlign: 'left',
              }}
            >
              <div style={{ fontSize: '11px', letterSpacing: '0.1em', color: theme.warn, textTransform: 'uppercase' }}>
                {componentName}
              </div>
              <div style={{ fontSize: '14px', color: theme.text, fontWeight: 600 }}>{projectTitle}</div>
              <div style={{ fontSize: '10px', color: theme.muted }}>click to open</div>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}

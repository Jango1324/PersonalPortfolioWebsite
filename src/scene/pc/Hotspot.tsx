import { useEffect, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines, Line, Html } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import type { Group } from 'three';
import type { PartId } from '../../data/types';
import { useAppStore } from '../../state/store';
import { theme } from '../../app/theme';
import DimGroup from './DimGroup';
import styles from './Hotspot.module.css';

const LIFT_SCALE = 1.06;
const LIFT_EASE = 0.18;
const CALLOUT_OFFSET: [number, number, number] = [0, 0.09, 0.03];
/** Project parts get an off-white leader line (clickable); non-project parts a more muted one
 * (informational only) — CLAUDE.md §3 "Open it up path" (Phase 2g). */
const LEADER_COLOR_PROJECT = theme.headline;
const LEADER_COLOR_DEVICE = theme.muted;

interface HotspotProps {
  id: PartId;
  position: [number, number, number];
  /** Unix-style device path shown in the terminal callout, e.g. "/dev/motherboard". */
  devicePath: string;
  /** The project it maps to, e.g. "UAE National Robotics Team". Omit for non-project set
   * dressing — those parts hover (for the one-line device readout) but never open a panel. */
  projectTitle?: string;
  /** One-line description for a non-project part, e.g. "ide hard disk". Ignored when
   * `projectTitle` is set. */
  deviceLabel?: string;
  /** Only responds to hover once the teardown view has fully settled — CLAUDE.md §3. */
  enabled: boolean;
  children: ReactNode;
}

/**
 * Wraps one exploded part — CLAUDE.md §3 "Open it up path": nothing is
 * labelled by default. Hovering lifts the part slightly, gives it a thin
 * outline, dims every other part to ~40% (via the shared `hoveredPart`
 * store field other `Hotspot`/`DimGroup`-wrapped parts read), and shows one
 * terminal-style callout with a dashed leader line. A project part is
 * clickable (opens the project panel) and its callout carries a project
 * title + "[ENTER] open_" hint; a non-project part (`projectTitle` omitted)
 * only ever hovers — one line, `deviceLabel`, no click. Touch: first tap
 * hovers, a second tap on a clickable part opens it.
 */
export default function Hotspot({ id, position, devicePath, projectTitle, deviceLabel, enabled, children }: HotspotProps) {
  const hoveredPart = useAppStore((s) => s.hoveredPart);
  const setHoveredPart = useAppStore((s) => s.setHoveredPart);
  const focusPart = useAppStore((s) => s.focusPart);
  const liftRef = useRef<Group>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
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

    // Keep the callout fully on-screen (CLAUDE.md §3: "clamped inside the viewport and never
    // overlapping the hovered part"). drei's Html anchors its wrapper div's top-left at the exact
    // projected 3D point (no `center` prop, see below); `calloutRef`'s parent IS that wrapper, so
    // its rect is always the true anchor regardless of any transform we apply to our own node.
    const callout = calloutRef.current;
    const anchorEl = callout?.parentElement;
    if (!callout || !anchorEl) return;
    const anchor = anchorEl.getBoundingClientRect();

    const logicalW = callout.offsetWidth;
    const logicalH = callout.offsetHeight;
    if (logicalW === 0 || logicalH === 0) return; // not laid out yet (first hover frame)

    // `distanceFactor` on the <Html> below applies a CSS `scale()` to an ANCESTOR of `callout`
    // (bigger the closer the camera is), so the box's rendered/visual size — what has to fit
    // inside the viewport — isn't its logical `offsetWidth`/`offsetHeight`. Reset our own
    // transform before measuring so a shrink/translate we applied last frame (both below) can't
    // contaminate this read, then derive the ancestor's scale from the now-clean visual size.
    callout.style.transform = 'none';
    const visual = callout.getBoundingClientRect();
    const ancestorScale = visual.width / logicalW;

    const margin = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxW = Math.max(1, vw - margin * 2);
    const maxH = Math.max(1, vh - margin * 2);

    // Shrink: on a narrow viewport the box can be wider than the screen regardless of position
    // (the distanceFactor scale above is screen-size-agnostic) — shrink it to fit before placing
    // it, rather than leaving it clipped no matter where it sits.
    const shrink = Math.min(1, maxW / visual.width, maxH / visual.height);
    const w = visual.width * shrink;
    const h = visual.height * shrink;

    // Flip: grow toward whichever side of the anchor has more room, so the box reads away from
    // the part instead of clamping straight over it near an edge.
    const offsetX = anchor.left > vw / 2 ? -w : 0;
    const offsetY = anchor.top > vh / 2 ? -h : 0;

    // Clamp: safety net for the box still not fitting after the flip (e.g. anchor near a corner).
    const left = Math.min(Math.max(anchor.left + offsetX, margin), Math.max(margin, vw - margin - w));
    const top = Math.min(Math.max(anchor.top + offsetY, margin), Math.max(margin, vh - margin - h));

    // `transformOrigin` pins the shrink to the same top-left corner the translate targets, so
    // scaling down doesn't itself move that corner; both the translate and the shrink are in
    // `callout`'s own (pre-ancestor-scale) coordinate space, so the intended visual shift needs
    // dividing back down by `ancestorScale` (the shrink factor itself is already scale-agnostic).
    callout.style.transformOrigin = 'top left';
    callout.style.transform =
      `translate(${(left - anchor.left) / ancestorScale}px, ${(top - anchor.top) / ancestorScale}px) ` +
      `scale(${shrink})`;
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
  const clickable = enabled && projectTitle !== undefined;
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!clickable) return;
    e.stopPropagation();
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    focusPart(id);
  };

  const outlineColor = projectTitle !== undefined ? theme.warn : theme.muted;
  const leaderColor = projectTitle !== undefined ? LEADER_COLOR_PROJECT : LEADER_COLOR_DEVICE;

  return (
    <group position={position} onPointerOver={onPointerOver} onPointerOut={onPointerOut} onPointerDown={onPointerDown} onClick={onClick}>
      <group ref={liftRef}>
        <DimGroup opacity={dimmed ? 0.4 : 1}>
          {children}
          {isHovered && enabled && <Outlines thickness={2.5} color={outlineColor} />}
        </DimGroup>
      </group>

      {isHovered && enabled && (
        <group>
          <Line points={[[0, 0, 0], CALLOUT_OFFSET]} color={leaderColor} dashed dashSize={0.006} gapSize={0.005} lineWidth={1} />
          <Html position={CALLOUT_OFFSET} distanceFactor={2.4} style={{ pointerEvents: 'none' }}>
            <div ref={calloutRef} className={styles.callout}>
              {projectTitle !== undefined ? (
                <>
                  <div className={styles.path}>&gt; {devicePath}</div>
                  <div className={styles.projectTitle}>{projectTitle}</div>
                  <div className={styles.enterHint}>
                    [ENTER] open<span className={styles.cursor} aria-hidden="true" />
                  </div>
                </>
              ) : (
                <div className={styles.path}>
                  &gt; {devicePath}
                  {deviceLabel !== undefined && <>&nbsp;&nbsp;<span className={styles.deviceLabel}>{deviceLabel}</span></>}
                </div>
              )}
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}

import { useState, type ReactNode } from 'react';
import { Outlines } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import type { PartId } from '../../data/types';
import { useAppStore } from '../../state/store';
import { theme } from '../../app/theme';

interface HotspotProps {
  id: PartId;
  position: [number, number, number];
  /** Only responds to hover/click once the teardown view has fully settled — CLAUDE.md §3. */
  enabled: boolean;
  children: ReactNode;
}

/**
 * Wraps one exploded project part — hover brightens it + shows an outline,
 * click opens the project panel (`focusPart`) — CLAUDE.md §3 "Open it up
 * path" interaction. The leader line/label living next to each part is a
 * separate `Leader` component, not this one.
 */
export default function Hotspot({ id, position, enabled, children }: HotspotProps) {
  const [hovered, setHovered] = useState(false);
  const focusPart = useAppStore((s) => s.focusPart);

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled) return;
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled) return;
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = 'auto';
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!enabled) return;
    e.stopPropagation();
    focusPart(id);
  };

  return (
    <group position={position} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
      {children}
      {hovered && enabled && <Outlines thickness={2.5} color={theme.accent} />}
    </group>
  );
}

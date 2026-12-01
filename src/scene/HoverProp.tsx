import { useState, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import styles from './HoverProp.module.css';

interface HoverPropProps {
  label: string;
  position: [number, number, number];
  children: ReactNode;
}

/** Wraps a desk prop with a hover tooltip — the one-line jokes from CLAUDE.md §3.5. */
export default function HoverProp({ label, position, children }: HoverPropProps) {
  const [hovered, setHovered] = useState(false);

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  return (
    <group position={position} onPointerOver={onOver} onPointerOut={onOut}>
      {children}
      {hovered && (
        <Html position={[0, 0.07, 0]} center>
          <div className={styles.tooltip}>{label}</div>
        </Html>
      )}
    </group>
  );
}

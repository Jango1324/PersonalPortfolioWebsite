import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type { Mesh, MeshStandardMaterial } from 'three';
import { theme } from '../../app/theme';
import {
  BASE_WIDTH,
  BASE_DEPTH,
  BASE_HEIGHT,
  BASE_CORNER_RADIUS,
  KEYBOARD_INSET,
} from './constants';

/** Chassis deck: main shell, keyboard recess, trackpoint, power button + blinking LED. */
export default function Base() {
  const ledRef = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!ledRef.current) return;
    const mat = ledRef.current.material as MeshStandardMaterial;
    // Slow idle blink — the only animation this phase runs (CLAUDE.md phase 2 scope).
    const t = clock.getElapsedTime();
    mat.emissiveIntensity = 0.4 + 0.6 * Math.max(0, Math.sin(t * 1.6));
  });

  return (
    <group name="base">
      <RoundedBox
        args={[BASE_WIDTH, BASE_HEIGHT, BASE_DEPTH]}
        radius={BASE_CORNER_RADIUS}
        smoothness={4}
        position={[0, BASE_HEIGHT / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={theme.laptopPlastic} roughness={0.6} metalness={0.05} />
      </RoundedBox>

      {/* Keyboard recess — a slightly darker, barely-sunk plate under the keys */}
      <RoundedBox
        args={[BASE_WIDTH - KEYBOARD_INSET * 2, 0.02, BASE_DEPTH - KEYBOARD_INSET * 1.6]}
        radius={0.03}
        smoothness={3}
        position={[0, BASE_HEIGHT - 0.005, 0.05]}
        receiveShadow
      >
        <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.7} />
      </RoundedBox>

      {/* Trackpoint nub, ThinkPad-style, centered below the keyboard */}
      <mesh position={[0, BASE_HEIGHT + 0.015, 0.55]} castShadow>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshStandardMaterial color={theme.danger} roughness={0.4} />
      </mesh>

      {/* Power button */}
      <mesh position={[BASE_WIDTH / 2 - 0.22, BASE_HEIGHT + 0.01, -0.75]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.025, 16]} />
        <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.5} />
      </mesh>

      {/* Power LED */}
      <mesh ref={ledRef} position={[BASE_WIDTH / 2 - 0.1, BASE_HEIGHT + 0.01, -0.75]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshStandardMaterial
          color={theme.accent}
          emissive={theme.accent}
          emissiveIntensity={0.6}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

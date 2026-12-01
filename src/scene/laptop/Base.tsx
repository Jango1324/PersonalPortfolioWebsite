import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances, RoundedBox } from '@react-three/drei';
import type { Mesh, MeshStandardMaterial } from 'three';
import { theme } from '../../app/theme';
import { BASE_WIDTH, BASE_DEPTH, BASE_HEIGHT, BASE_CORNER_RADIUS, KEYBOARD_INSET } from './constants';

const FOOT_POSITIONS: [number, number][] = [
  [-BASE_WIDTH / 2 + 0.018, -BASE_DEPTH / 2 + 0.018],
  [BASE_WIDTH / 2 - 0.018, -BASE_DEPTH / 2 + 0.018],
  [-BASE_WIDTH / 2 + 0.018, BASE_DEPTH / 2 - 0.018],
  [BASE_WIDTH / 2 - 0.018, BASE_DEPTH / 2 - 0.018],
];

/**
 * Chassis deck: main shell (darker plastic than the lid), keyboard recess,
 * trackpoint, power button + status LED strip, rubber feet, and the
 * floppy/PS2/VGA (left edge) + vent/power-jack (right edge) port details
 * from CLAUDE.md §3 revision.
 */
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
        <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.65} metalness={0.05} />
      </RoundedBox>

      {/* Keyboard recess — a slightly darker, barely-sunk plate under the keys */}
      <RoundedBox
        args={[BASE_WIDTH - KEYBOARD_INSET * 2, 0.002, BASE_DEPTH - KEYBOARD_INSET * 1.6]}
        radius={0.003}
        smoothness={3}
        position={[0, BASE_HEIGHT - 0.0005, 0.005]}
        receiveShadow
      >
        <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.7} />
      </RoundedBox>

      {/* Trackpoint nub, ThinkPad-style, centered below the keyboard */}
      <mesh position={[0, BASE_HEIGHT + 0.0015, 0.055]} castShadow>
        <sphereGeometry args={[0.0035, 12, 12]} />
        <meshStandardMaterial color={theme.danger} roughness={0.4} />
      </mesh>

      {/* Power button */}
      <mesh position={[BASE_WIDTH / 2 - 0.022, BASE_HEIGHT + 0.001, -0.075]} castShadow>
        <cylinderGeometry args={[0.0045, 0.0045, 0.0025, 16]} />
        <meshStandardMaterial color={theme.laptopPlastic} roughness={0.5} />
      </mesh>

      {/* Power LED */}
      <mesh ref={ledRef} position={[BASE_WIDTH / 2 - 0.01, BASE_HEIGHT + 0.001, -0.075]}>
        <sphereGeometry args={[0.0018, 8, 8]} />
        <meshStandardMaterial
          color={theme.accent}
          emissive={theme.accent}
          emissiveIntensity={0.6}
          toneMapped={false}
        />
      </mesh>

      {/* Front-edge status LED strip: power (handled above, mirrored here) + 2 idle indicators */}
      <group position={[-0.02, BASE_HEIGHT * 0.55, BASE_DEPTH / 2 - 0.0005]}>
        <mesh>
          <sphereGeometry args={[0.0016, 8, 8]} />
          <meshStandardMaterial
            color={theme.accent}
            emissive={theme.accent}
            emissiveIntensity={0.7}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.009, 0, 0]}>
          <sphereGeometry args={[0.0016, 8, 8]} />
          <meshStandardMaterial color={theme.warn} emissive={theme.warn} emissiveIntensity={0.15} toneMapped={false} />
        </mesh>
      </group>

      {/* Rubber feet */}
      <Instances limit={FOOT_POSITIONS.length}>
        <cylinderGeometry args={[0.006, 0.006, 0.0016, 10]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
        {FOOT_POSITIONS.map(([x, z], i) => (
          <Instance key={i} position={[x, 0.0008, z]} />
        ))}
      </Instances>

      {/* Left edge: floppy drive slot + eject button, PS/2 + VGA ports */}
      <group position={[-BASE_WIDTH / 2 - 0.0001, BASE_HEIGHT * 0.6, -0.04]}>
        <mesh rotation-y={Math.PI / 2}>
          <boxGeometry args={[0.001, 0.004, 0.028]} />
          <meshStandardMaterial color="#141414" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.009, 0.016]} rotation-y={Math.PI / 2}>
          <boxGeometry args={[0.001, 0.0025, 0.004]} />
          <meshStandardMaterial color={theme.laptopPlastic} roughness={0.5} />
        </mesh>
      </group>
      <mesh position={[-BASE_WIDTH / 2 - 0.0001, BASE_HEIGHT * 0.45, 0.01]} rotation-y={Math.PI / 2}>
        <circleGeometry args={[0.0035, 12]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.4} />
      </mesh>
      <mesh position={[-BASE_WIDTH / 2 - 0.0001, BASE_HEIGHT * 0.45, 0.024]} rotation-y={Math.PI / 2}>
        <boxGeometry args={[0.0001, 0.006, 0.012]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.4} />
      </mesh>

      {/* Right edge: vent grille + power jack */}
      <group position={[BASE_WIDTH / 2 + 0.0001, BASE_HEIGHT * 0.6, -0.05]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0, 0, i * 0.005]} rotation-y={Math.PI / 2}>
            <boxGeometry args={[0.0008, 0.0045, 0.0015]} />
            <meshStandardMaterial color="#0a0a0a" roughness={0.3} />
          </mesh>
        ))}
      </group>
      <mesh position={[BASE_WIDTH / 2 + 0.0001, BASE_HEIGHT * 0.5, 0.03]} rotation-y={Math.PI / 2}>
        <circleGeometry args={[0.003, 12]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.3} />
      </mesh>
    </group>
  );
}

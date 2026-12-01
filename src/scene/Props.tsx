import { Text } from '@react-three/drei';
import { theme } from '../app/theme';
import HoverProp from './HoverProp';

const WIRE_COLORS = [theme.danger, '#ffd84a', '#4aa3ff', theme.accent];

/** Soldering iron resting in its stand, tip glowing faintly. */
export function SolderingIron({ position }: { position: [number, number, number] }) {
  return (
    <HoverProp label="still hot. probably." position={position}>
      {/* stand */}
      <mesh position={[0, 0.015, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.08, 0.03, 12]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation-z={Math.PI / 5} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.22, 8]} />
        <meshStandardMaterial color="#555" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* glowing tip */}
      <mesh position={[0.08, 0.165, 0]} rotation-z={Math.PI / 5}>
        <coneGeometry args={[0.01, 0.03, 8]} />
        <meshStandardMaterial
          color={theme.warn}
          emissive={theme.warn}
          emissiveIntensity={0.8}
          toneMapped={false}
        />
      </mesh>
      <pointLight position={[0.08, 0.165, 0]} intensity={0.3} distance={0.5} decay={2} color={theme.warn} />
    </HoverProp>
  );
}

/** Breadboard with an ESP32 and a few jumper wires. */
export function Breadboard({ position }: { position: [number, number, number] }) {
  return (
    <HoverProp label="it works on my breadboard" position={position}>
      <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.02, 0.28]} />
        <meshStandardMaterial color="#e8e2d0" roughness={0.8} />
      </mesh>
      <mesh position={[-0.08, 0.03, 0]} castShadow>
        <boxGeometry args={[0.16, 0.015, 0.22]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
      </mesh>
      {WIRE_COLORS.map((color, i) => (
        <mesh
          key={color}
          position={[0.05 + i * 0.035, 0.045, -0.05 + i * 0.03]}
          rotation-z={0.3 - i * 0.15}
          castShadow
        >
          <cylinderGeometry args={[0.004, 0.004, 0.09, 6]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      ))}
      {/* ESP32 power LED, glowing faintly on the board */}
      <mesh position={[-0.12, 0.04, 0.08]}>
        <sphereGeometry args={[0.009, 8, 8]} />
        <meshStandardMaterial
          color={theme.danger}
          emissive={theme.danger}
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>
      <pointLight position={[-0.12, 0.05, 0.08]} intensity={0.25} distance={0.6} decay={2} color={theme.danger} />
    </HoverProp>
  );
}

/** Multimeter with its probe leads. */
export function Multimeter({ position }: { position: [number, number, number] }) {
  return (
    <HoverProp label="reads 0Ω of stress" position={position}>
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.04, 0.24]} />
        <meshStandardMaterial color="#d8a227" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.045, -0.04]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.01, 20]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.4} />
      </mesh>
      <mesh position={[0.1, 0.01, 0.12]} rotation-z={0.6} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.18, 6]} />
        <meshStandardMaterial color="#d33" roughness={0.5} />
      </mesh>
      <mesh position={[-0.1, 0.01, 0.12]} rotation-z={-0.6} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.18, 6]} />
        <meshStandardMaterial color="#222" roughness={0.5} />
      </mesh>
    </HoverProp>
  );
}

/** Coffee mug — self-explanatory. */
export function CoffeeMug({ position }: { position: [number, number, number] }) {
  return (
    <HoverProp label="caffeine-driven development" position={position}>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.055, 0.05, 0.12, 16]} />
        <meshStandardMaterial color="#e5e5e5" roughness={0.4} />
      </mesh>
      <mesh position={[0.065, 0.06, 0]} rotation-z={Math.PI / 2} castShadow>
        <torusGeometry args={[0.03, 0.009, 8, 16]} />
        <meshStandardMaterial color="#e5e5e5" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.01, 16]} />
        <meshStandardMaterial color="#2a1a0e" roughness={0.3} />
      </mesh>
    </HoverProp>
  );
}

/** Spool of solder. */
export function SolderSpool({ position }: { position: [number, number, number] }) {
  return (
    <HoverProp label="60/40 rosin core, the good stuff" position={position}>
      <mesh rotation-x={Math.PI / 2} position={[0, 0.045, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.07, 16]} />
        <meshStandardMaterial color="#2f6fb0" roughness={0.6} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.058, 0.058, 0.075, 16, 1, true]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.6} roughness={0.5} wireframe />
      </mesh>
    </HoverProp>
  );
}

/** A few loose screws scattered where the panel used to be. */
export function LooseScrews({ position }: { position: [number, number, number] }) {
  const offsets: [number, number, number][] = [
    [0, 0, 0],
    [0.04, 0, 0.03],
    [-0.03, 0, 0.025],
  ];
  return (
    <HoverProp label="left over. probably not important." position={position}>
      {offsets.map((offset, i) => (
        <mesh key={i} position={offset} rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.006, 8]} />
          <meshStandardMaterial color="#6b6b66" metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
    </HoverProp>
  );
}

/** Sticky note with the eternal TODO — lies flat on the desk, or stands upright when `wall`. */
export function StickyNote({
  position,
  wall = false,
}: {
  position: [number, number, number];
  wall?: boolean;
}) {
  return (
    <HoverProp label="still not done" position={position}>
      <group rotation-x={wall ? 0 : -Math.PI / 2} rotation-z={0.08}>
        <mesh castShadow receiveShadow>
          <planeGeometry args={[0.16, 0.16]} />
          <meshStandardMaterial color="#f5e268" roughness={0.9} />
        </mesh>
        <Text
          position={[0, 0, 0.001]}
          fontSize={0.016}
          color="#2a2a1a"
          anchorX="center"
          anchorY="middle"
          maxWidth={0.13}
          textAlign="center"
        >
          {'TODO:\nget co-op'}
        </Text>
      </group>
    </HoverProp>
  );
}

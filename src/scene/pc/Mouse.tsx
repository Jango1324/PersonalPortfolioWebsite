import { theme } from '../../app/theme';
import { MOUSE_LENGTH, MOUSE_WIDTH, MOUSE_HEIGHT } from './constants';

/** Beige ball mouse. */
export default function Mouse({ position }: { position: [number, number, number] }) {
  return (
    <group name="mouse" position={position}>
      <mesh position={[0, MOUSE_HEIGHT / 2, 0]} scale={[1, MOUSE_HEIGHT / MOUSE_WIDTH, MOUSE_LENGTH / MOUSE_WIDTH]} castShadow receiveShadow>
        <sphereGeometry args={[MOUSE_WIDTH / 2, 16, 12]} />
        <meshStandardMaterial color={theme.pcPlastic} roughness={0.5} metalness={0.03} />
      </mesh>
      {/* cable — thin enough a cast shadow never reads (CLAUDE.md §3 perf budget) */}
      <mesh position={[0, 0.004, MOUSE_LENGTH / 2]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.002, 0.002, 0.04, 6]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.6} />
      </mesh>
      {/* ball, barely visible underneath */}
      <mesh position={[0, 0.003, 0.01]}>
        <sphereGeometry args={[0.012, 12, 12]} />
        <meshStandardMaterial color="#6b6b66" roughness={0.6} metalness={0.2} />
      </mesh>
    </group>
  );
}

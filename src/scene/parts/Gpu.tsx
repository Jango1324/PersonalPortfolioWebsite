import { Instance, Instances } from '@react-three/drei';
import { theme } from '../../app/theme';

const TEETH_COUNT = 11;

/** AGP graphics card — Vision-Assisted Pedestrian Detection project (CLAUDE.md §3 table; moved
 * off the webcam in Phase 6, since the webcam is now a static CRT accessory). A gold AGP
 * edge-connector strip, a small die + heatsink block, and a port bracket tab bring it up to
 * "authentic, highly detailed" for the case interior. */
export default function Gpu({ position }: { position: [number, number, number] }) {
  return (
    <group name="gpu" position={position} rotation-y={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.14, 0.09, 0.0016]} />
        <meshStandardMaterial color={theme.pcbGreen} roughness={0.55} />
      </mesh>

      {/* AGP gold edge-connector teeth along the top (mounting) edge */}
      <Instances limit={TEETH_COUNT}>
        <boxGeometry args={[0.009, 0.0012, 0.004]} />
        <meshStandardMaterial color="#c9a227" metalness={0.75} roughness={0.3} />
        {Array.from({ length: TEETH_COUNT }, (_, i) => (
          <Instance key={i} position={[-0.06 + i * (0.12 / TEETH_COUNT), 0.0446, -0.001]} />
        ))}
      </Instances>

      {/* Die + small heatsink block */}
      <mesh position={[0.01, 0, 0.0025]}>
        <boxGeometry args={[0.1, 0.07, 0.004]} />
        <meshStandardMaterial color="#8a8a86" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0.01, 0, 0.005]}>
        <boxGeometry args={[0.03, 0.03, 0.001]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Port bracket tab, output port stub */}
      <mesh position={[-0.065, 0, 0.0025]}>
        <boxGeometry args={[0.006, 0.08, 0.004]} />
        <meshStandardMaterial color="#9a9a94" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[-0.065, 0.015, 0.006]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.007, 0.007, 0.01, 12]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
      </mesh>
    </group>
  );
}

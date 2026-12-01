import { RoundedBox } from '@react-three/drei';
import {
  SolderingIron,
  Breadboard,
  Multimeter,
  CoffeeMug,
  SolderSpool,
  LooseScrews,
} from './Props';

const DESK_WIDTH = 7;
const DESK_DEPTH = 5;
const DESK_THICKNESS = 0.1;

const ESD_MAT_WIDTH = 4.4;
const ESD_MAT_DEPTH = 3.6;

/**
 * Dark workbench surface, an ESD mat under the laptop, and the decorative
 * low-poly props from CLAUDE.md §3 — arranged in a loose arc around the
 * laptop footprint (half-extents ~1.5 x 1.2) so each stays at least
 * partially in frame from the 3/4 hero camera.
 */
export default function Desk() {
  return (
    <group name="desk">
      <RoundedBox
        args={[DESK_WIDTH, DESK_THICKNESS, DESK_DEPTH]}
        radius={0.02}
        smoothness={2}
        position={[0, -DESK_THICKNESS / 2, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#2a2018" roughness={0.85} />
      </RoundedBox>

      {/* ESD mat — flush with the desk top, laptop and props rest on it */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 0]} receiveShadow>
        <planeGeometry args={[ESD_MAT_WIDTH, ESD_MAT_DEPTH]} />
        <meshStandardMaterial color="#1d2d27" roughness={0.75} />
      </mesh>

      <Breadboard position={[-1.8, 0, 0.9]} />
      <Multimeter position={[-2.2, 0, -0.1]} />
      <SolderingIron position={[1.8, 0, -1.4]} />
      <CoffeeMug position={[1.9, 0, 1.0]} />
      <SolderSpool position={[0.4, 0, 1.7]} />
      <LooseScrews position={[-0.5, 0, 1.65]} />
    </group>
  );
}

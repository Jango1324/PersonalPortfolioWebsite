import { RoundedBox } from '@react-three/drei';
import {
  SolderingIron,
  Breadboard,
  Multimeter,
  CoffeeMug,
  SolderSpool,
  LooseScrews,
  StickyNote,
} from './Props';

const DESK_WIDTH = 7;
const DESK_DEPTH = 5;
const DESK_THICKNESS = 0.1;

/** Dark workbench surface with the decorative low-poly props from CLAUDE.md §3. */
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

      <SolderingIron position={[1.7, 0, -0.4]} />
      <SolderSpool position={[1.55, 0, 0.3]} />
      <Breadboard position={[-1.9, 0, 0.5]} />
      <Multimeter position={[-1.5, 0, -0.9]} />
      <CoffeeMug position={[2.1, 0, 0.8]} />
      <LooseScrews position={[-0.9, 0, 1.3]} />
      <StickyNote position={[2.3, 0, -1.1]} />
    </group>
  );
}

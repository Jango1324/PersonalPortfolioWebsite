import { THUMBSCREW_WINDOW, THUMBSCREW_STAGGER, THUMBSCREW_SPIN_TURNS, THUMBSCREW_POP_DISTANCE, remap01 } from './caseOpen';
import { TOWER_WIDTH, TOWER_HEIGHT, TOWER_DEPTH, THUMBSCREW_RADIUS, THUMBSCREW_DEPTH } from './constants';

const SCREW_POSITIONS: [number, number, number][] = [
  [TOWER_WIDTH / 2 + THUMBSCREW_DEPTH / 2, TOWER_HEIGHT - 0.04, -TOWER_DEPTH / 2 + 0.03],
  [TOWER_WIDTH / 2 + THUMBSCREW_DEPTH / 2, TOWER_HEIGHT / 2, -TOWER_DEPTH / 2 + 0.03],
  [TOWER_WIDTH / 2 + THUMBSCREW_DEPTH / 2, 0.04, -TOWER_DEPTH / 2 + 0.03],
];

/**
 * 2-3 thumbscrews securing the side panel at the back edge. Each spins on
 * its own axis (unscrewing), pops outward a touch, and fades fully away —
 * staggered so they go one after another — before the door starts to swing
 * open (`SidePanel.tsx`'s later window) — CLAUDE.md §3 "Open it up path"
 * (Phase 6, replacing the earlier "line up beside the panel" explode).
 * Individual meshes rather than `Instances`: only 2-3 of them, cheap, and
 * each needs its own rotation/position/opacity rather than a shared one.
 */
export default function Thumbscrews({ caseOpen }: { caseOpen: number }) {
  return (
    <group name="thumbscrews">
      {SCREW_POSITIONS.map((base, i) => {
        const [start, end] = THUMBSCREW_WINDOW;
        const t = remap01(caseOpen, start + i * THUMBSCREW_STAGGER, end + i * THUMBSCREW_STAGGER);
        const opacity = 1 - t;
        if (opacity < 0.01) return null;
        const position: [number, number, number] = [base[0] + THUMBSCREW_POP_DISTANCE * t, base[1], base[2]];
        const spin = t * THUMBSCREW_SPIN_TURNS * Math.PI * 2;
        return (
          // Rotation order matters: spin around the cylinder's own native axis first
          // (rotation-y on the inner mesh, a cylinder's default axis), *then* reorient the
          // already-spun geometry sideways (the outer group's static rotation-z) — composing it
          // the other way (one Euler with both angles at once) tumbles instead of spinning in
          // place. The grip-ridge torus sits outside that spin group, in world space, same as
          // the original explode version — a few mm of ridge detail doesn't need to visibly
          // spin in sync to read correctly at this distance.
          <group key={i}>
            <group position={position} rotation-z={Math.PI / 2}>
              <mesh rotation-y={spin} castShadow>
                <cylinderGeometry args={[THUMBSCREW_RADIUS, THUMBSCREW_RADIUS, THUMBSCREW_DEPTH, 10]} />
                <meshStandardMaterial color="#c0c0c0" metalness={0.7} roughness={0.35} transparent opacity={opacity} />
              </mesh>
            </group>
            {/* Knurled grip ridges on the head, suggested with a cross-slot */}
            <mesh position={[position[0] + THUMBSCREW_DEPTH / 2 + 0.001, position[1], position[2]]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[THUMBSCREW_RADIUS * 0.8, 0.0012, 6, 10]} />
              <meshStandardMaterial color="#8a8a86" metalness={0.6} roughness={0.4} transparent opacity={opacity} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

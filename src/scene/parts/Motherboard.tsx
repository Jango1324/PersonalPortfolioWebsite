import { Instance, Instances } from '@react-three/drei';
import { useAnimatedCanvasTexture } from '../canvasTexture';

const CHIPS: { position: [number, number]; size: [number, number] }[] = [
  { position: [0.045, 0.045], size: [0.018, 0.018] },
  { position: [-0.03, 0.055], size: [0.012, 0.012] },
  { position: [0.02, -0.03], size: [0.022, 0.014] },
  { position: [-0.055, -0.02], size: [0.01, 0.01] },
];

const CAPACITORS: [number, number][] = [
  [0.04, 0.0],
  [0.05, 0.0],
  [0.04, 0.012],
  [0.05, 0.012],
  [0.045, -0.012],
];

/** Three expansion-slot footprints along the board's lower edge, suggesting
 * ISA (cream, long), a short PCI-style slot (black), and AGP (brown) —
 * cosmetic set dressing, not literally where `SoundCard`/`Gpu` plug in
 * (those live at their own fixed assembled positions elsewhere in the case). */
const SLOTS: { x: number; length: number; color: string }[] = [
  { x: -0.06, length: 0.09, color: '#d8d2c0' },
  { x: 0.02, length: 0.05, color: '#1c1c1c' },
  { x: 0.065, length: 0.045, color: '#6b4a2a' },
];

/** Thin reference lines + a couple of silkscreen labels, drawn once — a baked canvas texture
 * is far cheaper than real trace geometry for this level of detail. */
function drawSilkscreen(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#1f6f4a';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(214, 245, 224, 0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    const y = (i / 14) * h;
    ctx.moveTo(0, y);
    ctx.lineTo(w * (0.3 + 0.5 * Math.sin(i)), y);
    ctx.stroke();
  }
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    const x = (i / 10) * w;
    ctx.moveTo(x, h * 0.1);
    ctx.lineTo(x, h * (0.5 + 0.3 * Math.cos(i)));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(214, 245, 224, 0.75)';
  ctx.font = '7px monospace';
  ctx.fillText('ZH-486 REV A', w * 0.04, h * 0.95);
  ctx.fillText('CPU0', w * 0.56, h * 0.42);
  ctx.fillText('DIMM0', w * 0.72, h * 0.2);
}

/** Motherboard — UAE National Robotics Team project (CLAUDE.md §3 table). Fixed in its assembled
 * position, revealed by the side-panel door opening — chips, a capacitor cluster, slot
 * footprints and a baked silkscreen texture bring it up to "authentic, highly detailed" for
 * Phase 6's case interior. */
export default function Motherboard({ position }: { position: [number, number, number] }) {
  const silkscreen = useAnimatedCanvasTexture(256, 256, drawSilkscreen, { animate: false });

  return (
    <group name="motherboard" position={position} rotation-y={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.16, 0.0016]} />
        <meshStandardMaterial map={silkscreen} roughness={0.55} />
      </mesh>

      {/* Gold-pad component footprints */}
      {[
        [-0.05, 0.05],
        [0.04, 0.03],
        [-0.02, -0.04],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.0011]}>
          <boxGeometry args={[0.025, 0.025, 0.001]} />
          <meshStandardMaterial color="#c9a227" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}

      {/* IC chips — black packages with a thin pin-row suggested by the body's own edge bevel.
          Board surface sits at z = board half-thickness (0.0008); each part's own half-thickness
          puts it flush against that surface rather than floating or clipping into it. */}
      {CHIPS.map(({ position: [x, y], size: [sx, sy] }, i) => (
        <mesh key={i} position={[x, y, 0.0017]}>
          <boxGeometry args={[sx, sy, 0.0018]} />
          <meshStandardMaterial color="#13120f" roughness={0.4} />
        </mesh>
      ))}

      {/* Electrolytic capacitor cluster */}
      <Instances limit={CAPACITORS.length} castShadow>
        <cylinderGeometry args={[0.0032, 0.0032, 0.007, 10]} />
        <meshStandardMaterial color="#8a8a86" metalness={0.5} roughness={0.35} />
        {CAPACITORS.map(([x, y], i) => (
          <Instance key={i} position={[x, y, 0.0043]} rotation={[Math.PI / 2, 0, 0]} />
        ))}
      </Instances>

      {/* Expansion-slot footprints */}
      {SLOTS.map(({ x, length, color }, i) => (
        <mesh key={i} position={[x, -0.065, 0.0017]}>
          <boxGeometry args={[length, 0.006, 0.0018]} />
          <meshStandardMaterial color={color} roughness={0.5} metalness={0.1} />
        </mesh>
      ))}

      {/* CPU socket — a raised square with a corner notch pin suggested by a tiny chamfer dot */}
      <mesh position={[0.045, 0.045, 0.0014]}>
        <boxGeometry args={[0.024, 0.024, 0.0012]} />
        <meshStandardMaterial color="#d8d2c0" roughness={0.6} />
      </mesh>
      <mesh position={[0.045 - 0.009, 0.045 + 0.009, 0.002]}>
        <circleGeometry args={[0.0015, 8]} />
        <meshStandardMaterial color="#9a9a94" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* RAM slots — two thin raised sockets near the DIMM silkscreen label */}
      {[0.065, 0.072].map((x, i) => (
        <mesh key={i} position={[x, 0.075, 0.0017]}>
          <boxGeometry args={[0.004, 0.09, 0.0018]} />
          <meshStandardMaterial color="#141414" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

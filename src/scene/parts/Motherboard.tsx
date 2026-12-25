import { Instance, Instances } from '@react-three/drei';
import { useAnimatedCanvasTexture } from '../canvasTexture';
import { theme } from '../../app/theme';

/**
 * Board footprint — CLAUDE.md §3 "Physical layout" (Phase 6c): a large ATX-proportioned PCB
 * that fills most of the far inner wall, not the small ~16cm square from Phase 6. Authored here
 * in the board's own local frame (origin at centre, thin local-Z = the board's face normal) the
 * same way Phase 6 did; `Tower.tsx` applies the `rotation-y={Math.PI / 2}` that stands it up
 * against the far wall, which maps local-X → world -Z (so +local-X is the case's **back** edge,
 * where the I/O shield and expansion-slot column sit) and leaves local-Y → world Y directly (so
 * +local-Y is **up**).
 */
const BOARD_WIDTH = 0.32;
const BOARD_HEIGHT = 0.3;
const BOARD_THICKNESS = 0.0022;

const CHIPS: { position: [number, number]; size: [number, number] }[] = [
  { position: [-0.1, -0.09], size: [0.018, 0.012] }, // BIOS
  { position: [0.02, -0.015], size: [0.03, 0.022] }, // chipset die (heatsink sits on top separately)
  { position: [-0.06, 0.1], size: [0.014, 0.014] },
  { position: [-0.1, 0.03], size: [0.012, 0.018] },
];

/** VRM capacitor cluster around the CPU socket, plus a second cluster near the ATX power
 * connector — real boards cluster electrolytics wherever current demand is highest. */
const CAPACITORS: [number, number][] = [
  [0.06, 0.1],
  [0.075, 0.1],
  [0.06, 0.085],
  [0.075, 0.085],
  [0.06, 0.04],
  [0.075, 0.04],
  [0.06, 0.025],
  [0.075, 0.025],
  [-0.07, 0.11],
  [-0.06, 0.11],
];

/** 3 white PCI, 1 brown AGP, 2 black ISA — stacked near the back (+local-X) edge where the
 * expansion-slot column sits, each slot's own length running along local-X (world Z) to match a
 * real board; the ISA pair sits a shade longer, extending further toward the front, since
 * PCI/ISA combo slots were common on boards this era. These are cosmetic silkscreen/slot
 * footprints — `Gpu`/`SoundCard` are separate meshes positioned at their own fixed spot in
 * `Tower.tsx`, not literally plugged in here. */
const SLOTS: { y: number; xStart: number; xEnd: number; color: string }[] = [
  { y: -0.04, xStart: 0.0, xEnd: 0.145, color: '#e8e4d8' }, // PCI
  { y: -0.065, xStart: 0.0, xEnd: 0.145, color: '#e8e4d8' }, // PCI
  { y: -0.09, xStart: 0.02, xEnd: 0.145, color: '#e8e4d8' }, // PCI
  { y: -0.115, xStart: -0.03, xEnd: 0.11, color: '#6b4a2a' }, // AGP (brown)
  { y: -0.04 + 0.012, xStart: -0.05, xEnd: 0.0, color: '#141414' }, // ISA (black, paired behind the first PCI)
  { y: -0.065 + 0.012, xStart: -0.05, xEnd: 0.0, color: '#141414' }, // ISA (black, paired behind the second PCI)
];

/** 3 DIMM slot footprints near the CPU, running along local-X — only 2 are populated with an
 * actual `Ram` mesh (positioned separately in `Tower.tsx`), the third stays empty set dressing. */
const DIMM_ROWS = [0.14, 0.155, 0.17];

/** Thin reference lines + silkscreen labels, drawn once onto a baked canvas texture — far
 * cheaper than real trace geometry at this level of board detail. */
function drawSilkscreen(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#1f6f4a';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(214, 245, 224, 0.45)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 22; i++) {
    ctx.beginPath();
    const y = (i / 22) * h;
    ctx.moveTo(0, y);
    ctx.lineTo(w * (0.25 + 0.6 * Math.abs(Math.sin(i * 1.3))), y);
    ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    const x = (i / 16) * w;
    ctx.moveTo(x, h * 0.05);
    ctx.lineTo(x, h * (0.4 + 0.35 * Math.abs(Math.cos(i * 0.9))));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(214, 245, 224, 0.8)';
  ctx.font = '8px monospace';
  ctx.fillText('ZH-486 REV A', w * 0.03, h * 0.97);
  ctx.fillText('CPU0', w * 0.48, h * 0.32);
  ctx.fillText('DIMM0-2', w * 0.63, h * 0.26);
  ctx.fillText('PCI', w * 0.84, h * 0.6);
  ctx.fillText('AGP', w * 0.8, h * 0.78);
}

/**
 * Motherboard — UAE National Robotics Team project (CLAUDE.md §3 table). Fixed in its assembled
 * position, flush against the far inner wall — CPU socket + chipset + BIOS + CMOS battery,
 * capacitor rows, 3 PCI + 1 AGP + 2 ISA slot footprints, 3 DIMM slots, an I/O shield cluster and
 * IDE/ATX headers bring it up to "instantly recognizable" for Phase 6c's case interior.
 */
export default function Motherboard({ position }: { position: [number, number, number] }) {
  const silkscreen = useAnimatedCanvasTexture(512, 480, drawSilkscreen, { animate: false });

  return (
    <group name="motherboard" position={position} rotation-y={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[BOARD_WIDTH, BOARD_HEIGHT, BOARD_THICKNESS]} />
        <meshStandardMaterial map={silkscreen} roughness={0.42} metalness={0.05} />
      </mesh>

      {/* Gold-pad component footprints scattered where a chip or connector would sit */}
      <Instances limit={3}>
        <boxGeometry args={[0.02, 0.02, 0.001]} />
        <meshStandardMaterial color="#c9a227" metalness={0.7} roughness={0.3} />
        <Instance position={[-0.1, -0.02, 0.0012]} />
        <Instance position={[0.1, -0.02, 0.0012]} />
        <Instance position={[-0.03, 0.12, 0.0012]} />
      </Instances>

      {/* IC chips — BIOS, chipset die, misc logic. One shared unit-box geometry, scaled per
          instance so each chip keeps its own footprint without its own draw call. */}
      <Instances limit={CHIPS.length}>
        <boxGeometry args={[1, 1, 0.0018]} />
        <meshStandardMaterial color="#13120f" roughness={0.4} />
        {CHIPS.map(({ position: [x, y], size: [sx, sy] }, i) => (
          <Instance key={i} position={[x, y, BOARD_THICKNESS / 2 + 0.0009]} scale={[sx, sy, 1]} />
        ))}
      </Instances>

      {/* Chipset heatsink — a small finned silver block sitting on top of the chipset die */}
      <mesh position={[0.02, -0.015, BOARD_THICKNESS / 2 + 0.003]} castShadow>
        <boxGeometry args={[0.034, 0.026, 0.005]} />
        <meshStandardMaterial color="#b8b8b4" metalness={0.75} roughness={0.3} />
      </mesh>

      {/* CMOS coin battery — bright silver disc */}
      <mesh position={[-0.12, 0.1, BOARD_THICKNESS / 2 + 0.0013]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.009, 0.009, 0.0022, 20]} />
        <meshStandardMaterial color="#dcdcd6" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Electrolytic capacitor clusters */}
      <Instances limit={CAPACITORS.length} castShadow>
        <cylinderGeometry args={[0.0042, 0.0042, 0.009, 10]} />
        <meshStandardMaterial color="#8a8a86" metalness={0.5} roughness={0.35} />
        {CAPACITORS.map(([x, y], i) => (
          <Instance
            key={i}
            position={[x, y, BOARD_THICKNESS / 2 + 0.0046]}
            rotation={[Math.PI / 2, 0, 0]}
          />
        ))}
      </Instances>

      {/* Expansion-slot footprints — 3 PCI (white), 1 AGP (brown), 2 ISA (black). One shared
          unit-box geometry, stretched + coloured per instance. */}
      <Instances limit={SLOTS.length}>
        <boxGeometry args={[1, 0.008, 0.0018]} />
        <meshStandardMaterial roughness={0.5} metalness={0.1} />
        {SLOTS.map(({ y, xStart, xEnd, color }, i) => (
          <Instance
            key={i}
            position={[(xStart + xEnd) / 2, y, BOARD_THICKNESS / 2 + 0.0009]}
            scale={[xEnd - xStart, 1, 1]}
            color={color}
          />
        ))}
      </Instances>

      {/* CPU socket — upper-middle of the board: a raised cream/brown square with a corner
          lever tab and a faint pin-grid suggested by the socket's own flat colour change. */}
      <mesh position={[0.02, 0.07, BOARD_THICKNESS / 2 + 0.0007]}>
        <boxGeometry args={[0.046, 0.046, 0.0014]} />
        <meshStandardMaterial color="#cdb48c" roughness={0.55} />
      </mesh>
      <mesh position={[0.02 - 0.026, 0.07 + 0.026, BOARD_THICKNESS / 2 + 0.0015]}>
        <boxGeometry args={[0.014, 0.004, 0.0015]} />
        <meshStandardMaterial color="#9a9a94" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* DIMM slots — 3 footprints near the CPU's right (+local-X), 2 populated by a real `Ram`
          mesh positioned separately in `Tower.tsx`. */}
      <Instances limit={DIMM_ROWS.length}>
        <boxGeometry args={[0.11, 0.004, 0.0018]} />
        <meshStandardMaterial color="#141414" roughness={0.5} />
        {DIMM_ROWS.map((y, i) => (
          <Instance key={i} position={[0.09, y, BOARD_THICKNESS / 2 + 0.0009]} />
        ))}
      </Instances>

      {/* I/O shield cluster — back-top corner (+local-X, +local-Y): a grey backplate with a
          couple of colour-coded legacy ports. Kept clear of the DIMM slots above it
          (y ≥ 0.14) and the CPU socket beside it. */}
      <group position={[0.14, 0.09, 0]}>
        <mesh position={[0, 0, BOARD_THICKNESS / 2 + 0.0015]} castShadow>
          <boxGeometry args={[0.03, 0.09, 0.003]} />
          <meshStandardMaterial color="#aeaeA8" metalness={0.6} roughness={0.4} />
        </mesh>
        <Instances limit={2}>
          <cylinderGeometry args={[0.006, 0.006, 0.006, 14]} />
          <meshStandardMaterial roughness={0.4} />
          <Instance
            position={[0, 0.028, BOARD_THICKNESS / 2 + 0.003]}
            rotation={[Math.PI / 2, 0, 0]}
            color="#7a3fa0"
          />
          <Instance
            position={[0, 0.01, BOARD_THICKNESS / 2 + 0.003]}
            rotation={[Math.PI / 2, 0, 0]}
            color="#2f8a3c"
          />
        </Instances>
        <mesh position={[0, -0.012, BOARD_THICKNESS / 2 + 0.0027]}>
          <boxGeometry args={[0.022, 0.009, 0.004]} />
          <meshStandardMaterial color="#5a2a2a" roughness={0.45} />
        </mesh>
        <mesh position={[0, -0.03, BOARD_THICKNESS / 2 + 0.0027]}>
          <boxGeometry args={[0.022, 0.006, 0.004]} />
          <meshStandardMaterial color="#9a9a94" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>

      {/* ATX 20-pin power header + IDE/floppy pin headers — front-lower, where the ribbon and
          power-cable bundles in `RibbonCables.tsx` actually terminate. */}
      <mesh position={[-0.1, 0.1, BOARD_THICKNESS / 2 + 0.0017]}>
        <boxGeometry args={[0.014, 0.034, 0.005]} />
        <meshStandardMaterial color="#e8e4d8" roughness={0.5} />
      </mesh>
      <Instances limit={2}>
        <boxGeometry args={[0.03, 0.01, 0.0024]} />
        <meshStandardMaterial color="#141414" roughness={0.5} />
        <Instance position={[-0.11, -0.09, BOARD_THICKNESS / 2 + 0.0012]} />
        <Instance position={[-0.11, -0.105, BOARD_THICKNESS / 2 + 0.0012]} />
      </Instances>

      {/* Gold edge-connector hint strip along the bottom — a nod to the board's own mounting
          edge detail, matching the brushed look of the capacitors/slots above it. */}
      <mesh position={[0, -BOARD_HEIGHT / 2 + 0.004, BOARD_THICKNESS / 2 + 0.0006]}>
        <boxGeometry args={[BOARD_WIDTH - 0.03, 0.003, 0.0012]} />
        <meshStandardMaterial color={theme.pcbGreen} roughness={0.35} metalness={0.1} />
      </mesh>
    </group>
  );
}

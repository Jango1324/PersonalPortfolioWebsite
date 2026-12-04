import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances, RoundedBox } from '@react-three/drei';
import type { Mesh, MeshStandardMaterial, Texture } from 'three';
import { theme } from '../../app/theme';
import { useRoughnessNoiseTexture } from '../pcMaterials';
import { useAnimatedCanvasTexture } from '../canvasTexture';
import Motherboard from '../parts/Motherboard';
import Psu from '../parts/Psu';
import Ram from '../parts/Ram';
import HeatsinkFan from '../parts/HeatsinkFan';
import SoundCard from '../parts/SoundCard';
import Hdd from '../parts/Hdd';
import CdromDrive from '../parts/CdromDrive';
import FloppyDrive from '../parts/FloppyDrive';
import Gpu from '../parts/Gpu';
import RibbonCables, { type CableRun } from '../parts/RibbonCables';
import Hotspot from './Hotspot';
import {
  TOWER_WIDTH,
  TOWER_HEIGHT,
  TOWER_DEPTH,
  TOWER_CORNER_RADIUS,
  PANEL_THICKNESS,
} from './constants';

const VENT_ROWS = 6;
const VENT_COLS = 3;
const vents: [number, number][] = [];
for (let r = 0; r < VENT_ROWS; r++) {
  for (let c = 0; c < VENT_COLS; c++) {
    vents.push([-0.03 + c * 0.018, 0.1 + r * 0.018]);
  }
}

/** "UBC EE" + lightning bolt + "ESP32 INSIDE" baked into one texture — one draw call instead of three Text meshes. */
function drawStickers(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#0e140f';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.accent;
  ctx.font = 'bold 20px monospace';
  ctx.fillText('UBC EE', w * 0.22, h / 2);
  ctx.fillStyle = theme.warn;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('⚡', w * 0.5, h / 2);
  ctx.fillStyle = theme.muted;
  ctx.font = 'bold 11px monospace';
  ctx.fillText('ESP32', w * 0.78, h / 2 - 8);
  ctx.fillText('INSIDE', w * 0.78, h / 2 + 8);
}

/**
 * Fixed, assembled positions for every internal part — a real ATX mid-tower layout viewed from
 * the open side (CLAUDE.md §3 "Physical layout", Phase 6c): the motherboard lies flat against
 * the far wall filling most of it; the GPU/sound card plug perpendicular into its lower-half
 * slots, sticking out toward the viewer with their brackets toward the back; the CPU+heatsink
 * sits upper-middle with RAM to its right; the PSU occupies the top-back corner; the drive bays
 * (CD-ROM/floppy) stay top-front, with the HDD moved down into its own 3.5" cage lower-front.
 * Nothing here moves — revealed by the side-panel door opening (`SidePanel.tsx`), never by
 * motion of its own.
 */
const MOTHERBOARD_POS: [number, number, number] = [-0.095, 0.2, -0.01];
const RAM_POS: [number, number, number] = [-0.091, 0.355, -0.1];
const HEATSINK_POS: [number, number, number] = [-0.077, 0.27, -0.03];
const SOUND_CARD_POS: [number, number, number] = [-0.082, 0.15, -0.125];
const GPU_POS: [number, number, number] = [-0.069, 0.14, -0.1];
const PSU_POS: [number, number, number] = [0, 0.399, -0.147];
const HDD_POS: [number, number, number] = [0.02, 0.1, 0.1];
const CDROM_POS: [number, number, number] = [0, TOWER_HEIGHT - 0.09, TOWER_DEPTH / 2 - 0.1];
const FLOPPY_POS: [number, number, number] = [0, TOWER_HEIGHT - 0.145, TOWER_DEPTH / 2 - 0.1];

/**
 * Cable endpoints — where a real ribbon or power lead actually terminates on each part, not an
 * arbitrary floating spot (CLAUDE.md §3 "Physical layout": "nothing floats. Everything is
 * attached to something."). Hand-picked from each part's own assembled position/geometry above,
 * same spirit as `FOCUS_CAMERA_OFFSETS` in `sceneConstants.ts` — approximate, not derived live
 * from the part meshes themselves.
 */
const MOBO_IDE_HEADER: [number, number, number] = [-0.091, 0.1025, 0.1];
const MOBO_ATX_HEADER: [number, number, number] = [-0.093, 0.3, 0.09];
const HDD_CONNECTOR: [number, number, number] = [0.02, 0.1, 0.0265];
const CDROM_CONNECTOR: [number, number, number] = [
  0,
  TOWER_HEIGHT - 0.09,
  TOWER_DEPTH / 2 - 0.1 - 0.095,
];
const FLOPPY_CONNECTOR: [number, number, number] = [
  0,
  TOWER_HEIGHT - 0.145,
  TOWER_DEPTH / 2 - 0.1 - 0.0735,
];
const PSU_CABLE_EXIT: [number, number, number] = [0, 0.399 - 0.086 / 2 - 0.01, -0.147];
/** The `ribbonCables` hotspot's own anchor — every cable run below is expressed relative to
 * this point. Chosen near the drives, where most of the runs converge. */
const RIBBON_ANCHOR = HDD_CONNECTOR;

function sub(a: [number, number, number], b: [number, number, number]): [number, number, number] {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
/** A gentle droop partway between two points, so a cable reads as hanging/routed rather than a
 * perfectly rigid straight rod. */
function sag(
  a: [number, number, number],
  b: [number, number, number],
  amount = 0.02,
): [number, number, number] {
  return [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - amount, (a[2] + b[2]) / 2];
}
function relRun(
  anchor: [number, number, number],
  a: [number, number, number],
  b: [number, number, number],
  s = 0.02,
) {
  return [sub(a, anchor), sub(sag(a, b, s), anchor), sub(b, anchor)] as [number, number, number][];
}

const CABLE_RUNS: CableRun[] = [
  {
    kind: 'ribbon',
    color: '#c0c0b8',
    size: 0.02,
    points: relRun(RIBBON_ANCHOR, MOBO_IDE_HEADER, HDD_CONNECTOR),
  },
  {
    kind: 'ribbon',
    color: '#c0c0b8',
    size: 0.02,
    points: relRun(RIBBON_ANCHOR, MOBO_IDE_HEADER, CDROM_CONNECTOR),
  },
  {
    kind: 'ribbon',
    color: '#b8b8b0',
    size: 0.013,
    points: relRun(RIBBON_ANCHOR, MOBO_IDE_HEADER, FLOPPY_CONNECTOR),
  },
  {
    kind: 'round',
    color: '#2a2a2a',
    size: 0.0045,
    points: relRun(RIBBON_ANCHOR, PSU_CABLE_EXIT, MOBO_ATX_HEADER, 0.03),
  },
  {
    kind: 'round',
    color: '#2a2a2a',
    size: 0.0035,
    points: relRun(RIBBON_ANCHOR, PSU_CABLE_EXIT, HDD_CONNECTOR, 0.03),
  },
];

interface TowerProps {
  /** Only hotspots respond to hover/click once the interior view has settled. */
  interactive: boolean;
}

/**
 * Six per-face materials (box geometry's own face-group order: +x, -x, +y,
 * -y, +z, -z) for a thin wall slab that's beige plastic on its exterior face
 * and mid-grey galvanized steel on its interior-facing one — CLAUDE.md §3
 * "Open it up path" (Phase 2h): the case's interior read as overexposed
 * pure white partly because these walls reused the cream exterior material
 * on the face the cavity camera actually sees. The four thin edge faces
 * (the panel's own thickness) stay exterior beige — they're a few
 * millimetres wide and never read as a distinct surface.
 */
function wallFaceMaterials(interiorFaceIndex: number, noise: Texture) {
  return Array.from({ length: 6 }, (_, i) => {
    const interior = i === interiorFaceIndex;
    return (
      <meshStandardMaterial
        key={i}
        attach={`material-${i}`}
        color={interior ? theme.interiorSteel : theme.pcPlastic}
        roughness={interior ? 0.5 : 0.6}
        roughnessMap={noise}
        metalness={interior ? 0.25 : 0.05}
      />
    );
  });
}

/**
 * Beige mid-tower case. The outer shell is built as separate wall slabs
 * (front/back/top/bottom/far side) rather than one sealed box, deliberately
 * leaving the near (+X) face unwalled — that's where the hinged door
 * (`SidePanel.tsx`) lives, so there's a real cavity behind it rather than a
 * shell that simply fades out. Every internal part sits at its fixed,
 * assembled position (no explode offsets) and is revealed by the door
 * opening (`SidePanel.tsx` occludes them while closed), not by moving
 * itself — CLAUDE.md §3 "Open it up path" (Phase 6).
 */
export default function Tower({ interactive }: TowerProps) {
  const hddLedRef = useRef<Mesh>(null);
  const powerLedRef = useRef<Mesh>(null);
  const noise = useRoughnessNoiseTexture();
  const stickerTexture = useAnimatedCanvasTexture(160, 48, drawStickers, { animate: false });

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (hddLedRef.current) {
      const mat = hddLedRef.current.material as MeshStandardMaterial;
      // Idle flicker, standing in for real disk activity until Phase 3 wires poweringOn.
      mat.emissiveIntensity = Math.random() < 0.04 ? 1.2 : 0.3 + 0.1 * Math.sin(t * 2);
    }
    if (powerLedRef.current) {
      const mat = powerLedRef.current.material as MeshStandardMaterial;
      // Slow idle pulse — CLAUDE.md §3 "Idle: the power LED pulses".
      mat.emissiveIntensity = 0.5 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.4));
    }
  });

  const wallMaterial = (
    <meshStandardMaterial
      color={theme.pcPlastic}
      roughness={0.6}
      roughnessMap={noise}
      metalness={0.05}
    />
  );

  return (
    <group name="tower">
      {/* Front wall — the beige face the bezel overlay group below sits on top of. */}
      <RoundedBox
        args={[TOWER_WIDTH, TOWER_HEIGHT, PANEL_THICKNESS]}
        radius={TOWER_CORNER_RADIUS}
        smoothness={4}
        position={[0, TOWER_HEIGHT / 2, TOWER_DEPTH / 2 - PANEL_THICKNESS / 2]}
        castShadow
        receiveShadow
      >
        {wallMaterial}
      </RoundedBox>
      {/* Back wall — interior face (+z, facing into the cavity) is grey steel. */}
      <mesh
        position={[0, TOWER_HEIGHT / 2, -TOWER_DEPTH / 2 + PANEL_THICKNESS / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[TOWER_WIDTH, TOWER_HEIGHT, PANEL_THICKNESS]} />
        {wallFaceMaterials(4, noise)}
      </mesh>
      {/* Top wall — interior face (−y, the cavity's ceiling) is grey steel. */}
      <mesh position={[0, TOWER_HEIGHT - PANEL_THICKNESS / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[TOWER_WIDTH, PANEL_THICKNESS, TOWER_DEPTH]} />
        {wallFaceMaterials(3, noise)}
      </mesh>
      {/* Bottom wall — interior face (+y, the cavity's floor) is grey steel. */}
      <mesh position={[0, PANEL_THICKNESS / 2, 0]} receiveShadow>
        <boxGeometry args={[TOWER_WIDTH, PANEL_THICKNESS, TOWER_DEPTH]} />
        {wallFaceMaterials(2, noise)}
      </mesh>
      {/* Far (−X) side wall — opposite the hinged door, stays shut always. Interior face (+x,
          the cavity's far wall as seen through the open door) is grey steel. */}
      <mesh
        position={[-TOWER_WIDTH / 2 + PANEL_THICKNESS / 2, TOWER_HEIGHT / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[PANEL_THICKNESS, TOWER_HEIGHT, TOWER_DEPTH]} />
        {wallFaceMaterials(0, noise)}
      </mesh>

      {/* Front bezel, a hair proud of the front wall */}
      <group position={[0, 0, TOWER_DEPTH / 2 + 0.0005]}>
        {/* 5.25" drive bays: CD-ROM (upper) + floppy (lower) — thin flush overlays, too
            shallow for a cast shadow to read at this scale (CLAUDE.md §3 perf budget) */}
        <mesh position={[0, TOWER_HEIGHT - 0.09, 0]}>
          <boxGeometry args={[TOWER_WIDTH - 0.03, 0.045, 0.002]} />
          <meshStandardMaterial color="#141414" roughness={0.5} />
        </mesh>
        <mesh position={[0, TOWER_HEIGHT - 0.09, 0.0015]}>
          <boxGeometry args={[TOWER_WIDTH - 0.045, 0.004, 0.0015]} />
          <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.5} />
        </mesh>
        <mesh position={[0, TOWER_HEIGHT - 0.145, 0]}>
          <boxGeometry args={[TOWER_WIDTH - 0.03, 0.03, 0.002]} />
          <meshStandardMaterial color="#141414" roughness={0.5} />
        </mesh>

        {/* Vent grille, lower front */}
        <Instances limit={vents.length}>
          <circleGeometry args={[0.003, 8]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.4} />
          {vents.map(([x, y], i) => (
            <Instance key={i} position={[x, y, 0]} />
          ))}
        </Instances>

        {/* Power + reset buttons — small enough a cast shadow is invisible at this scale,
            so both skip the extra shadow-map draw call (CLAUDE.md §3 perf budget) */}
        <mesh position={[-0.04, 0.07, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.009, 0.009, 0.006, 16]} />
          <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.5} />
        </mesh>
        <mesh position={[-0.015, 0.07, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.005, 0.005, 0.005, 16]} />
          <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.5} />
        </mesh>
        {/* HDD activity LED */}
        <mesh ref={hddLedRef} position={[0.015, 0.07, 0]}>
          <boxGeometry args={[0.006, 0.0025, 0.002]} />
          <meshStandardMaterial
            color={theme.danger}
            emissive={theme.danger}
            emissiveIntensity={0.4}
            toneMapped={false}
          />
        </mesh>
        {/* Power LED — pulses gently while idle */}
        <mesh ref={powerLedRef} position={[0.03, 0.07, 0]}>
          <boxGeometry args={[0.006, 0.0025, 0.002]} />
          <meshStandardMaterial
            color={theme.accent}
            emissive={theme.accent}
            emissiveIntensity={0.7}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Stickers, below the drive bays: "UBC EE", a lightning bolt, "ESP32 inside" —
          baked into one canvas texture instead of a plane + 3 separate Text draws. */}
      <mesh position={[0, 0.2, TOWER_DEPTH / 2 + 0.0006]}>
        <planeGeometry args={[0.09, 0.028]} />
        <meshStandardMaterial map={stickerTexture} roughness={0.8} />
      </mesh>

      {/* Internals — always present, revealed by the door opening (occluded by `SidePanel.tsx`
          while closed) rather than gated on a progress threshold. No labels by default
          (CLAUDE.md §3 "Open it up path") — Hotspot only shows its terminal-style callout on
          hover. Non-project parts use the same Hotspot (hover-only, no `projectTitle`) rather
          than a separate shared DimGroup — each already dims itself against the shared
          `hoveredPart` value. */}
      <Hotspot
        id="motherboard"
        position={MOTHERBOARD_POS}
        devicePath="/dev/motherboard"
        projectTitle="UAE National Robotics Team"
        enabled={interactive}
      >
        <Motherboard position={[0, 0, 0]} />
      </Hotspot>

      <Hotspot
        id="ram"
        position={RAM_POS}
        devicePath="/dev/ram0"
        projectTitle="Skills"
        enabled={interactive}
      >
        <Ram position={[0, 0, 0]} />
      </Hotspot>

      <Hotspot
        id="heatsinkFan"
        position={HEATSINK_POS}
        devicePath="/dev/fan0"
        projectTitle="Bell 407 Helicopter Engine"
        enabled={interactive}
      >
        <HeatsinkFan position={[0, 0, 0]} />
      </Hotspot>

      <Hotspot
        id="soundCard"
        position={SOUND_CARD_POS}
        devicePath="/dev/snd0"
        projectTitle="JPod"
        enabled={interactive}
      >
        <SoundCard position={[0, 0, 0]} />
      </Hotspot>

      <Hotspot
        id="gpu"
        position={GPU_POS}
        devicePath="/dev/gpu0"
        projectTitle="Vision-Assisted Pedestrian Detection"
        enabled={interactive}
      >
        <Gpu position={[0, 0, 0]} />
      </Hotspot>

      <Hotspot
        id="psu"
        position={PSU_POS}
        devicePath="/dev/psu0"
        projectTitle="About / Education"
        enabled={interactive}
      >
        <Psu position={[0, 0, 0]} />
      </Hotspot>

      <Hotspot
        id="hdd"
        position={HDD_POS}
        devicePath="/dev/hdd0"
        deviceLabel="ide hard disk"
        enabled={interactive}
      >
        <Hdd position={[0, 0, 0]} />
      </Hotspot>
      <Hotspot
        id="cdromDrive"
        position={CDROM_POS}
        devicePath="/dev/cdrom0"
        deviceLabel="cd-rom drive"
        enabled={interactive}
      >
        <CdromDrive position={[0, 0, 0]} />
      </Hotspot>
      <Hotspot
        id="floppyDrive"
        position={FLOPPY_POS}
        devicePath="/dev/fd0"
        deviceLabel="3.5 inch floppy"
        enabled={interactive}
      >
        <FloppyDrive position={[0, 0, 0]} />
      </Hotspot>
      <Hotspot
        id="ribbonCables"
        position={RIBBON_ANCHOR}
        devicePath="/dev/ribbon0"
        deviceLabel="ide ribbon + power cables"
        enabled={interactive}
      >
        <RibbonCables runs={CABLE_RUNS} />
      </Hotspot>
    </group>
  );
}

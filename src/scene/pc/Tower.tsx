import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances, RoundedBox } from '@react-three/drei';
import type { Mesh, MeshStandardMaterial } from 'three';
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
import RibbonCables from '../parts/RibbonCables';
import Hotspot from './Hotspot';
import DimGroup from './DimGroup';
import BlueprintGrid from './BlueprintGrid';
import { useAppStore } from '../../state/store';
import { PART_EXPLODE, remap01 } from './explodeConstants';
import { TOWER_WIDTH, TOWER_HEIGHT, TOWER_DEPTH, TOWER_CORNER_RADIUS } from './constants';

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

function offsetPosition(base: [number, number, number], explode: number, key: keyof typeof PART_EXPLODE): [number, number, number] {
  const step = PART_EXPLODE[key];
  const t = remap01(explode, step.window[0], step.window[1]);
  return [base[0] + step.offset[0] * t, base[1] + step.offset[1] * t, base[2] + step.offset[2] * t];
}

interface TowerProps {
  /** 0 = closed case, 1 = fully exploded — CLAUDE.md §3 "Open it up path". */
  explode: number;
  /** Only hotspots respond to hover/click once the teardown view has settled. */
  interactive: boolean;
}

/**
 * Beige mid-tower case: front bezel with power/reset buttons, HDD LED, 5.25"
 * drive bays, and a vent grille. The side panel and thumbscrews are separate
 * named components (see SidePanel.tsx / Thumbscrews.tsx). Its internals
 * explode outward along clean per-part axes as `explode` goes 0→1, each
 * project part getting a leader line + label and a click-to-focus hotspot —
 * CLAUDE.md §3 "Open it up path".
 */
export default function Tower({ explode, interactive }: TowerProps) {
  const hddLedRef = useRef<Mesh>(null);
  const powerLedRef = useRef<Mesh>(null);
  const noise = useRoughnessNoiseTexture();
  const stickerTexture = useAnimatedCanvasTexture(160, 48, drawStickers, { animate: false });
  const hoveredPart = useAppStore((s) => s.hoveredPart);
  const nonProjectDimmed = interactive && hoveredPart !== null;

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

  const motherboardPos = offsetPosition([-TOWER_WIDTH / 2 + 0.02, TOWER_HEIGHT * 0.5, 0], explode, 'motherboard');
  const ramPos = offsetPosition([-TOWER_WIDTH / 2 + 0.03, TOWER_HEIGHT * 0.6, 0.05], explode, 'ram');
  const heatsinkPos = offsetPosition([-TOWER_WIDTH / 2 + 0.05, TOWER_HEIGHT * 0.55, -0.02], explode, 'heatsinkFan');
  const soundCardPos = offsetPosition([-TOWER_WIDTH / 2 + 0.025, TOWER_HEIGHT * 0.38, -0.06], explode, 'soundCard');
  const gpuPos = offsetPosition([-TOWER_WIDTH / 2 + 0.025, TOWER_HEIGHT * 0.32, 0.08], explode, 'gpu');
  const psuPos = offsetPosition([0, TOWER_HEIGHT - 0.08, -TOWER_DEPTH / 2 + 0.1], explode, 'psu');
  const hddPos = offsetPosition([0.02, TOWER_HEIGHT * 0.75, TOWER_DEPTH / 2 - 0.12], explode, 'hdd');
  const cdromPos = offsetPosition([0, TOWER_HEIGHT - 0.09, TOWER_DEPTH / 2 - 0.1], explode, 'cdromDrive');
  const floppyPos = offsetPosition([0, TOWER_HEIGHT - 0.145, TOWER_DEPTH / 2 - 0.1], explode, 'floppyDrive');
  const ribbonPos = offsetPosition([-0.02, TOWER_HEIGHT * 0.6, 0.02], explode, 'ribbonCables');

  // The closed case (shell + front bezel) is the one thing that would otherwise occlude every
  // exploded internal (the motherboard especially, which doesn't move at all) — CAD exploded
  // views hide the housing entirely rather than leaving it semi-transparent (which, for this
  // RoundedBox's rounded-corner geometry, still read as solid rather than see-through — likely
  // overlapping edge geometry compounding even a low opacity back toward looking opaque). So
  // instead the whole closed-case group fades out and then fully unmounts, rather than just
  // changing material opacity on a shape that doesn't resolve transparency cleanly.
  const shellOpacity = Math.max(0, 1 - explode / 0.3);
  const shellVisible = explode < 0.32;

  return (
    <group name="tower">
      {shellVisible && (
        <>
          <RoundedBox
            args={[TOWER_WIDTH, TOWER_HEIGHT, TOWER_DEPTH]}
            radius={TOWER_CORNER_RADIUS}
            smoothness={4}
            position={[0, TOWER_HEIGHT / 2, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={theme.pcPlastic}
              roughness={0.6}
              roughnessMap={noise}
              metalness={0.05}
              transparent
              opacity={shellOpacity}
            />
          </RoundedBox>

          {/* Front bezel, a hair proud of the case front */}
          <group position={[0, 0, TOWER_DEPTH / 2 + 0.0005]}>
            {/* 5.25" drive bays: CD-ROM (upper) + floppy (lower) — thin flush overlays, too
                shallow for a cast shadow to read at this scale (CLAUDE.md §3 perf budget) */}
            <mesh position={[0, TOWER_HEIGHT - 0.09, 0]}>
              <boxGeometry args={[TOWER_WIDTH - 0.03, 0.045, 0.002]} />
              <meshStandardMaterial color="#141414" roughness={0.5} transparent opacity={shellOpacity} />
            </mesh>
            <mesh position={[0, TOWER_HEIGHT - 0.09, 0.0015]}>
              <boxGeometry args={[TOWER_WIDTH - 0.045, 0.004, 0.0015]} />
              <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.5} transparent opacity={shellOpacity} />
            </mesh>
            <mesh position={[0, TOWER_HEIGHT - 0.145, 0]}>
              <boxGeometry args={[TOWER_WIDTH - 0.03, 0.03, 0.002]} />
              <meshStandardMaterial color="#141414" roughness={0.5} transparent opacity={shellOpacity} />
            </mesh>

            {/* Vent grille, lower front */}
            <Instances limit={vents.length}>
              <circleGeometry args={[0.003, 8]} />
              <meshStandardMaterial color="#0a0a0a" roughness={0.4} transparent opacity={shellOpacity} />
              {vents.map(([x, y], i) => (
                <Instance key={i} position={[x, y, 0]} />
              ))}
            </Instances>

            {/* Power + reset buttons — small enough a cast shadow is invisible at this scale,
                so both skip the extra shadow-map draw call (CLAUDE.md §3 perf budget) */}
            <mesh position={[-0.04, 0.07, 0]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.009, 0.009, 0.006, 16]} />
              <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.5} transparent opacity={shellOpacity} />
            </mesh>
            <mesh position={[-0.015, 0.07, 0]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.005, 0.005, 0.005, 16]} />
              <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.5} transparent opacity={shellOpacity} />
            </mesh>
            {/* HDD activity LED */}
            <mesh ref={hddLedRef} position={[0.015, 0.07, 0]}>
              <boxGeometry args={[0.006, 0.0025, 0.002]} />
              <meshStandardMaterial
                color={theme.danger}
                emissive={theme.danger}
                emissiveIntensity={0.4}
                toneMapped={false}
                transparent
                opacity={shellOpacity}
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
                transparent
                opacity={shellOpacity}
              />
            </mesh>
          </group>

          {/* Stickers, below the drive bays: "UBC EE", a lightning bolt, "ESP32 inside" —
              baked into one canvas texture instead of a plane + 3 separate Text draws. */}
          <mesh position={[0, 0.2, TOWER_DEPTH / 2 + 0.0006]}>
            <planeGeometry args={[0.09, 0.028]} />
            <meshStandardMaterial map={stickerTexture} roughness={0.8} transparent opacity={shellOpacity} />
          </mesh>
        </>
      )}

      {/* Internals — only actually rendered once the explode has started. No labels by default
          (CLAUDE.md §3 "Open it up path") — Hotspot only shows its CAD callout on hover. */}
      {explode > 0.01 && (
        <>
          <BlueprintGrid opacity={remap01(explode, 0, 0.6)} />

          <Hotspot id="motherboard" position={motherboardPos} componentName="MOTHERBOARD" projectTitle="UAE National Robotics Team" enabled={interactive}>
            <Motherboard position={[0, 0, 0]} />
          </Hotspot>

          <Hotspot id="ram" position={ramPos} componentName="RAM" projectTitle="Skills" enabled={interactive}>
            <Ram position={[0, 0, 0]} />
          </Hotspot>

          <Hotspot id="heatsinkFan" position={heatsinkPos} componentName="CPU FAN" projectTitle="Bell 407 Helicopter Engine" enabled={interactive}>
            <HeatsinkFan position={[0, 0, 0]} />
          </Hotspot>

          <Hotspot id="soundCard" position={soundCardPos} componentName="SOUND CARD" projectTitle="JPod" enabled={interactive}>
            <SoundCard position={[0, 0, 0]} />
          </Hotspot>

          <Hotspot id="psu" position={psuPos} componentName="PSU" projectTitle="About / Education" enabled={interactive}>
            <Psu position={[0, 0, 0]} />
          </Hotspot>

          {/* Non-project set dressing — explodes too, dimmer, not clickable; only dims when
              something else is hovered, never hoverable itself (CLAUDE.md §3 "Open it up path"). */}
          <DimGroup opacity={nonProjectDimmed ? 0.4 : 1}>
            <Gpu position={gpuPos} />
            <Hdd position={hddPos} />
            <CdromDrive position={cdromPos} />
            <FloppyDrive position={floppyPos} />
            <RibbonCables position={ribbonPos} />
          </DimGroup>
        </>
      )}
    </group>
  );
}

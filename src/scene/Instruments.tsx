import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { theme } from '../app/theme';
import { useAnimatedCanvasTexture } from './canvasTexture';
import { prefersReducedMotion } from './reducedMotion';
import HoverProp from './HoverProp';

const reduced = prefersReducedMotion();

function drawScopeFrame(ctx: CanvasRenderingContext2D, t: number) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#03140a';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(57,255,136,0.18)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += w / 10) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += h / 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Channel 1 — sine
  ctx.strokeStyle = '#39FF88';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 2) {
    const phase = (x / w) * Math.PI * 4 + t * 2.2;
    const y = h / 2 + Math.sin(phase) * (h * 0.22);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Channel 2 — square, dimmer
  ctx.strokeStyle = 'rgba(255,176,0,0.85)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 2) {
    const phase = (x / w) * Math.PI * 3 + t * 2.2;
    const y = h * 0.78 + (Math.sin(phase) > 0 ? -1 : 1) * h * 0.08;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.font = '10px monospace';
  ctx.fillStyle = '#39FF88';
  ctx.fillText('CH1 5V', 4, 12);
  ctx.fillStyle = '#FFB000';
  ctx.fillText('CH2 2V', 4, h - 4);
}

/** Bench oscilloscope — animated green waveform on screen, CLAUDE.md §3 revision. */
export function Oscilloscope({ position }: { position: [number, number, number] }) {
  const texture = useAnimatedCanvasTexture(160, 112, drawScopeFrame, { fps: 10, animate: !reduced });

  return (
    <HoverProp label="definitely not a square wave, I promise" position={position}>
      <RoundedBox args={[0.26, 0.16, 0.22]} radius={0.006} position={[0, 0.08, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#2a2d2e" roughness={0.6} />
      </RoundedBox>
      <mesh position={[0, 0.1, 0.111]}>
        <planeGeometry args={[0.16, 0.1]} />
        <meshStandardMaterial map={texture} emissive="#0c3a22" emissiveMap={texture} emissiveIntensity={0.55} toneMapped={false} />
      </mesh>
      {/* knobs */}
      {[-0.08, -0.04, 0, 0.04, 0.08].map((x) => (
        <mesh key={x} position={[x, 0.025, 0.111]} rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.009, 0.009, 0.012, 12]} />
          <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
        </mesh>
      ))}
      <pointLight position={[0, 0.1, 0.14]} intensity={0.07} distance={0.3} decay={2} color={theme.accent} />
    </HoverProp>
  );
}

function drawPsuReadout(ctx: CanvasRenderingContext2D, label: string, value: string, color: string, flicker: boolean) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#0a0806';
  ctx.fillRect(0, 0, w, h);
  ctx.font = 'bold 34px monospace';
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  let text = value;
  if (flicker && Math.random() < 0.15) {
    text = value.slice(0, -1) + String((Number(value.slice(-1)) + 1) % 10);
  }
  ctx.fillText(text, 6, h / 2 + 2);
  ctx.font = '11px monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillText(label, 6, 12);
}

/** Bench power supply — glowing red/green 7-segment-style V/A readouts, slight flicker. */
export function PowerSupply({ position }: { position: [number, number, number] }) {
  const voltTex = useAnimatedCanvasTexture(
    128,
    48,
    (ctx) => drawPsuReadout(ctx, 'VOLTS', '05.00 V', '#ff5c5c', !reduced),
    { fps: 2, animate: !reduced },
  );
  const ampTex = useAnimatedCanvasTexture(
    128,
    48,
    (ctx) => drawPsuReadout(ctx, 'AMPS', '0.42 A', '#39FF88', !reduced),
    { fps: 2, animate: !reduced },
  );

  return (
    <HoverProp label="current limited, unlike my ambition" position={position}>
      <RoundedBox args={[0.22, 0.12, 0.18]} radius={0.006} position={[0, 0.06, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#d8d2c0" roughness={0.6} />
      </RoundedBox>
      <mesh position={[-0.05, 0.075, 0.091]}>
        <planeGeometry args={[0.09, 0.03]} />
        <meshStandardMaterial map={voltTex} emissive="#3a0a0a" emissiveMap={voltTex} emissiveIntensity={0.5} toneMapped={false} />
      </mesh>
      <mesh position={[-0.05, 0.035, 0.091]}>
        <planeGeometry args={[0.09, 0.03]} />
        <meshStandardMaterial map={ampTex} emissive="#0a3a1a" emissiveMap={ampTex} emissiveIntensity={0.5} toneMapped={false} />
      </mesh>
      {/* binding posts */}
      <mesh position={[0.07, 0.065, 0.091]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.014, 10]} />
        <meshStandardMaterial color="#c23b3b" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0.07, 0.04, 0.091]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.014, 10]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.5} roughness={0.3} />
      </mesh>
      <pointLight position={[-0.05, 0.06, 0.12]} intensity={0.06} distance={0.3} decay={2} color="#ff8f6b" />
    </HoverProp>
  );
}

/** Helping-hands stand with a magnifier, clamping a small PCB — CLAUDE.md §3 revision. */
export function HelpingHands({ position }: { position: [number, number, number] }) {
  const armGeom = useMemo(
    () => ({ radius: 0.004, length: 0.09 }),
    [],
  );

  return (
    <HoverProp label="soldered this at 2am, don't judge" position={position}>
      {/* weighted base */}
      <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.045, 0.05, 0.012, 20]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.5} metalness={0.3} />
      </mesh>

      {/* two clamp arms holding a PCB between them */}
      <group position={[-0.02, 0.012, 0]} rotation-z={0.5}>
        <mesh position={[0, armGeom.length / 2, 0]} castShadow>
          <cylinderGeometry args={[armGeom.radius, armGeom.radius, armGeom.length, 8]} />
          <meshStandardMaterial color="#555" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0.012, armGeom.length, 0]} rotation-z={-0.9} castShadow>
          <boxGeometry args={[0.018, 0.004, 0.008]} />
          <meshStandardMaterial color="#333" metalness={0.4} roughness={0.5} />
        </mesh>
      </group>
      <group position={[0.02, 0.012, 0]} rotation-z={-0.5}>
        <mesh position={[0, armGeom.length / 2, 0]} castShadow>
          <cylinderGeometry args={[armGeom.radius, armGeom.radius, armGeom.length, 8]} />
          <meshStandardMaterial color="#555" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[-0.012, armGeom.length, 0]} rotation-z={0.9} castShadow>
          <boxGeometry args={[0.018, 0.004, 0.008]} />
          <meshStandardMaterial color="#333" metalness={0.4} roughness={0.5} />
        </mesh>
      </group>

      {/* small green PCB held between the clips */}
      <mesh position={[0, 0.082, 0]} rotation-x={0.1} castShadow>
        <boxGeometry args={[0.03, 0.002, 0.022]} />
        <meshStandardMaterial color="#1a5c3a" roughness={0.6} />
      </mesh>

      {/* magnifier arm + glass */}
      <group position={[0.035, 0.012, -0.01]} rotation-z={-0.35}>
        <mesh position={[0, 0.07, 0]} castShadow>
          <cylinderGeometry args={[0.0035, 0.0035, 0.1, 8]} />
          <meshStandardMaterial color="#555" metalness={0.5} roughness={0.4} />
        </mesh>
        <group position={[0.015, 0.1, 0]} rotation-x={Math.PI / 2}>
          <mesh castShadow>
            <torusGeometry args={[0.02, 0.0035, 8, 20]} />
            <meshStandardMaterial color="#8a6a2a" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.019, 20]} />
            <meshPhysicalMaterial color="#cfe8ff" transparent opacity={0.25} roughness={0.1} />
          </mesh>
        </group>
      </group>
    </HoverProp>
  );
}

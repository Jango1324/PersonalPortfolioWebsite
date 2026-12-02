import { Instance, Instances } from '@react-three/drei';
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

  ctx.strokeStyle = 'rgba(57,255,136,0.22)';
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
  // Centre graticule, heavier
  ctx.strokeStyle = 'rgba(57,255,136,0.4)';
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  // Channel 1 — sine, bright phosphor green
  ctx.strokeStyle = '#6cff9f';
  ctx.lineWidth = 2.4;
  ctx.shadowColor = '#39FF88';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 2) {
    const phase = (x / w) * Math.PI * 4 + t * 2.2;
    const y = h / 2 + Math.sin(phase) * (h * 0.22);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Channel 2 — square, amber
  ctx.strokeStyle = 'rgba(255,176,0,0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 2) {
    const phase = (x / w) * Math.PI * 3 + t * 2.2;
    const y = h * 0.78 + (Math.sin(phase) > 0 ? -1 : 1) * h * 0.08;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.font = 'bold 11px monospace';
  ctx.fillStyle = '#6cff9f';
  ctx.fillText('CH1 5V', 4, 13);
  ctx.fillStyle = '#FFB000';
  ctx.fillText('CH2 2V', 4, h - 5);
}

/**
 * Bench oscilloscope — dark grey/blue body, knob rows, BNC inputs, bright
 * phosphor-green animated waveform with a graticule — CLAUDE.md §3 revision.
 * Screen faces +Z (the camera), tilted up slightly rather than flat vertical.
 */
export function Oscilloscope({ position }: { position: [number, number, number] }) {
  const texture = useAnimatedCanvasTexture(160, 112, drawScopeFrame, { fps: 10, animate: !reduced });

  return (
    <HoverProp label="definitely not a square wave, I promise" position={position}>
      <group rotation-x={-0.17}>
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 0.16, 0.22]} />
          <meshStandardMaterial color="#2b3038" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.1, 0.111]}>
          <planeGeometry args={[0.16, 0.1]} />
          <meshStandardMaterial map={texture} emissive="#0c3a22" emissiveMap={texture} emissiveIntensity={0.6} toneMapped={false} />
        </mesh>
        {/* knob row */}
        <Instances limit={5} castShadow>
          <cylinderGeometry args={[0.009, 0.009, 0.012, 12]} />
          <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
          {[-0.08, -0.04, 0, 0.04, 0.08].map((x) => (
            <Instance key={x} position={[x, 0.025, 0.111]} rotation={[Math.PI / 2, 0, 0]} />
          ))}
        </Instances>
        {/* BNC inputs, CH1 + CH2 */}
        <Instances limit={2} castShadow>
          <cylinderGeometry args={[0.007, 0.007, 0.01, 12]} />
          <meshStandardMaterial color="#8a8a86" metalness={0.6} roughness={0.35} />
          <Instance position={[-0.09, 0.055, 0.111]} rotation={[Math.PI / 2, 0, 0]} />
          <Instance position={[0.09, 0.055, 0.111]} rotation={[Math.PI / 2, 0, 0]} />
        </Instances>
        {/* probe cables draping down toward the bench */}
        <Instances limit={2} castShadow>
          <cylinderGeometry args={[0.0022, 0.0022, 0.12, 6]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.6} />
          <Instance position={[-0.126, -0.02, 0.17]} rotation={[0.5, 0, -0.3]} />
          <Instance position={[0.126, -0.02, 0.17]} rotation={[0.5, 0, 0.3]} />
        </Instances>
      </group>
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

/** Bench power supply — black/grey case, glowing red/green 7-segment-style V/A readouts. */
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
      <mesh position={[0, 0.065, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.13, 0.3]} />
        <meshStandardMaterial color="#2a2c2e" roughness={0.55} />
      </mesh>
      <mesh position={[-0.06, 0.085, 0.151]}>
        <planeGeometry args={[0.09, 0.03]} />
        <meshStandardMaterial map={voltTex} emissive="#3a0a0a" emissiveMap={voltTex} emissiveIntensity={0.5} toneMapped={false} />
      </mesh>
      <mesh position={[-0.06, 0.045, 0.151]}>
        <planeGeometry args={[0.09, 0.03]} />
        <meshStandardMaterial map={ampTex} emissive="#0a3a1a" emissiveMap={ampTex} emissiveIntensity={0.5} toneMapped={false} />
      </mesh>
      {/* binding posts */}
      <mesh position={[0.08, 0.075, 0.151]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.014, 10]} />
        <meshStandardMaterial color="#c23b3b" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0.08, 0.045, 0.151]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.014, 10]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.5} roughness={0.3} />
      </mesh>
    </HoverProp>
  );
}

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh, MeshBasicMaterial } from 'three';
import { theme } from '../app/theme';
import { useAnimatedCanvasTexture } from './canvasTexture';
import { prefersReducedMotion } from './reducedMotion';
import HoverProp from './HoverProp';

const reduced = prefersReducedMotion();
const WIRE_COLORS = [theme.danger, '#ffd84a', '#4aa3ff', theme.accent];

function drawSmokePuff(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gradient.addColorStop(0, 'rgba(220,220,220,0.5)');
  gradient.addColorStop(1, 'rgba(220,220,220,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
}

const SMOKE_WISPS = [0, 1, 2];

/** A single rising, fading smoke puff — loops via modulo on elapsed time. */
function SmokeWisp({ index, origin }: { index: number; origin: [number, number, number] }) {
  const ref = useRef<Mesh>(null);
  const texture = useAnimatedCanvasTexture(32, 32, drawSmokePuff, { animate: false });

  useFrame(({ clock }) => {
    if (reduced || !ref.current) return;
    const cycle = 2.4;
    const t = (clock.getElapsedTime() + index * (cycle / SMOKE_WISPS.length)) % cycle;
    const progress = t / cycle;
    ref.current.position.set(origin[0] + Math.sin(progress * 6) * 0.004, origin[1] + progress * 0.06, origin[2]);
    ref.current.scale.setScalar(0.4 + progress * 1.4);
    const mat = ref.current.material as MeshBasicMaterial;
    mat.opacity = 0.35 * (1 - progress);
  });

  if (reduced) return null;

  return (
    <mesh ref={ref} position={origin}>
      <planeGeometry args={[0.025, 0.025]} />
      <meshBasicMaterial map={texture} transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

/** Soldering iron resting in its coil stand, tip glowing, a thin wisp of smoke, brass tip cleaner. */
export function SolderingIron({ position }: { position: [number, number, number] }) {
  return (
    <HoverProp label="still hot. probably." position={position}>
      {/* coil stand */}
      <mesh position={[0, 0.006, 0]} castShadow>
        <cylinderGeometry args={[0.032, 0.036, 0.012, 12]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.016, 0.0025, 8, 16, Math.PI * 1.5]} />
        <meshStandardMaterial color="#888" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.034, 0]} rotation-z={Math.PI / 5} castShadow>
        <cylinderGeometry args={[0.005, 0.005, 0.1, 8]} />
        <meshStandardMaterial color="#555" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* glowing tip */}
      <mesh position={[0.034, 0.07, 0]} rotation-z={Math.PI / 5}>
        <coneGeometry args={[0.004, 0.013, 8]} />
        <meshStandardMaterial color={theme.warn} emissive={theme.warn} emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
      <pointLight position={[0.034, 0.07, 0]} intensity={0.05} distance={0.15} decay={2} color={theme.warn} />
      {SMOKE_WISPS.map((i) => (
        <SmokeWisp key={i} index={i} origin={[0.034, 0.075, 0]} />
      ))}
      {/* brass tip cleaner, a little coiled-wire ball in a dish */}
      <group position={[-0.045, 0.004, 0.02]}>
        <mesh rotation-x={Math.PI / 2} castShadow receiveShadow>
          <cylinderGeometry args={[0.018, 0.02, 0.006, 16]} />
          <meshStandardMaterial color="#444" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.008, 0]}>
          <sphereGeometry args={[0.013, 10, 10]} />
          <meshStandardMaterial color="#b5873a" metalness={0.7} roughness={0.4} wireframe />
        </mesh>
      </group>
    </HoverProp>
  );
}

/** Full-size breadboard with jumper wires and a power LED. */
export function Breadboard({ position }: { position: [number, number, number] }) {
  return (
    <HoverProp label="it works on my breadboard" position={position}>
      <mesh position={[0, 0.004, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.165, 0.008, 0.055]} />
        <meshStandardMaterial color="#e8e2d0" roughness={0.8} />
      </mesh>
      <mesh position={[-0.03, 0.009, 0]} castShadow>
        <boxGeometry args={[0.06, 0.005, 0.045]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
      </mesh>
      {WIRE_COLORS.map((color, i) => (
        <mesh key={color} position={[0.02 + i * 0.013, 0.012, -0.01 + i * 0.008]} rotation-z={0.3 - i * 0.15} castShadow>
          <cylinderGeometry args={[0.0015, 0.0015, 0.03, 6]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      ))}
      {/* ESP32 power LED, glowing faintly on the board */}
      <mesh position={[-0.045, 0.012, 0.016]}>
        <sphereGeometry args={[0.0022, 8, 8]} />
        <meshStandardMaterial color={theme.danger} emissive={theme.danger} emissiveIntensity={1.1} toneMapped={false} />
      </mesh>
      <pointLight position={[-0.045, 0.014, 0.016]} intensity={0.04} distance={0.12} decay={2} color={theme.danger} />
    </HoverProp>
  );
}

function drawMultimeterLcd(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#9fae8c';
  ctx.fillRect(0, 0, w, h);
  ctx.font = 'bold 26px monospace';
  ctx.fillStyle = '#17210f';
  ctx.textBaseline = 'middle';
  ctx.fillText('3.30', 6, h / 2);
}

/** Handheld digital multimeter with an LCD readout and draped probe leads. */
export function Multimeter({ position }: { position: [number, number, number] }) {
  const lcdTexture = useAnimatedCanvasTexture(96, 40, drawMultimeterLcd, { animate: false });

  return (
    <HoverProp label="reads 0Ω of stress" position={position}>
      <mesh position={[0, 0.0085, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.08, 0.017, 0.16]} />
        <meshStandardMaterial color="#d8a227" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.0175, -0.045]}>
        <planeGeometry args={[0.05, 0.022]} />
        <meshStandardMaterial map={lcdTexture} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.021, 0.025]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.005, 20]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.4} />
      </mesh>
      <mesh position={[0.05, 0.004, 0.08]} rotation-z={0.5} castShadow>
        <cylinderGeometry args={[0.0022, 0.0022, 0.1, 6]} />
        <meshStandardMaterial color="#d33" roughness={0.5} />
      </mesh>
      <mesh position={[-0.05, 0.004, 0.08]} rotation-z={-0.5} castShadow>
        <cylinderGeometry args={[0.0022, 0.0022, 0.1, 6]} />
        <meshStandardMaterial color="#222" roughness={0.5} />
      </mesh>
    </HoverProp>
  );
}

function drawMugPrint(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#e8e4d8';
  ctx.textAlign = 'center';
  ctx.fillText('it works on', w / 2, h / 2 - 6);
  ctx.fillText('my machine', w / 2, h / 2 + 14);
}

/** Dark ceramic coffee mug, ~7cm — printed "it works on my machine". Kept small, out of the foreground. */
export function CoffeeMug({ position }: { position: [number, number, number] }) {
  const printTexture = useAnimatedCanvasTexture(96, 48, drawMugPrint, { animate: false });

  return (
    <HoverProp label="caffeine-driven development" position={position}>
      <mesh position={[0, 0.036, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.032, 0.03, 0.072, 20]} />
        <meshStandardMaterial color="#2b2f33" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.036, 0.0325]} rotation-y={Math.PI}>
        <planeGeometry args={[0.044, 0.024]} />
        <meshStandardMaterial map={printTexture} transparent roughness={0.6} />
      </mesh>
      <mesh position={[0.038, 0.036, 0]} rotation-z={Math.PI / 2} castShadow>
        <torusGeometry args={[0.018, 0.0056, 8, 16]} />
        <meshStandardMaterial color="#2b2f33" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.005, 16]} />
        <meshStandardMaterial color="#120b06" roughness={0.3} />
      </mesh>
    </HoverProp>
  );
}

/** Spool of solder. */
export function SolderSpool({ position }: { position: [number, number, number] }) {
  return (
    <HoverProp label="60/40 rosin core, the good stuff" position={position}>
      <mesh rotation-x={Math.PI / 2} position={[0, 0.028, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.045, 16]} />
        <meshStandardMaterial color="#2f6fb0" roughness={0.6} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, 0.028, 0]}>
        <cylinderGeometry args={[0.037, 0.037, 0.048, 16, 1, true]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.6} roughness={0.5} wireframe />
      </mesh>
    </HoverProp>
  );
}

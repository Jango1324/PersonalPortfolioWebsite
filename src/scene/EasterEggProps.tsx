import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances } from '@react-three/drei';
import type { Group } from 'three';
import { theme } from '../app/theme';
import { useAnimatedCanvasTexture } from './canvasTexture';
import { prefersReducedMotion } from './reducedMotion';
import HoverProp from './HoverProp';

const reduced = prefersReducedMotion();

function drawPlayIcon(ctx: CanvasRenderingContext2D, t: number) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#071a10';
  ctx.fillRect(0, 0, w, h);
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(57,255,136,${pulse})`;
  ctx.beginPath();
  ctx.moveTo(w * 0.38, h * 0.3);
  ctx.lineTo(w * 0.38, h * 0.7);
  ctx.lineTo(w * 0.68, h * 0.5);
  ctx.closePath();
  ctx.fill();
}

/** JPod prototype on a breadboard — ESP32, tiny glowing TFT, rotary encoder. */
export function JPodPrototype({ position }: { position: [number, number, number] }) {
  const tftTex = useAnimatedCanvasTexture(48, 32, drawPlayIcon, { fps: 12, animate: !reduced });

  return (
    <HoverProp label="JPod v0.1, still debugging the encoder" position={position}>
      <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.012, 0.11]} />
        <meshStandardMaterial color="#e8e2d0" roughness={0.8} />
      </mesh>
      {/* ESP32 module */}
      <mesh position={[-0.03, 0.016, 0]} castShadow>
        <boxGeometry args={[0.045, 0.006, 0.026]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.5} />
      </mesh>
      {/* tiny TFT */}
      <mesh position={[0.03, 0.019, -0.01]}>
        <planeGeometry args={[0.03, 0.02]} />
        <meshStandardMaterial map={tftTex} emissive="#0c3a22" emissiveMap={tftTex} emissiveIntensity={0.55} toneMapped={false} />
      </mesh>
      {/* rotary encoder knob */}
      <mesh position={[0.03, 0.02, 0.025]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.012, 12]} />
        <meshStandardMaterial color="#444" metalness={0.4} roughness={0.5} />
      </mesh>
      {/* jumper wires */}
      {[theme.danger, '#ffd84a', '#4aa3ff'].map((color, i) => (
        <mesh key={color} position={[-0.015 + i * 0.012, 0.016, 0.02]} rotation-z={0.3 - i * 0.2} castShadow>
          <cylinderGeometry args={[0.0025, 0.0025, 0.04, 6]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      ))}
    </HoverProp>
  );
}

/** Raspberry Pi 4 + camera module on a slowly-panning servo bracket. */
export function RaspberryPiRig({ position }: { position: [number, number, number] }) {
  const servoRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (reduced || !servoRef.current) return;
    servoRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.4) * 0.5;
  });

  return (
    <HoverProp label="it's watching for pedestrians" position={position}>
      <mesh position={[0, 0.0045, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.085, 0.009, 0.056]} />
        <meshStandardMaterial color="#1a6b3a" roughness={0.6} />
      </mesh>
      {/* header pins */}
      <mesh position={[0.03, 0.011, -0.015]} castShadow>
        <boxGeometry args={[0.018, 0.004, 0.006]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.4} />
      </mesh>

      {/* servo bracket, pans slowly */}
      <group ref={servoRef} position={[-0.02, 0.009, 0.02]}>
        <mesh castShadow>
          <boxGeometry args={[0.018, 0.012, 0.014]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.012, 0.01]} rotation-x={-0.2} castShadow>
          <boxGeometry args={[0.02, 0.014, 0.004]} />
          <meshStandardMaterial color="#111" roughness={0.3} />
        </mesh>
        {/* ribbon cable to the Pi */}
        <mesh position={[0.02, 0.004, -0.005]} rotation-y={0.4}>
          <boxGeometry args={[0.03, 0.0015, 0.008]} />
          <meshStandardMaterial color="#ccc" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.02, 0.013]}>
          <sphereGeometry args={[0.0025, 8, 8]} />
          <meshStandardMaterial color={theme.danger} emissive={theme.danger} emissiveIntensity={0.9} toneMapped={false} />
        </mesh>
      </group>
    </HoverProp>
  );
}

/** 3D-printed turbine/engine model, a shelf trophy from the Bell 407 CAD project. */
export function TurbineModel({ position }: { position: [number, number, number] }) {
  const bladeCount = 10;
  return (
    <HoverProp label="Bell 407 engine, but in PLA" position={position}>
      <mesh position={[0, 0.025, 0]} rotation-x={Math.PI / 2} castShadow receiveShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.05, 16]} />
        <meshStandardMaterial color="#efe9da" roughness={0.75} />
      </mesh>
      {Array.from({ length: bladeCount }).map((_, i) => {
        const angle = (i / bladeCount) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.028, 0.025, Math.sin(angle) * 0.028]}
            rotation-y={-angle}
            castShadow
          >
            <boxGeometry args={[0.018, 0.022, 0.002]} />
            <meshStandardMaterial color="#efe9da" roughness={0.75} />
          </mesh>
        );
      })}
    </HoverProp>
  );
}

function drawUaeFlag(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#ce1126';
  ctx.fillRect(0, 0, w * 0.25, h);
  ctx.fillStyle = '#00732f';
  ctx.fillRect(w * 0.25, 0, w * 0.75, h / 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(w * 0.25, h / 3, w * 0.75, h / 3);
  ctx.fillStyle = '#000000';
  ctx.fillRect(w * 0.25, (h * 2) / 3, w * 0.75, h / 3);
}

/** Robot wheel + intake from the FIRST Global robot, with a UAE flag sticker. */
export function RobotWheelIntake({ position }: { position: [number, number, number] }) {
  const texture = useAnimatedCanvasTexture(32, 20, drawUaeFlag, { animate: false });

  return (
    <HoverProp label="17th of 191" position={position}>
      <mesh position={[0, 0.03, 0]} rotation-x={Math.PI / 2} castShadow receiveShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.018, 24]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.031, 0.031, 0.004, 24, 1, true]} />
        <meshStandardMaterial color="#444" metalness={0.4} roughness={0.5} />
      </mesh>
      {/* intake scoop beside the wheel */}
      <mesh position={[0.05, 0.018, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.03, 0.036, 0.04]} />
        <meshStandardMaterial color="#2a4a8a" roughness={0.6} />
      </mesh>
      {/* UAE flag sticker on the intake */}
      <mesh position={[0.065, 0.025, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[0.018, 0.012]} />
        <meshStandardMaterial map={texture} roughness={0.6} />
      </mesh>
    </HoverProp>
  );
}

const RESISTOR_POSITIONS: [number, number, number][] = [
  [0, 0, 0],
  [0.012, 0, 0.006],
  [-0.01, 0, 0.004],
  [0.005, 0, -0.008],
];
const SCREW_PILE_POSITIONS: [number, number, number][] = [
  [0, 0, 0],
  [0.006, 0, 0.004],
  [-0.005, 0, 0.003],
  [0.002, 0, -0.005],
  [-0.004, 0, -0.002],
];
const CABLE_TIE_POSITIONS: [number, number, number][] = [
  [0, 0, 0],
  [0.01, 0, 0.003],
  [-0.008, 0, -0.004],
];

/** Scattered small parts: loose resistors, M3 screws, a tape reel, a spudger, cable ties. */
export function LooseParts({ position }: { position: [number, number, number] }) {
  return (
    <HoverProp label="left over. probably not important." position={position}>
      <Instances limit={RESISTOR_POSITIONS.length} castShadow>
        <cylinderGeometry args={[0.0016, 0.0016, 0.009, 8]} />
        <meshStandardMaterial color="#d8c08a" roughness={0.6} />
        {RESISTOR_POSITIONS.map((p, i) => (
          <Instance key={i} position={p} rotation={[0, 0, Math.PI / 2 + i]} />
        ))}
      </Instances>

      <Instances limit={SCREW_PILE_POSITIONS.length} castShadow position={[0.02, 0, 0.01]}>
        <cylinderGeometry args={[0.0012, 0.0012, 0.005, 8]} />
        <meshStandardMaterial color="#6b6b66" metalness={0.3} roughness={0.4} />
        {SCREW_PILE_POSITIONS.map((p, i) => (
          <Instance key={i} position={p} rotation={[Math.PI / 2, 0, i]} />
        ))}
      </Instances>

      {/* tape reel */}
      <group position={[-0.02, 0.006, -0.01]} rotation-x={Math.PI / 2}>
        <mesh castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.01, 20]} />
          <meshStandardMaterial color="#c9c3b0" roughness={0.6} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.006, 0.006, 0.011, 16]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.6} />
        </mesh>
      </group>

      {/* spudger */}
      <mesh position={[0.01, 0.002, -0.015]} rotation-z={0.3} castShadow>
        <boxGeometry args={[0.07, 0.002, 0.006]} />
        <meshStandardMaterial color="#2f6fb0" roughness={0.5} />
      </mesh>

      {/* cable ties */}
      <Instances limit={CABLE_TIE_POSITIONS.length} position={[-0.03, 0.001, 0.015]}>
        <torusGeometry args={[0.005, 0.0008, 6, 12]} />
        <meshStandardMaterial color="#e8e4d8" roughness={0.6} />
        {CABLE_TIE_POSITIONS.map((p, i) => (
          <Instance key={i} position={p} rotation={[Math.PI / 2, 0, 0]} />
        ))}
      </Instances>
    </HoverProp>
  );
}

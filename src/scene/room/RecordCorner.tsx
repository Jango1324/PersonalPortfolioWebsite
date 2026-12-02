import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { useAppStore } from '../../state/store';
import { useAnimatedCanvasTexture } from '../canvasTexture';
import { prefersReducedMotion } from '../reducedMotion';
import HoverProp from '../HoverProp';
import { records, type Record, type SleeveStyle } from '../../data/records';

const reduced = prefersReducedMotion();

function drawSleeve(ctx: CanvasRenderingContext2D, color: string, style: SleeveStyle) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#efece2';
  ctx.fillRect(0, 0, w, h);

  switch (style) {
    case 'clouds': {
      for (let i = 0; i < 6; i++) {
        const grad = ctx.createRadialGradient(w * Math.random(), h * Math.random(), 0, w / 2, h / 2, w * 0.6);
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'glow': {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.55);
      grad.addColorStop(0, color);
      grad.addColorStop(1, '#1a0f08');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case 'wash': {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      for (let i = 0; i < 40; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 18, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'stripes': {
      ctx.fillStyle = '#16151a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (let x = 0; x < w; x += 14) {
        ctx.fillRect(x, 0, 7, h);
      }
      break;
    }
    case 'confetti': {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, w, h);
      const palette = ['#ff5c5c', '#ffd84a', '#39ff88', '#4aa3ff', '#ffffff'];
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = palette[i % palette.length];
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'minimal': {
      ctx.fillStyle = '#f5f0e6';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w * 0.22, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'mask': {
      ctx.fillStyle = '#0c120e';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * w, Math.random() * h);
        ctx.lineTo(Math.random() * w, Math.random() * h);
        ctx.lineTo(Math.random() * w, Math.random() * h);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
  }
}

function VinylSleeve({ record, position }: { record: Record; position: [number, number, number] }) {
  const texture = useAnimatedCanvasTexture(48, 48, (ctx) => drawSleeve(ctx, record.color, record.style), {
    animate: false,
  });

  return (
    <HoverProp label={`Now spinning: ${record.title} — ${record.artist}`} position={position}>
      <mesh rotation-y={Math.PI / 2} castShadow receiveShadow>
        <boxGeometry args={[0.002, 0.3, 0.3]} />
        <meshStandardMaterial map={texture} roughness={0.7} />
      </mesh>
    </HoverProp>
  );
}

/**
 * Record corner — a turntable (spins while `soundOn`) beside a crate of
 * vinyl, each sleeve an original abstract design (never real album art) —
 * CLAUDE.md §3.
 */
export default function RecordCorner({ position }: { position: [number, number, number] }) {
  const soundOn = useAppStore((s) => s.soundOn);
  const platterRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (reduced || !soundOn || !platterRef.current) return;
    platterRef.current.rotation.y += delta * 2.2;
  });

  return (
    <group name="record-corner" position={position}>
      {/* Turntable base */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.04, 0.26]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
      </mesh>
      <mesh ref={platterRef} position={[-0.03, 0.045, 0]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.006, 32]} />
        <meshStandardMaterial color="#111" roughness={0.3} />
      </mesh>
      <mesh position={[-0.03, 0.049, 0]} rotation-x={Math.PI / 2}>
        <circleGeometry args={[0.022, 20]} />
        <meshStandardMaterial color="#c23b3b" roughness={0.5} />
      </mesh>
      {/* tonearm */}
      <mesh position={[0.1, 0.05, -0.08]} rotation-y={0.3} castShadow>
        <cylinderGeometry args={[0.003, 0.003, 0.14, 8]} />
        <meshStandardMaterial color="#8a8a86" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Crate of vinyl */}
      <mesh position={[0.3, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.02, 0.18, 0.34]} />
        <meshStandardMaterial color="#6b5438" roughness={0.8} />
      </mesh>
      <mesh position={[0.3, 0.09, 0.17]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.18, 0.02]} />
        <meshStandardMaterial color="#6b5438" roughness={0.8} />
      </mesh>
      <mesh position={[0.3, 0.09, -0.17]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.18, 0.02]} />
        <meshStandardMaterial color="#6b5438" roughness={0.8} />
      </mesh>
      {records.map((record, i) => (
        <VinylSleeve key={record.title} record={record} position={[0.17 + i * 0.024, 0.17, 0]} />
      ))}
    </group>
  );
}

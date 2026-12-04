import { useAnimatedCanvasTexture } from '../canvasTexture';
import { theme } from '../../app/theme';

const WIDTH = 0.1;
const HEIGHT = 0.026;
const DEPTH = 0.147;

function drawLabel(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#e8e4d8';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1a1a1a';
  ctx.font = 'bold 9px monospace';
  ctx.fillText('ZH-IDE 540MB', w * 0.06, h * 0.3);
  ctx.font = '7px monospace';
  ctx.fillText('CYL 1024  HD 16  SEC 63', w * 0.06, h * 0.55);
  ctx.fillText('MASTER', w * 0.06, h * 0.78);
}

/** IDE hard drive — non-clickable set dressing (CLAUDE.md §3), mounted in its own 3.5" cage
 * lower-front (`Tower.tsx`'s `HDD_POS`). A brushed-aluminium top shell with a printed label, a
 * thin green PCB lip visible along the underside edge, and an IDE + Molex connector pair at the
 * back bring it up to "instantly recognizable" (Phase 6c). */
export default function Hdd({ position }: { position: [number, number, number] }) {
  const label = useAnimatedCanvasTexture(128, 48, drawLabel, { animate: false });

  return (
    <group name="hdd" position={position}>
      {/* Thin green PCB, a hair wider than the shell so it peeks out as a visible lip underneath */}
      <mesh position={[0, -HEIGHT / 2 - 0.0005, 0]} castShadow receiveShadow>
        <boxGeometry args={[WIDTH + 0.003, 0.0014, DEPTH + 0.003]} />
        <meshStandardMaterial color={theme.pcbGreen} roughness={0.45} metalness={0.1} />
      </mesh>

      {/* Brushed-aluminium top shell */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[WIDTH, HEIGHT, DEPTH]} />
        <meshStandardMaterial color="#c2c2bc" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, HEIGHT / 2 + 0.0001, 0.02]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.07, 0.03]} />
        <meshStandardMaterial map={label} roughness={0.8} />
      </mesh>

      {/* IDE connector pins + Molex power connector at the back edge */}
      <mesh position={[0.02, 0, -DEPTH / 2 + 0.0005]}>
        <boxGeometry args={[0.03, 0.016, 0.004]} />
        <meshStandardMaterial color="#141414" roughness={0.4} />
      </mesh>
      <mesh position={[-0.025, 0, -DEPTH / 2 + 0.0005]}>
        <boxGeometry args={[0.016, 0.012, 0.005]} />
        <meshStandardMaterial color="#e8e4d8" roughness={0.45} />
      </mesh>
    </group>
  );
}

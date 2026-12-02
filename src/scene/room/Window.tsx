import { useAnimatedCanvasTexture } from '../canvasTexture';
import Snow from './Snow';
import { RIGHT_WALL_X, WINDOW_CENTER_Y, WINDOW_CENTER_Z, WINDOW_WIDTH, WINDOW_HEIGHT } from './constants';

function drawNightView(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0a1430');
  sky.addColorStop(1, '#1c3350');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Distant campus lights
  for (let i = 0; i < 24; i++) {
    const x = (i * 97) % w;
    const y = h * 0.55 + ((i * 53) % (h * 0.2));
    ctx.fillStyle = `rgba(255,214,140,${0.4 + (i % 3) * 0.2})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Dark Okanagan hill silhouettes
  ctx.fillStyle = '#081020';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.72);
  for (let x = 0; x <= w; x += w / 8) {
    ctx.lineTo(x, h * 0.72 - Math.sin(x * 0.01) * h * 0.06);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
}

/**
 * Window on the right wall — dark blue night, distant lights, hill
 * silhouettes (all one canvas texture), falling snow outside the glass, a
 * frosted edge, a radiator underneath, and curtains partly open. CLAUDE.md
 * §3 — the rim light's source (Lighting.tsx) sits just inside this opening.
 */
export default function Window() {
  const nightTexture = useAnimatedCanvasTexture(96, 96, drawNightView, { animate: false });

  return (
    <group name="window">
      {/* Outside backdrop, beyond the wall */}
      <mesh position={[RIGHT_WALL_X + 0.4, WINDOW_CENTER_Y, WINDOW_CENTER_Z]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[WINDOW_WIDTH * 1.4, WINDOW_HEIGHT * 1.6]} />
        <meshBasicMaterial map={nightTexture} toneMapped={false} />
      </mesh>

      <Snow />

      {/* Frame */}
      {[
        { pos: [RIGHT_WALL_X - 0.005, WINDOW_CENTER_Y + WINDOW_HEIGHT / 2 + 0.02, WINDOW_CENTER_Z], args: [0.04, 0.04, WINDOW_WIDTH + 0.08] },
        { pos: [RIGHT_WALL_X - 0.005, WINDOW_CENTER_Y - WINDOW_HEIGHT / 2 - 0.02, WINDOW_CENTER_Z], args: [0.04, 0.04, WINDOW_WIDTH + 0.08] },
        { pos: [RIGHT_WALL_X - 0.005, WINDOW_CENTER_Y, WINDOW_CENTER_Z - WINDOW_WIDTH / 2 - 0.02], args: [0.04, WINDOW_HEIGHT, 0.04] },
        { pos: [RIGHT_WALL_X - 0.005, WINDOW_CENTER_Y, WINDOW_CENTER_Z + WINDOW_WIDTH / 2 + 0.02], args: [0.04, WINDOW_HEIGHT, 0.04] },
      ].map((seg, i) => (
        <mesh key={i} position={seg.pos as [number, number, number]} castShadow>
          <boxGeometry args={seg.args as [number, number, number]} />
          <meshStandardMaterial color="#f2f0e8" roughness={0.6} />
        </mesh>
      ))}

      {/* Glass, with a frosted tint at the edges baked into its own faint color */}
      <mesh position={[RIGHT_WALL_X - 0.015, WINDOW_CENTER_Y, WINDOW_CENTER_Z]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[WINDOW_WIDTH - 0.02, WINDOW_HEIGHT - 0.02]} />
        <meshPhysicalMaterial color="#8fb4d8" transparent opacity={0.18} roughness={0.05} clearcoat={0.8} />
      </mesh>

      {/* Radiator under the window */}
      <mesh position={[RIGHT_WALL_X - 0.08, 0.18, WINDOW_CENTER_Z]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.36, WINDOW_WIDTH - 0.1]} />
        <meshStandardMaterial color="#e8e6de" roughness={0.5} metalness={0.2} />
      </mesh>

      {/* Curtains, pulled to the sides */}
      <mesh position={[RIGHT_WALL_X - 0.06, WINDOW_CENTER_Y + 0.05, WINDOW_CENTER_Z - WINDOW_WIDTH / 2 - 0.12]} castShadow>
        <cylinderGeometry args={[0.07, 0.08, WINDOW_HEIGHT + 0.1, 12]} />
        <meshStandardMaterial color="#3a4a42" roughness={0.9} />
      </mesh>
      <mesh position={[RIGHT_WALL_X - 0.06, WINDOW_CENTER_Y + 0.05, WINDOW_CENTER_Z + WINDOW_WIDTH / 2 + 0.12]} castShadow>
        <cylinderGeometry args={[0.07, 0.08, WINDOW_HEIGHT + 0.1, 12]} />
        <meshStandardMaterial color="#3a4a42" roughness={0.9} />
      </mesh>
    </group>
  );
}

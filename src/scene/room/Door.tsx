import { useAnimatedCanvasTexture } from '../canvasTexture';
import { FRONT_WALL_Z, FLOOR_Y, DOOR_CENTER_X, DOOR_WIDTH, DOOR_HEIGHT } from './constants';

function drawPoster(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#16212c');
  grad.addColorStop(1, '#0c3a22');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#39FF88';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CIRCUIT', w / 2, h * 0.42);
  ctx.fillText('BREAKER', w / 2, h * 0.58);
  ctx.strokeStyle = 'rgba(57,255,136,0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, w - 20, h - 20);
}

/** Door on the front wall, with a poster (an original generic design, not a real show/band). CLAUDE.md §3. */
export default function Door() {
  const posterTexture = useAnimatedCanvasTexture(96, 128, drawPoster, { animate: false });

  return (
    <group name="door">
      <mesh position={[DOOR_CENTER_X, FLOOR_Y + DOOR_HEIGHT / 2, FRONT_WALL_Z - 0.03]} castShadow receiveShadow>
        <boxGeometry args={[DOOR_WIDTH - 0.04, DOOR_HEIGHT, 0.04]} />
        <meshStandardMaterial color="#c9c3b0" roughness={0.6} />
      </mesh>
      <mesh position={[DOOR_CENTER_X + 0.3, FLOOR_Y + DOOR_HEIGHT * 0.5, FRONT_WALL_Z - 0.008]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.03, 12]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[DOOR_CENTER_X, FLOOR_Y + DOOR_HEIGHT * 0.6, FRONT_WALL_Z - 0.005]}>
        <planeGeometry args={[0.35, 0.47]} />
        <meshStandardMaterial map={posterTexture} roughness={0.85} />
      </mesh>
    </group>
  );
}

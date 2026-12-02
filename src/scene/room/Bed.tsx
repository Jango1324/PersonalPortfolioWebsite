import { useAnimatedCanvasTexture } from '../canvasTexture';

function drawBookPage(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#f0ead8';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(40,40,30,0.4)';
  ctx.lineWidth = 1;
  for (let y = 6; y < h; y += 7) {
    ctx.beginPath();
    ctx.moveTo(4, y);
    ctx.lineTo(w - 4, y);
    ctx.stroke();
  }
}

/**
 * Bed corner — just the edge in frame, per CLAUDE.md §3: a rumpled blanket,
 * Designing Data-Intensive Applications lying open on it, and headphones.
 */
export default function Bed({ position }: { position: [number, number, number] }) {
  const pageTexture = useAnimatedCanvasTexture(64, 48, drawBookPage, { animate: false });

  return (
    <group name="bed-corner" position={position}>
      {/* Mattress edge */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.3, 0.7]} />
        <meshStandardMaterial color="#e8e4d8" roughness={0.9} />
      </mesh>
      {/* Rumpled blanket, a wavy-ish offset box stack suggests folds */}
      <mesh position={[0.05, 0.345, 0.05]} rotation-z={0.03} castShadow receiveShadow>
        <boxGeometry args={[0.85, 0.09, 0.65]} />
        <meshStandardMaterial color="#5a6b8a" roughness={0.85} />
      </mesh>
      <mesh position={[-0.1, 0.4, -0.08]} rotation-z={-0.05} castShadow>
        <boxGeometry args={[0.4, 0.07, 0.3]} />
        <meshStandardMaterial color="#4a5a78" roughness={0.85} />
      </mesh>

      {/* Designing Data-Intensive Applications, lying open */}
      <group position={[0.15, 0.4, 0.15]} rotation-y={0.3}>
        <mesh rotation-x={-Math.PI / 2} castShadow>
          <boxGeometry args={[0.16, 0.001, 0.22]} />
          <meshStandardMaterial color="#3b6b4a" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.0015, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.15, 0.21]} />
          <meshStandardMaterial map={pageTexture} roughness={0.8} />
        </mesh>
      </group>

      {/* Headphones */}
      <group position={[-0.25, 0.37, 0.2]} rotation-z={0.2}>
        <mesh rotation-x={Math.PI / 2} castShadow>
          <torusGeometry args={[0.06, 0.008, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
        </mesh>
        <mesh position={[-0.058, -0.04, 0]} rotation-y={Math.PI / 2}>
          <cylinderGeometry args={[0.022, 0.022, 0.018, 16]} />
          <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
        </mesh>
        <mesh position={[0.058, -0.04, 0]} rotation-y={Math.PI / 2}>
          <cylinderGeometry args={[0.022, 0.022, 0.018, 16]} />
          <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

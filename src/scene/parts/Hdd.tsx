import { useAnimatedCanvasTexture } from '../canvasTexture';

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

/** IDE hard drive — non-clickable set dressing (CLAUDE.md §3). A label sticker and a row of
 * connector pins at the back edge bring it up to "authentic, highly detailed" (Phase 6). */
export default function Hdd({ position }: { position: [number, number, number] }) {
  const label = useAnimatedCanvasTexture(128, 48, drawLabel, { animate: false });

  return (
    <group name="hdd" position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.026, 0.147]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.0131, 0.02]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.07, 0.03]} />
        <meshStandardMaterial map={label} roughness={0.8} />
      </mesh>
      {/* IDE connector pins + power connector at the back edge */}
      <mesh position={[0.02, 0, -0.0745]}>
        <boxGeometry args={[0.03, 0.016, 0.004]} />
        <meshStandardMaterial color="#141414" roughness={0.4} />
      </mesh>
      <mesh position={[-0.025, 0, -0.0745]}>
        <boxGeometry args={[0.014, 0.012, 0.004]} />
        <meshStandardMaterial color="#c9a227" metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}

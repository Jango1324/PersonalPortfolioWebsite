import { Instance, Instances } from '@react-three/drei';
import { useAnimatedCanvasTexture } from '../canvasTexture';

const WIDTH = 0.15;
const HEIGHT = 0.086;
const DEPTH = 0.14;

/** Honeycomb vent grille — a dense hexagonal grid rather than Phase 6's plain circular holes,
 * offset every other row so the hexagons actually tile. */
const HEX_COLS = 7;
const HEX_ROWS = 5;
const HEX_SPACING = 0.013;
const hexes: [number, number][] = [];
for (let r = 0; r < HEX_ROWS; r++) {
  for (let c = 0; c < HEX_COLS; c++) {
    hexes.push([
      -0.04 + c * HEX_SPACING + (r % 2 === 1 ? HEX_SPACING / 2 : 0),
      -0.028 + r * HEX_SPACING,
    ]);
  }
}

/** Yellow/black warning label — "DANGER: NO USER SERVICEABLE PARTS", baked once. */
function drawWarningLabel(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#e8c200';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);
  ctx.fillStyle = '#1a1a1a';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('⚠ CAUTION', w * 0.06, h * 0.32);
  ctx.font = '7px monospace';
  ctx.fillText('NO USER SERVICEABLE', w * 0.06, h * 0.56);
  ctx.fillText('PARTS INSIDE — 230V', w * 0.06, h * 0.74);
  ctx.fillText('ZH-PSU-250W', w * 0.06, h * 0.92);
}

/** Each cable's own position/rotation, hand-placed (not derived) — a small fan of individual
 * leads bending down and out toward the motherboard/drives, rather than one bare cylinder. */
const CABLES: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
}[] = [
  { position: [0.03, -0.045, -0.08], rotation: [0.55, 0, 0.15], color: '#2a2a2a' },
  { position: [-0.02, -0.05, -0.085], rotation: [0.6, 0, -0.1], color: '#2a2a2a' },
  { position: [0.055, -0.04, -0.075], rotation: [0.5, 0, 0.35], color: '#b02020' },
  { position: [-0.05, -0.045, -0.078], rotation: [0.55, 0, -0.3], color: '#d8c020' },
  { position: [0.0, -0.05, -0.088], rotation: [0.6, 0, 0.0], color: '#2a2a2a' },
];

/** PSU — About / Education project, "what powers me" (CLAUDE.md §3 table). A grey metal box
 * mounted at the case's top-back corner, with a honeycomb fan grille, a yellow/black warning
 * sticker, and a cable bundle (yellow/red/black) fanning down toward the motherboard/drives —
 * CLAUDE.md §3 "Recognizable parts" (Phase 6c). */
export default function Psu({ position }: { position: [number, number, number] }) {
  const label = useAnimatedCanvasTexture(128, 64, drawWarningLabel, { animate: false });

  return (
    <group name="psu-internal" position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[WIDTH, HEIGHT, DEPTH]} />
        <meshStandardMaterial color="#b4b4ae" metalness={0.5} roughness={0.42} />
      </mesh>

      {/* Honeycomb fan grille on the top face */}
      <Instances limit={hexes.length}>
        <circleGeometry args={[0.005, 6]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.4} />
        {hexes.map(([x, z], i) => (
          <Instance
            key={i}
            position={[x, HEIGHT / 2 + 0.0006, z]}
            rotation={[-Math.PI / 2, 0, Math.PI / 6]}
          />
        ))}
      </Instances>

      {/* Warning sticker on the front-facing side */}
      <mesh position={[0, -0.01, DEPTH / 2 + 0.0006]} rotation-y={0}>
        <planeGeometry args={[0.07, 0.035]} />
        <meshStandardMaterial map={label} roughness={0.7} />
      </mesh>

      {/* Cable bundle exiting toward the motherboard/drives */}
      {CABLES.map(({ position: pos, rotation, color }, i) => (
        <mesh key={i} position={pos} rotation={rotation}>
          <cylinderGeometry args={[0.0032, 0.0032, 0.11, 8]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

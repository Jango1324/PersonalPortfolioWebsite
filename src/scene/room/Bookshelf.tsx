import { useAnimatedCanvasTexture } from '../canvasTexture';
import { books } from '../../data/books';

const SHELF_WIDTH = 0.42;
const SPINE_HEIGHT = 0.22;
const SPINE_DEPTH = 0.16;

function drawSpines(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const cellW = w / books.length;
  books.forEach((book, i) => {
    ctx.fillStyle = book.spineColor;
    ctx.fillRect(i * cellW, 0, cellW - 2, h);
    ctx.save();
    ctx.translate(i * cellW + cellW * 0.6, h - 8);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = book.textColor;
    ctx.font = 'bold 11px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(book.title, 0, 0);
    ctx.restore();
  });
}

/**
 * Low bookshelf — spines as plain text over an original generic design, no
 * real cover art (CLAUDE.md §3/§8). All titles baked into one texture
 * instead of one draw call per book.
 */
export default function Bookshelf({ position }: { position: [number, number, number] }) {
  const spineTexture = useAnimatedCanvasTexture(512, 128, drawSpines, { animate: false });

  return (
    <group name="bookshelf" position={position}>
      {/* Case */}
      <mesh position={[0, SPINE_HEIGHT * 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[SHELF_WIDTH + 0.04, SPINE_HEIGHT * 1.15, SPINE_DEPTH + 0.02]} />
        <meshStandardMaterial color="#6b5438" roughness={0.75} />
      </mesh>
      {/* Spines, baked into one texture */}
      <mesh position={[0, SPINE_HEIGHT * 0.55 + 0.005, SPINE_DEPTH / 2 + 0.001]} castShadow>
        <planeGeometry args={[SHELF_WIDTH, SPINE_HEIGHT]} />
        <meshStandardMaterial map={spineTexture} roughness={0.7} />
      </mesh>
    </group>
  );
}

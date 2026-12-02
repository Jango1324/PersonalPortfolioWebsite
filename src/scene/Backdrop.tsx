import { Instance, Instances } from '@react-three/drei';
import { theme } from '../app/theme';
import { useAnimatedCanvasTexture } from './canvasTexture';
import { TurbineModel, RobotWheelIntake } from './EasterEggProps';
import { ROOM_WIDTH, ROOM_HEIGHT, FLOOR_Y, BACK_WALL_Z } from './room/constants';

const WALL_WIDTH = ROOM_WIDTH;
const WALL_HEIGHT = ROOM_HEIGHT;
const WALL_Z = BACK_WALL_Z;
const WALL_CENTER_Y = FLOOR_Y + ROOM_HEIGHT / 2;

const PEGBOARD_CENTER_X = -0.05;
const PEGBOARD_WIDTH = 0.95;
const PEGBOARD_HEIGHT = 0.7;
const PEGBOARD_BOTTOM_Y = 0.55;
const PEG_ROWS = 10;
const PEG_COLS = 14;

const pegPositions: [number, number, number][] = [];
for (let r = 0; r < PEG_ROWS; r++) {
  for (let c = 0; c < PEG_COLS; c++) {
    const x = PEGBOARD_CENTER_X - PEGBOARD_WIDTH / 2 + (c + 0.5) * (PEGBOARD_WIDTH / PEG_COLS);
    const y = PEGBOARD_BOTTOM_Y + (r + 0.5) * (PEGBOARD_HEIGHT / PEG_ROWS);
    pegPositions.push([x, y, WALL_Z + 0.016]);
  }
}

function drawSchematic(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#eef0e4';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#1c2a20';
  ctx.lineWidth = 1.5;
  // a few simple "schematic" traces + component symbols
  ctx.beginPath();
  ctx.moveTo(10, 20);
  ctx.lineTo(10, h - 20);
  ctx.lineTo(w - 10, h - 20);
  ctx.lineTo(w - 10, 20);
  ctx.closePath();
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const x = 20 + i * ((w - 40) / 3);
    ctx.strokeRect(x, h / 2 - 6, 18, 12);
    ctx.beginPath();
    ctx.moveTo(x - 10, h / 2);
    ctx.lineTo(x, h / 2);
    ctx.moveTo(x + 18, h / 2);
    ctx.lineTo(x + 28, h / 2);
    ctx.stroke();
  }
  ctx.font = '10px monospace';
  ctx.fillStyle = '#1c2a20';
  ctx.fillText('REV B', 10, 14);
}

function drawEsp32Card(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#10151a';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#39FF88';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('ESP32-WROOM32', 6, 14);
  ctx.font = '8px monospace';
  ctx.fillStyle = '#9fd6b4';
  const pins = ['3V3', 'EN', 'GPIO36', 'GPIO39', 'GPIO34', 'GPIO35', 'GND', 'TX0', 'RX0'];
  pins.forEach((p, i) => ctx.fillText(p, 6, 28 + i * 9));
}

function drawDrawerLabels(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#6b5a3f';
  ctx.fillRect(0, 0, w, h);
  const labels = ['RES', 'CAP', 'LED', 'M3', 'ESP32'];
  const cellW = w / labels.length;
  labels.forEach((label, i) => {
    ctx.strokeStyle = '#3a2f20';
    ctx.lineWidth = 2;
    ctx.strokeRect(i * cellW + 3, 3, cellW - 6, h - 6);
    ctx.fillStyle = '#f0e6cf';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, i * cellW + cellW / 2, h / 2 + 5);
  });
}

/** A simple flat tool silhouette mounted on the pegboard. */
function ToolSilhouette({
  position,
  rotation = 0,
  kind,
}: {
  position: [number, number, number];
  rotation?: number;
  kind: 'pliers' | 'strippers' | 'cutters' | 'screwdriver' | 'tweezers';
}) {
  const color = '#3a3a38';
  return (
    <group position={position} rotation-z={rotation}>
      {(kind === 'pliers' || kind === 'strippers' || kind === 'cutters') && (
        <>
          <Instances limit={2} castShadow>
            <capsuleGeometry args={[0.007, 0.07, 4, 8]} />
            <meshStandardMaterial color="#c23b3b" roughness={0.6} />
            <Instance position={[-0.006, -0.035, 0]} rotation={[0, 0, 0.12]} />
            <Instance position={[0.006, -0.035, 0]} rotation={[0, 0, -0.12]} />
          </Instances>
          <mesh position={[0, 0.03, 0]} castShadow>
            <coneGeometry args={[0.012, 0.08, 4]} />
            <meshStandardMaterial color={color} metalness={0.6} roughness={0.4} />
          </mesh>
        </>
      )}
      {kind === 'screwdriver' && (
        <>
          <mesh position={[0, -0.03, 0]} rotation-x={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.009, 0.009, 0.05, 10]} />
            <meshStandardMaterial color={theme.warn} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.03, 0]} rotation-x={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.0035, 0.0035, 0.09, 8]} />
            <meshStandardMaterial color="#c0c0c0" metalness={0.7} roughness={0.3} />
          </mesh>
        </>
      )}
      {kind === 'tweezers' && (
        <>
          <mesh position={[-0.004, 0, 0]} rotation-z={0.06} castShadow>
            <boxGeometry args={[0.004, 0.09, 0.002]} />
            <meshStandardMaterial color="#b0b0b0" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0.004, 0, 0]} rotation-z={-0.06} castShadow>
            <boxGeometry args={[0.004, 0.09, 0.002]} />
            <meshStandardMaterial color="#b0b0b0" metalness={0.7} roughness={0.3} />
          </mesh>
        </>
      )}
    </group>
  );
}

/**
 * Dark back wall with a full pegboard (tool silhouettes, pinned schematic +
 * ESP32 pinout card, hanging cable bundles) and a shelf above it holding a
 * labelled small-parts organizer, filament spools and a cardboard box —
 * CLAUDE.md §3 revision. Scene.tsx's fog fades the far edges.
 */
export default function Backdrop() {
  const schematicTex = useAnimatedCanvasTexture(96, 128, drawSchematic, { animate: false });
  const esp32CardTex = useAnimatedCanvasTexture(96, 96, drawEsp32Card, { animate: false });
  const drawerTex = useAnimatedCanvasTexture(200, 40, drawDrawerLabels, { animate: false });

  const shelfY = 1.32;

  return (
    <group name="backdrop">
      <mesh position={[0, WALL_CENTER_Y, WALL_Z]} receiveShadow>
        <planeGeometry args={[WALL_WIDTH, WALL_HEIGHT]} />
        <meshStandardMaterial color="#1b2420" roughness={0.9} />
      </mesh>

      <mesh position={[PEGBOARD_CENTER_X, PEGBOARD_BOTTOM_Y + PEGBOARD_HEIGHT / 2, WALL_Z + 0.01]}>
        <planeGeometry args={[PEGBOARD_WIDTH, PEGBOARD_HEIGHT]} />
        <meshStandardMaterial color="#232e26" roughness={0.85} />
      </mesh>

      <Instances limit={pegPositions.length}>
        <circleGeometry args={[0.0015, 8]} />
        <meshStandardMaterial color="#090c09" />
        {pegPositions.map((position, i) => (
          <Instance key={i} position={position} />
        ))}
      </Instances>

      {/* Tool silhouettes across the pegboard */}
      <ToolSilhouette position={[-0.42, 1.0, WALL_Z + 0.018]} kind="pliers" />
      <ToolSilhouette position={[-0.3, 0.95, WALL_Z + 0.018]} kind="strippers" rotation={0.1} />
      <ToolSilhouette position={[-0.18, 1.02, WALL_Z + 0.018]} kind="cutters" rotation={-0.08} />
      <ToolSilhouette position={[0.15, 0.78, WALL_Z + 0.018]} kind="screwdriver" />
      <ToolSilhouette position={[0.22, 0.78, WALL_Z + 0.018]} kind="screwdriver" rotation={0.3} />
      <ToolSilhouette position={[0.32, 0.82, WALL_Z + 0.018]} kind="tweezers" rotation={-0.15} />

      {/* Pinned schematic sheet + ESP32 pinout card — kept off the pegboard's far edge so they
          don't collide with the fixed "Skip to résumé" link in the top corner. */}
      <mesh position={[0.05, 0.95, WALL_Z + 0.018]}>
        <planeGeometry args={[0.16, 0.21]} />
        <meshStandardMaterial map={schematicTex} roughness={0.9} />
      </mesh>
      <mesh position={[0.05, 0.72, WALL_Z + 0.018]}>
        <planeGeometry args={[0.14, 0.14]} />
        <meshStandardMaterial map={esp32CardTex} roughness={0.7} />
      </mesh>

      {/* Hanging cable bundles */}
      {[-0.45, -0.1, 0.1].map((x, i) => (
        <mesh key={x} position={[x, 0.64, WALL_Z + 0.02]} rotation-x={Math.PI / 2} castShadow>
          <torusGeometry args={[0.025, 0.006, 8, 16, Math.PI * 1.4]} />
          <meshStandardMaterial color={i === 0 ? '#999' : i === 1 ? '#2f6fb0' : '#333'} roughness={0.6} />
        </mesh>
      ))}

      {/* Shelf above the pegboard */}
      <mesh position={[PEGBOARD_CENTER_X, shelfY, WALL_Z + 0.08]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.02, 0.18]} />
        <meshStandardMaterial color="#5a4632" roughness={0.8} />
      </mesh>

      {/* Labelled small-parts drawer organizer */}
      <mesh position={[-0.35, shelfY + 0.035, WALL_Z + 0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.3, 0.07, 0.1]} />
        <meshStandardMaterial color="#8a7355" roughness={0.75} />
      </mesh>
      <mesh position={[-0.35, shelfY + 0.035, WALL_Z + 0.1505]}>
        <planeGeometry args={[0.3, 0.07]} />
        <meshStandardMaterial map={drawerTex} roughness={0.7} />
      </mesh>

      {/* Filament spools */}
      {[
        { x: 0.05, color: '#d94f4f' },
        { x: 0.12, color: '#39FF88' },
        { x: 0.19, color: '#e8e2d0' },
      ].map((spool) => (
        <mesh key={spool.x} position={[spool.x, shelfY + 0.05, WALL_Z + 0.1]} rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.03, 20]} />
          <meshStandardMaterial color={spool.color} roughness={0.5} />
        </mesh>
      ))}

      {/* Cardboard box */}
      <mesh position={[0.4, shelfY + 0.04, WALL_Z + 0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 0.08, 0.12]} />
        <meshStandardMaterial color="#b89968" roughness={0.9} />
      </mesh>

      {/* Shelf trophies */}
      <TurbineModel position={[0.6, shelfY + 0.01, WALL_Z + 0.1]} />
      <RobotWheelIntake position={[-0.15, shelfY + 0.01, WALL_Z + 0.06]} />
    </group>
  );
}

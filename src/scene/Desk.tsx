import { RoundedBox } from '@react-three/drei';
import { SolderingIron, Breadboard, Multimeter, CoffeeMug, SolderSpool } from './Props';
import { Oscilloscope, PowerSupply } from './Instruments';
import { JPodPrototype, LooseParts } from './EasterEggProps';
import { useAnimatedCanvasTexture } from './canvasTexture';
import SodaCans from './room/SodaCans';
import { FLOOR_Y } from './room/constants';

const DESK_WIDTH = 1.7;
const DESK_DEPTH = 0.85;
const DESK_THICKNESS = 0.04;

const ESD_MAT_WIDTH = 0.78;
const ESD_MAT_DEPTH = 0.62;
const ESD_MAT_Z = -0.05;

const PSU_HEIGHT = 0.13;

function drawEsdGrid(ctx: CanvasRenderingContext2D) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#17241f';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(143,168,154,0.25)';
  ctx.lineWidth = 1;
  const step = 16;
  for (let x = 0; x <= w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

/**
 * Thick wooden workbench top, an ESD mat (grid + coiled grounding cord)
 * under the PC, and the workbench props from CLAUDE.md §3 revision —
 * oscilloscope stacked over the bench PSU to the PC's right (fully in
 * frame), soldering station back-left, JPod breadboard + multimeter
 * front-left, a small dark mug and loose parts tucked out of the
 * foreground. Robot wheel + turbine live on the shelf (see Backdrop.tsx).
 */
export default function Desk() {
  const esdTexture = useAnimatedCanvasTexture(128, 102, drawEsdGrid, { animate: false });

  return (
    <group name="desk">
      <RoundedBox
        args={[DESK_WIDTH, DESK_THICKNESS, DESK_DEPTH]}
        radius={0.003}
        smoothness={2}
        position={[0, -DESK_THICKNESS / 2, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#3a2a18" roughness={0.75} />
      </RoundedBox>

      {/* ESD mat — flush with the desk top, the PC rests on it */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0005, ESD_MAT_Z]} receiveShadow>
        <planeGeometry args={[ESD_MAT_WIDTH, ESD_MAT_DEPTH]} />
        <meshStandardMaterial map={esdTexture} roughness={0.8} />
      </mesh>

      {/* Coiled grounding cord from the mat's front-left corner down to a snap stud */}
      <mesh
        position={[-ESD_MAT_WIDTH / 2 + 0.03, 0.01, ESD_MAT_Z + ESD_MAT_DEPTH / 2 - 0.03]}
        rotation-x={Math.PI / 2}
        castShadow
      >
        <torusGeometry args={[0.012, 0.0022, 8, 16, Math.PI * 1.6]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.6} />
      </mesh>
      <mesh position={[-ESD_MAT_WIDTH / 2 - 0.03, 0.002, ESD_MAT_Z + ESD_MAT_DEPTH / 2 + 0.03]} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.004, 12]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Instruments — oscilloscope stacked on the bench PSU, fully in frame to the PC's right */}
      <PowerSupply position={[0.48, 0, -0.14]} />
      <Oscilloscope position={[0.48, PSU_HEIGHT, -0.14]} />

      {/* Soldering station, back-left */}
      <SolderingIron position={[-0.72, 0, 0.0]} />
      <SolderSpool position={[-0.65, 0, 0.05]} />

      {/* JPod breadboard + multimeter, front-left */}
      <JPodPrototype position={[-0.58, 0, 0.3]} />
      <Breadboard position={[-0.5, 0, 0.18]} />
      <Multimeter position={[-0.42, 0, 0.33]} />

      {/* Small dark mug + loose parts, tucked out of the foreground */}
      <CoffeeMug position={[0.6, 0, -0.28]} />
      <LooseParts position={[0.6, 0, -0.1]} />

      {/* A couple of plain lime-green soda cans on the desk, a couple crushed by the bin */}
      <SodaCans deskPosition={[0.1, 0, -0.32]} binPosition={[1.5, FLOOR_Y, 0.75]} />
    </group>
  );
}

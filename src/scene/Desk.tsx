import { RoundedBox } from '@react-three/drei';
import { Quaternion, Vector3 } from 'three';
import { SolderingIron, Breadboard, Multimeter, CoffeeMug, SolderSpool } from './Props';
import { Oscilloscope, PowerSupply, HelpingHands } from './Instruments';
import { JPodPrototype, RaspberryPiRig, LooseParts } from './EasterEggProps';
import { useAnimatedCanvasTexture } from './canvasTexture';
import { BASE_WIDTH, BASE_HEIGHT } from './laptop/constants';

const JACK_POSITION = new Vector3(BASE_WIDTH / 2 + 0.001, BASE_HEIGHT * 0.5, 0.03);
const BRICK_POSITION = new Vector3(0.25, 0.008, 0.08);

/** A cylinder spanning two points, for the power cable run. */
function cableSegment(a: Vector3, b: Vector3) {
  const position = a.clone().add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a);
  const length = dir.length();
  const quaternion = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
  return { position, quaternion, length };
}

/** Laptop power brick on the bench, with a chunky barrel cable to the right-edge jack. */
function PowerBrick() {
  const cable = cableSegment(JACK_POSITION, BRICK_POSITION);
  return (
    <group>
      <RoundedBox args={[0.09, 0.016, 0.045]} radius={0.004} position={[BRICK_POSITION.x, 0.008, BRICK_POSITION.z]} castShadow receiveShadow>
        <meshStandardMaterial color="#1c1c1c" roughness={0.6} />
      </RoundedBox>
      <mesh position={cable.position} quaternion={cable.quaternion} castShadow>
        <cylinderGeometry args={[0.0035, 0.0035, cable.length, 8]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
      </mesh>
    </group>
  );
}

const DESK_WIDTH = 1.6;
const DESK_DEPTH = 0.8;
const DESK_THICKNESS = 0.04;

const ESD_MAT_WIDTH = 0.5;
const ESD_MAT_DEPTH = 0.4;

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
 * under the laptop, and the dense ring of instruments and props from
 * CLAUDE.md §3 revision — arranged in a loose arc around the laptop
 * footprint (half-extents ~0.15 x 0.12) so each stays at least partially in
 * frame from the 3/4 hero camera, with a clear halo immediately around the
 * laptop itself.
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

      {/* ESD mat — flush with the desk top, laptop and props rest on it */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0005, 0]} receiveShadow>
        <planeGeometry args={[ESD_MAT_WIDTH, ESD_MAT_DEPTH]} />
        <meshStandardMaterial map={esdTexture} roughness={0.8} />
      </mesh>

      {/* Coiled grounding cord from the mat's front-left corner down to a snap stud */}
      <mesh
        position={[-ESD_MAT_WIDTH / 2 + 0.03, 0.01, ESD_MAT_DEPTH / 2 - 0.03]}
        rotation-x={Math.PI / 2}
        castShadow
      >
        <torusGeometry args={[0.012, 0.0022, 8, 16, Math.PI * 1.6]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.6} />
      </mesh>
      <mesh position={[-ESD_MAT_WIDTH / 2 - 0.03, 0.002, ESD_MAT_DEPTH / 2 + 0.03]} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.004, 12]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Instruments — the stars, back row and sides */}
      <Oscilloscope position={[0.42, 0, -0.26]} />
      <PowerSupply position={[0.46, 0, -0.14]} />
      <SolderingIron position={[0.24, 0, -0.3]} />
      <SolderSpool position={[0.31, 0, -0.24]} />
      <HelpingHands position={[0.08, 0, 0.22]} />
      <Multimeter position={[-0.4, 0, 0.25]} />

      {/* Easter-egg props */}
      <JPodPrototype position={[-0.2, 0, 0.28]} />
      <RaspberryPiRig position={[-0.58, 0, -0.04]} />
      <Breadboard position={[-0.52, 0, 0.18]} />

      {/* Everyday props */}
      <CoffeeMug position={[0.3, 0, 0.14]} />
      <LooseParts position={[0.4, 0, 0.15]} />
      <PowerBrick />
    </group>
  );
}

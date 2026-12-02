import { Instance, Instances } from '@react-three/drei';
import HoverProp from '../HoverProp';

const SODA_GREEN = '#9fd84a';
const CAN_RADIUS = 0.016;
const CAN_HEIGHT = 0.06;

const desk: [number, number, number][] = [
  [0, 0, 0],
  [0.045, 0, 0.01],
];
const crushed: [number, number, number][] = [
  [0, 0, 0],
  [0.03, 0, -0.015],
];

/** Plain lime-green soda cans, no logos — a couple upright on the desk, a couple crushed by the bin. */
export default function SodaCans({ deskPosition, binPosition }: { deskPosition: [number, number, number]; binPosition: [number, number, number] }) {
  return (
    <>
      <HoverProp label="fuel" position={deskPosition}>
        <Instances limit={desk.length} castShadow>
          <cylinderGeometry args={[CAN_RADIUS, CAN_RADIUS, CAN_HEIGHT, 16]} />
          <meshStandardMaterial color={SODA_GREEN} roughness={0.35} metalness={0.4} />
          {desk.map((p, i) => (
            <Instance key={i} position={[p[0], CAN_HEIGHT / 2, p[2]]} />
          ))}
        </Instances>
      </HoverProp>

      <mesh position={[binPosition[0], binPosition[1] + 0.06, binPosition[2]]} castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.04, 0.12, 16, 1, true]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.7} side={2} />
      </mesh>

      <HoverProp label="fuel (empty)" position={binPosition}>
        <Instances limit={crushed.length} castShadow>
          <cylinderGeometry args={[CAN_RADIUS * 1.1, CAN_RADIUS * 0.7, CAN_HEIGHT * 0.5, 10]} />
          <meshStandardMaterial color={SODA_GREEN} roughness={0.45} metalness={0.3} />
          {crushed.map((p, i) => (
            <Instance key={i} position={[p[0] + 0.08, CAN_HEIGHT * 0.25, p[2] + 0.08]} rotation={[0.3, i, 0.2]} />
          ))}
        </Instances>
      </HoverProp>
    </>
  );
}

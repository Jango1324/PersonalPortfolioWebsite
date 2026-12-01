import { useMemo } from 'react';
import { Quaternion, Vector3 } from 'three';
import { LAMP_BASE_POSITION, LAMP_ELBOW_POSITION, LAMP_HEAD_POSITION, LAMP_WARM_COLOR } from './lampConstants';

const UP = new Vector3(0, 1, 0);
const FORWARD = new Vector3(0, 0, 1);

/** A cylinder spanning two points — avoids hand-computing arm rotation angles. */
function segment(a: Vector3, b: Vector3, radius: number) {
  const position = a.clone().add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a);
  const length = dir.length();
  const quaternion = new Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
  return { position, quaternion, length, radius };
}

/** A row of small rings along a-to-b, their holes facing down the segment — a visible tension spring. */
function springRings(a: Vector3, b: Vector3, ringRadius: number, count: number) {
  const dir = b.clone().sub(a);
  const length = dir.length();
  const dirNorm = dir.clone().normalize();
  const quaternion = new Quaternion().setFromUnitVectors(FORWARD, dirNorm);
  return Array.from({ length: count }, (_, i) => ({
    position: a.clone().add(dirNorm.clone().multiplyScalar(((i + 0.5) / count) * length)),
    quaternion,
    radius: ringRadius,
  }));
}

/**
 * Visible articulated desk lamp — the scene's key light source, modeled so
 * it reads as an actual fixture rather than an invisible spotLight. Two
 * sprung arms (a rigid bar plus a visible coil spring alongside it) bend
 * from a weighted base up and over to a shade aimed at the laptop — CLAUDE.md
 * §3 revision. The real `spotLight` lives in Lighting.tsx, aimed from
 * LAMP_HEAD_POSITION so the glowing bulb here lines up with where the light
 * actually originates.
 */
export default function DeskLamp() {
  const base = useMemo(() => new Vector3(...LAMP_BASE_POSITION), []);
  const elbow = useMemo(() => new Vector3(...LAMP_ELBOW_POSITION), []);
  const head = useMemo(() => new Vector3(...LAMP_HEAD_POSITION), []);

  const lowerArm = useMemo(() => segment(base, elbow, 0.0028), [base, elbow]);
  const upperArm = useMemo(() => segment(elbow, head, 0.0024), [elbow, head]);
  const lowerSpring = useMemo(() => springRings(base, elbow, 0.005, 7), [base, elbow]);
  const upperSpring = useMemo(() => springRings(elbow, head, 0.0045, 6), [elbow, head]);

  return (
    <group name="desk-lamp">
      <mesh position={[base.x, 0.003, base.z]} castShadow receiveShadow>
        <cylinderGeometry args={[0.022, 0.026, 0.006, 20]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.5} metalness={0.3} />
      </mesh>

      <mesh position={lowerArm.position} quaternion={lowerArm.quaternion} castShadow>
        <cylinderGeometry args={[lowerArm.radius, lowerArm.radius, lowerArm.length, 10]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.4} metalness={0.4} />
      </mesh>
      {lowerSpring.map((ring, i) => (
        <mesh key={i} position={ring.position} quaternion={ring.quaternion}>
          <torusGeometry args={[ring.radius, 0.0006, 6, 10]} />
          <meshStandardMaterial color="#9a9a90" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}

      <mesh position={elbow} castShadow>
        <sphereGeometry args={[0.0045, 12, 12]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.4} metalness={0.4} />
      </mesh>

      <mesh position={upperArm.position} quaternion={upperArm.quaternion} castShadow>
        <cylinderGeometry args={[upperArm.radius, upperArm.radius, upperArm.length, 10]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.4} metalness={0.4} />
      </mesh>
      {upperSpring.map((ring, i) => (
        <mesh key={i} position={ring.position} quaternion={ring.quaternion}>
          <torusGeometry args={[ring.radius, 0.0005, 6, 10]} />
          <meshStandardMaterial color="#9a9a90" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}

      {/* Shade — open cone, tilted to face down toward the bench */}
      <mesh position={head} rotation-x={Math.PI * 0.68} castShadow>
        <coneGeometry args={[0.02, 0.03, 20, 1, true]} />
        <meshStandardMaterial color="#d8d2c0" roughness={0.55} side={2} />
      </mesh>

      {/* Bulb glow glimpsed inside the shade */}
      <mesh position={[head.x, head.y - 0.004, head.z]}>
        <sphereGeometry args={[0.0045, 10, 10]} />
        <meshStandardMaterial
          color={LAMP_WARM_COLOR}
          emissive={LAMP_WARM_COLOR}
          emissiveIntensity={1.4}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

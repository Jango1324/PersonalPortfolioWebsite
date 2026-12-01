import { useMemo } from 'react';
import { Quaternion, Vector3 } from 'three';
import { LAMP_BASE_POSITION, LAMP_ELBOW_POSITION, LAMP_HEAD_POSITION, LAMP_WARM_COLOR } from './lampConstants';

const UP = new Vector3(0, 1, 0);

/** A cylinder spanning two points — avoids hand-computing arm rotation angles. */
function segment(a: Vector3, b: Vector3, radius: number) {
  const position = a.clone().add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a);
  const length = dir.length();
  const quaternion = new Quaternion().setFromUnitVectors(UP, dir.normalize());
  return { position, quaternion, length, radius };
}

/**
 * Visible articulated desk lamp — the scene's key light source, modeled so
 * it reads as an actual fixture rather than an invisible spotLight. The real
 * `spotLight` lives in Lighting.tsx, aimed from LAMP_HEAD_POSITION so the
 * glowing bulb here lines up with where the light actually originates.
 */
export default function DeskLamp() {
  const base = useMemo(() => new Vector3(...LAMP_BASE_POSITION), []);
  const elbow = useMemo(() => new Vector3(...LAMP_ELBOW_POSITION), []);
  const head = useMemo(() => new Vector3(...LAMP_HEAD_POSITION), []);

  const lowerArm = useMemo(() => segment(base, elbow, 0.028), [base, elbow]);
  const upperArm = useMemo(() => segment(elbow, head, 0.024), [elbow, head]);

  return (
    <group name="desk-lamp">
      <mesh position={[base.x, 0.03, base.z]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.26, 0.06, 20]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.5} metalness={0.3} />
      </mesh>

      <mesh position={lowerArm.position} quaternion={lowerArm.quaternion} castShadow>
        <cylinderGeometry args={[lowerArm.radius, lowerArm.radius, lowerArm.length, 10]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.4} metalness={0.4} />
      </mesh>

      <mesh position={elbow} castShadow>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.4} metalness={0.4} />
      </mesh>

      <mesh position={upperArm.position} quaternion={upperArm.quaternion} castShadow>
        <cylinderGeometry args={[upperArm.radius, upperArm.radius, upperArm.length, 10]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.4} metalness={0.4} />
      </mesh>

      {/* Shade — open cone, tilted to face down toward the bench */}
      <mesh position={head} rotation-x={Math.PI * 0.68} castShadow>
        <coneGeometry args={[0.2, 0.3, 20, 1, true]} />
        <meshStandardMaterial color="#d8d2c0" roughness={0.55} side={2} />
      </mesh>

      {/* Bulb glow glimpsed inside the shade */}
      <mesh position={[head.x, head.y - 0.04, head.z]}>
        <sphereGeometry args={[0.045, 10, 10]} />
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

import { useMemo } from 'react';
import { Quaternion, Vector3 } from 'three';

type Point3 = [number, number, number];

/** A flat grey IDE ribbon or a round power lead, as a short chain of straight segments between
 * real waypoints — CLAUDE.md §3 "Physical layout" (Phase 6c): "nothing floats. Everything is
 * attached to something." Replaces Phase 6's single decorative cable clump, which sat at one
 * fixed spot with no relation to the drives/motherboard/PSU it was meant to represent. */
export interface CableRun {
  /** 2 or 3 world-relative waypoints (relative to this component's own `position`) — a straight
   * run or one gentle bend. */
  points: Point3[];
  color: string;
  /** Ribbon (flat box cross-section) vs a round power lead (cylinder). */
  kind: 'ribbon' | 'round';
  /** Cross-section size: ribbon width or round radius. */
  size?: number;
}

function useSegmentTransform(from: Point3, to: Point3, axis: 'x' | 'y') {
  return useMemo(() => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const dir = b.clone().sub(a);
    const length = dir.length();
    if (length > 0.00001) dir.normalize();
    const base = axis === 'x' ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
    const quat = new Quaternion().setFromUnitVectors(base, length > 0.00001 ? dir : base);
    return { mid: [mid.x, mid.y, mid.z] as Point3, length, quat };
  }, [from, to, axis]);
}

function RibbonSegment({
  from,
  to,
  color,
  width,
}: {
  from: Point3;
  to: Point3;
  color: string;
  width: number;
}) {
  const { mid, length, quat } = useSegmentTransform(from, to, 'x');
  return (
    <mesh position={mid} quaternion={quat} castShadow>
      <boxGeometry args={[length, width, 0.0015]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  );
}

function RoundSegment({
  from,
  to,
  color,
  radius,
}: {
  from: Point3;
  to: Point3;
  color: string;
  radius: number;
}) {
  const { mid, length, quat } = useSegmentTransform(from, to, 'y');
  return (
    <mesh position={mid} quaternion={quat} castShadow>
      <cylinderGeometry args={[radius, radius, length, 8]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  );
}

function Run({ run }: { run: CableRun }) {
  const segments = run.points
    .slice(0, -1)
    .map((from, i) => [from, run.points[i + 1]] as [Point3, Point3]);
  return (
    <>
      {segments.map(([from, to], i) =>
        run.kind === 'ribbon' ? (
          <RibbonSegment key={i} from={from} to={to} color={run.color} width={run.size ?? 0.018} />
        ) : (
          <RoundSegment key={i} from={from} to={to} color={run.color} radius={run.size ?? 0.0032} />
        ),
      )}
    </>
  );
}

/**
 * Grey IDE ribbon cables running from the motherboard's IDE header to each drive, plus the PSU's
 * power leads running to the motherboard's ATX header and the hard drive — every run is a real
 * path between two assembled parts' actual positions (computed once in `Tower.tsx` and passed
 * in as `runs`), not a static prop floating in open space. Non-clickable set dressing
 * (CLAUDE.md §3).
 */
export default function RibbonCables({ runs }: { runs: CableRun[] }) {
  return (
    <group name="ribbon-cables">
      {runs.map((run, i) => (
        <Run key={i} run={run} />
      ))}
    </group>
  );
}

import { Instance, Instances } from '@react-three/drei';
import { theme } from '../../app/theme';

const STICK_SPACING = 0.009;
const STICK_HEIGHT = 0.035;
const STICK_LENGTH = 0.13;
const CHIP_COUNT = 4;

/** RAM sticks — Skills project (CLAUDE.md §3 table). Two SDRAM-style DIMMs — right of the CPU,
 * matching the board's 3-slot footprint with one left empty (CLAUDE.md §3 "Physical layout",
 * Phase 6c) — each with a visible notch, a row of small chips, and a gold edge-connector
 * strip. */
export default function Ram({ position }: { position: [number, number, number] }) {
  const sticks = [0, 1].map((i) => i * STICK_SPACING);

  return (
    <group name="ram" position={position}>
      {sticks.map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          {/* The PCB itself, with a small notch cut into its lower edge (two slim boxes either
              side of a gap, rather than a single bar) — cheap stand-in for a real notch cutout. */}
          <mesh position={[0, 0, -0.03]} castShadow>
            <boxGeometry args={[0.001, STICK_HEIGHT, STICK_LENGTH * 0.4 - 0.004]} />
            <meshStandardMaterial color={theme.pcbGreen} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.03]} castShadow>
            <boxGeometry args={[0.001, STICK_HEIGHT, STICK_LENGTH * 0.6 - 0.004]} />
            <meshStandardMaterial color={theme.pcbGreen} roughness={0.5} />
          </mesh>

          {/* Gold edge-connector teeth along the bottom */}
          <Instances limit={14}>
            <boxGeometry args={[0.0012, 0.004, 0.006]} />
            <meshStandardMaterial color="#c9a227" metalness={0.75} roughness={0.3} />
            {Array.from({ length: 14 }, (_, t) => (
              <Instance
                key={t}
                position={[
                  0,
                  -STICK_HEIGHT / 2 + 0.002,
                  -STICK_LENGTH / 2 + 0.006 + t * (STICK_LENGTH / 14),
                ]}
              />
            ))}
          </Instances>

          {/* A row of small chips on the face */}
          {Array.from({ length: CHIP_COUNT }, (_, c) => (
            <mesh
              key={c}
              position={[0.0007, 0.006, -STICK_LENGTH / 2 + 0.02 + c * (STICK_LENGTH / CHIP_COUNT)]}
            >
              <boxGeometry args={[0.0008, 0.016, 0.022]} />
              <meshStandardMaterial color="#13120f" roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

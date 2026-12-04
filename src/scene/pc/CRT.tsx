import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances, RoundedBox, Text } from '@react-three/drei';
import type { Group, Mesh } from 'three';
import { theme } from '../../app/theme';
import { useRoughnessNoiseTexture } from '../pcMaterials';
import { useCrtScreenMaterial, getCrtGlassAlphaTexture } from './crtShader';
import { useCrtTerminalTexture } from '../../terminal/useCrtTerminalTexture';
import { remap01 } from './caseOpen';
import { CRT_SLIDE_OFFSET, POWER_WARMUP_END } from '../sceneConstants';
import {
  CRT_WIDTH,
  CRT_HEIGHT,
  CRT_DEPTH,
  CRT_STAND_HEIGHT,
  CRT_SCREEN_WIDTH,
  CRT_SCREEN_HEIGHT,
  NO_KEY_LIGHT_LAYER,
} from './constants';

const SCREEN_WIDTH = CRT_SCREEN_WIDTH;
const SCREEN_HEIGHT = CRT_SCREEN_HEIGHT;
const BODY_HEIGHT = CRT_HEIGHT + 0.015;
/** CRT/keyboard/mouse dim + slide slightly aside during this slice of the shared case-open
 * progress — CLAUDE.md §3 (Phase 6: "dim and slide slightly aside", not fly off-screen). */
const SLIDE_WINDOW: [number, number] = [0, 0.3];
/** Degauss "thunk" wobble window — right at the very start of the power-on warm-up. */
const THUNK_WINDOW: [number, number] = [0.01, 0.1];

/**
 * 15" beige CRT monitor — thick bezel, a stepped case tapering back to suggest
 * the tube, a swivel stand, brightness/contrast knobs, and a brand badge.
 * During "Open it up" it dims and slides slightly aside (`caseOpen`); during
 * "Power on" it degausses (a quick wobble) and its screen warms from dark to
 * the full raster, then shows the live terminal, rendered through a CRT
 * shader on the curved screen mesh with a reflective glass layer on top —
 * CLAUDE.md §3 "Power on path".
 */
export default function CRT({ caseOpen, power }: { caseOpen: number; power: number }) {
  const noise = useRoughnessNoiseTexture(4);
  const thunkRef = useRef<Group>(null);

  const warmupT = remap01(power, 0, POWER_WARMUP_END);

  const slideT = remap01(caseOpen, SLIDE_WINDOW[0], SLIDE_WINDOW[1]);
  // Dim, don't vanish — Phase 6's "dim and slide slightly aside" is a partial fade (to 55%),
  // unlike the old explode's full fade-out.
  const opacity = 1 - slideT * 0.45;
  const offset: [number, number, number] = [
    CRT_SLIDE_OFFSET[0] * slideT,
    CRT_SLIDE_OFFSET[1] * slideT,
    CRT_SLIDE_OFFSET[2] * slideT,
  ];

  const terminalTexture = useCrtTerminalTexture(warmupT);
  const screenMaterial = useCrtScreenMaterial(terminalTexture, warmupT, opacity);
  const glassAlphaTexture = getCrtGlassAlphaTexture();

  useFrame(({ clock }) => {
    if (!thunkRef.current) return;
    const thunkT = remap01(power, THUNK_WINDOW[0], THUNK_WINDOW[1]);
    if (thunkT > 0 && thunkT < 1) {
      const wobble = Math.sin(clock.getElapsedTime() * 70) * (1 - thunkT) * 0.006;
      thunkRef.current.position.x = wobble;
      thunkRef.current.rotation.z = wobble * 0.4;
    } else {
      thunkRef.current.position.x = 0;
      thunkRef.current.rotation.z = 0;
    }
  });

  return (
    <group name="crt-monitor" position={offset} visible={opacity > 0.01}>
      <group ref={thunkRef}>
        {/* Swivel stand — short enough its own cast shadow is lost under the bezel above it
            (CLAUDE.md §3 perf budget) */}
        <mesh position={[0, CRT_STAND_HEIGHT / 2, 0]} receiveShadow>
          <cylinderGeometry args={[0.1, 0.12, CRT_STAND_HEIGHT, 20]} />
          <meshStandardMaterial
            color={theme.pcPlasticDark}
            roughness={0.6}
            roughnessMap={noise}
            transparent
            opacity={opacity}
          />
        </mesh>

        <group position={[0, CRT_STAND_HEIGHT, 0]}>
          {/* Front bezel */}
          <RoundedBox
            args={[CRT_WIDTH, BODY_HEIGHT, CRT_DEPTH * 0.4]}
            radius={0.012}
            smoothness={4}
            position={[0, BODY_HEIGHT / 2, CRT_DEPTH * 0.3]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={theme.pcPlastic}
              roughness={0.55}
              roughnessMap={noise}
              metalness={0.05}
              transparent
              opacity={opacity}
            />
          </RoundedBox>

          {/* Tapered body, narrower, extending back to suggest the tube */}
          <RoundedBox
            args={[CRT_WIDTH * 0.72, BODY_HEIGHT * 0.82, CRT_DEPTH * 0.72]}
            radius={0.03}
            smoothness={4}
            position={[0, BODY_HEIGHT / 2, -CRT_DEPTH * 0.1]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={theme.pcPlastic}
              roughness={0.55}
              roughnessMap={noise}
              metalness={0.05}
              transparent
              opacity={opacity}
            />
          </RoundedBox>

          {/* Screen — the terminal's canvas texture through the CRT shader (barrel curvature,
              scanlines, RGB mask, rolling band, vignette, flicker). `uv` on the click event is
              provided automatically by R3F's raycaster for UV-mapped meshes — clickable terminal
              links (Phase 4) hit-test against it the same way; for now a click just focuses the
              hidden input so typing works immediately after clicking into the 3D view. */}
          <mesh
            position={[0, BODY_HEIGHT / 2, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2 + 0.001]}
            material={screenMaterial}
            onClick={() => document.getElementById('terminal-hidden-input')?.focus()}
          >
            <planeGeometry args={[SCREEN_WIDTH, SCREEN_HEIGHT, 32, 32]} />
          </mesh>

          {/* Glass layer on top — a flat dark tint only, no glare arc in idle or powered-on
              views (CLAUDE.md §3 "Lighting without visible beams", Phase 2h). Excluded from the
              key light's layer (`NO_KEY_LIGHT_LAYER`, set via ref since R3F has no JSX prop for
              `layers`) so it never picks up a direct hot-spot; clearcoat is low and diffuse
              enough (high `clearcoatRoughness`) that even the faint `<Environment>` IBL reads as
              a soft sheen rather than a crisp reflected arc. The rounded-rect alpha mask matches
              the shader's own cutout on the screen mesh below it. */}
          <mesh
            ref={(mesh: Mesh | null) => mesh?.layers.set(NO_KEY_LIGHT_LAYER)}
            position={[0, BODY_HEIGHT / 2, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2 + 0.0025]}
          >
            <planeGeometry args={[SCREEN_WIDTH, SCREEN_HEIGHT]} />
            <meshPhysicalMaterial
              color="#000000"
              alphaMap={glassAlphaTexture}
              transparent
              opacity={opacity * 0.35}
              roughness={0.4}
              clearcoat={0.2}
              clearcoatRoughness={0.6}
              metalness={0}
            />
          </mesh>

          {/* Brightness / contrast knobs, bottom-right of the bezel */}
          <Instances limit={2}>
            <cylinderGeometry args={[0.007, 0.007, 0.006, 14]} />
            <meshStandardMaterial
              color={theme.pcPlasticDark}
              roughness={0.5}
              transparent
              opacity={opacity}
            />
            <Instance
              position={[
                CRT_WIDTH / 2 - 0.05,
                BODY_HEIGHT * 0.18,
                CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2,
              ]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <Instance
              position={[
                CRT_WIDTH / 2 - 0.08,
                BODY_HEIGHT * 0.18,
                CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2,
              ]}
              rotation={[Math.PI / 2, 0, 0]}
            />
          </Instances>

          {/* Power LED — brightens as the CRT powers on */}
          <mesh position={[0, BODY_HEIGHT * 0.18, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2]}>
            <sphereGeometry args={[0.0025, 8, 8]} />
            <meshStandardMaterial
              color={theme.accent}
              emissive={theme.accent}
              emissiveIntensity={0.3 + power * 0.7}
              toneMapped={false}
              transparent
              opacity={opacity}
            />
          </mesh>

          {/* Brand badge */}
          <Text
            position={[0, BODY_HEIGHT - 0.025, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2]}
            fontSize={0.012}
            color={theme.muted}
            anchorX="center"
            anchorY="middle"
            fillOpacity={opacity}
          >
            zOS
          </Text>
        </group>
      </group>
    </group>
  );
}

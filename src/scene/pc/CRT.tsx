import { useEffect, useMemo } from 'react';
import { Instance, Instances, RoundedBox, Text } from '@react-three/drei';
import { theme } from '../../app/theme';
import { useRoughnessNoiseTexture } from '../pcMaterials';
import { createDynamicCanvasTexture } from '../canvasTexture';
import { remap01 } from './explodeConstants';
import { CRT_SLIDE_OFFSET } from '../sceneConstants';
import {
  CRT_WIDTH,
  CRT_HEIGHT,
  CRT_DEPTH,
  CRT_BEZEL,
  CRT_STAND_HEIGHT,
} from './constants';

const SCREEN_WIDTH = CRT_WIDTH - CRT_BEZEL * 2;
const SCREEN_HEIGHT = CRT_HEIGHT - CRT_BEZEL * 2;
const BODY_HEIGHT = CRT_HEIGHT + 0.015;
/** CRT/keyboard/mouse slide away + fade during this slice of the shared explode progress. */
const SLIDE_WINDOW: [number, number] = [0, 0.3];

/** A small canvas texture standing in for "a white dot expanding into a dim raster glow" — CLAUDE.md §3 "Power on path". */
function useCrtScreenTexture(power: number) {
  const state = useMemo(() => createDynamicCanvasTexture(128, 96), []);

  useEffect(() => {
    const { ctx, canvas, update } = state;
    ctx.fillStyle = '#05100a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (power > 0.02) {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const maxR = Math.hypot(cx, cy);
      const r = Math.max(1.5, power * maxR);
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      gradient.addColorStop(0, `rgba(214, 245, 224, ${0.3 + power * 0.5})`);
      gradient.addColorStop(1, 'rgba(214, 245, 224, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    update();
  }, [state, power]);

  return state.texture;
}

/**
 * 15" beige CRT monitor — thick bezel, a stepped case tapering back to suggest
 * the tube, a swivel stand, brightness/contrast knobs, and a brand badge.
 * During "Open it up" it slides away and fades (`explode`); during "Power
 * on" its screen warms from dark to a dim raster glow (`power`) — CLAUDE.md §3.
 */
export default function CRT({ explode, power }: { explode: number; power: number }) {
  const noise = useRoughnessNoiseTexture(4);
  const screenTexture = useCrtScreenTexture(power);

  const slideT = remap01(explode, SLIDE_WINDOW[0], SLIDE_WINDOW[1]);
  const opacity = 1 - slideT;
  const offset: [number, number, number] = [
    CRT_SLIDE_OFFSET[0] * slideT,
    CRT_SLIDE_OFFSET[1] * slideT,
    CRT_SLIDE_OFFSET[2] * slideT,
  ];

  return (
    <group name="crt-monitor" position={offset} visible={opacity > 0.01}>
      {/* Swivel stand — short enough its own cast shadow is lost under the bezel above it
          (CLAUDE.md §3 perf budget) */}
      <mesh position={[0, CRT_STAND_HEIGHT / 2, 0]} receiveShadow>
        <cylinderGeometry args={[0.1, 0.12, CRT_STAND_HEIGHT, 20]} />
        <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.6} roughnessMap={noise} transparent opacity={opacity} />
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
          <meshStandardMaterial color={theme.pcPlastic} roughness={0.55} roughnessMap={noise} metalness={0.05} transparent opacity={opacity} />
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
          <meshStandardMaterial color={theme.pcPlastic} roughness={0.55} roughnessMap={noise} metalness={0.05} transparent opacity={opacity} />
        </RoundedBox>

        {/* Screen — dark curved-ish glass inset in the bezel; warms up with `power` */}
        <mesh position={[0, BODY_HEIGHT / 2, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2 + 0.001]}>
          <boxGeometry args={[SCREEN_WIDTH, SCREEN_HEIGHT, 0.006]} />
          <meshPhysicalMaterial
            color="#05100a"
            roughness={0.2}
            clearcoat={0.7}
            clearcoatRoughness={0.12}
            emissive="#ffffff"
            emissiveMap={screenTexture}
            emissiveIntensity={1.1}
            transparent
            opacity={opacity}
          />
        </mesh>

        {/* Brightness / contrast knobs, bottom-right of the bezel */}
        <Instances limit={2}>
          <cylinderGeometry args={[0.007, 0.007, 0.006, 14]} />
          <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.5} transparent opacity={opacity} />
          <Instance
            position={[CRT_WIDTH / 2 - 0.05, BODY_HEIGHT * 0.18, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Instance
            position={[CRT_WIDTH / 2 - 0.08, BODY_HEIGHT * 0.18, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2]}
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
  );
}

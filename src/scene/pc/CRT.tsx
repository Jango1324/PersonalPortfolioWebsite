import { Instance, Instances, RoundedBox, Text } from '@react-three/drei';
import { theme } from '../../app/theme';
import { useRoughnessNoiseTexture } from '../pcMaterials';
import HoverProp from '../HoverProp';
import Webcam from './Webcam';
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

/**
 * 15" beige CRT monitor — thick bezel, a stepped case tapering back to suggest
 * the tube, a swivel stand, brightness/contrast knobs, a brand badge, and a
 * webcam clipped on top (visible from the start — the Pedestrian Detection
 * project's camera). Screen is dark/inert for now; a later phase drives the
 * boot-up raster glow without touching this geometry.
 */
export default function CRT() {
  const noise = useRoughnessNoiseTexture(4);

  return (
    <group name="crt-monitor">
      {/* Swivel stand */}
      <mesh position={[0, CRT_STAND_HEIGHT / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.12, CRT_STAND_HEIGHT, 20]} />
        <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.6} roughnessMap={noise} />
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
          <meshStandardMaterial color={theme.pcPlastic} roughness={0.55} roughnessMap={noise} metalness={0.05} />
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
          <meshStandardMaterial color={theme.pcPlastic} roughness={0.55} roughnessMap={noise} metalness={0.05} />
        </RoundedBox>

        {/* Screen — dark curved-ish glass inset in the bezel */}
        <mesh position={[0, BODY_HEIGHT / 2, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2 + 0.001]}>
          <boxGeometry args={[SCREEN_WIDTH, SCREEN_HEIGHT, 0.006]} />
          <meshPhysicalMaterial color="#05100a" roughness={0.2} clearcoat={0.7} clearcoatRoughness={0.12} />
        </mesh>

        {/* Brightness / contrast knobs, bottom-right of the bezel */}
        <Instances limit={2} castShadow>
          <cylinderGeometry args={[0.007, 0.007, 0.006, 14]} />
          <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.5} />
          <Instance
            position={[CRT_WIDTH / 2 - 0.05, BODY_HEIGHT * 0.18, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Instance
            position={[CRT_WIDTH / 2 - 0.08, BODY_HEIGHT * 0.18, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2]}
            rotation={[Math.PI / 2, 0, 0]}
          />
        </Instances>

        {/* Power LED */}
        <mesh position={[0, BODY_HEIGHT * 0.18, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2]}>
          <sphereGeometry args={[0.0025, 8, 8]} />
          <meshStandardMaterial color={theme.accent} emissive={theme.accent} emissiveIntensity={0.6} toneMapped={false} />
        </mesh>

        {/* Brand badge */}
        <Text
          position={[0, BODY_HEIGHT - 0.025, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2]}
          fontSize={0.012}
          color={theme.muted}
          anchorX="center"
          anchorY="middle"
        >
          zOS
        </Text>

        {/* Webcam clipped on top, visible from the start */}
        <Webcam position={[0, BODY_HEIGHT + 0.004, CRT_DEPTH * 0.25]} />

        {/* Sticky note on the bezel's front corner */}
        <HoverProp
          label="still not done"
          position={[CRT_WIDTH / 2 - 0.03, BODY_HEIGHT - 0.03, CRT_DEPTH * 0.3 + CRT_DEPTH * 0.2 + 0.001]}
        >
          <group rotation-z={0.12}>
            <mesh castShadow>
              <planeGeometry args={[0.035, 0.035]} />
              <meshStandardMaterial color="#f5e268" roughness={0.9} />
            </mesh>
            <Text
              position={[0, 0, 0.0001]}
              fontSize={0.0035}
              color="#2a2a1a"
              anchorX="center"
              anchorY="middle"
              maxWidth={0.03}
              textAlign="center"
            >
              {'TODO:\nget co-op'}
            </Text>
          </group>
        </HoverProp>
      </group>
    </group>
  );
}

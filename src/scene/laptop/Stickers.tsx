import { Text } from '@react-three/drei';
import { theme } from '../../app/theme';
import { BASE_HEIGHT } from './constants';

const DECK_Y = BASE_HEIGHT + 0.0002;

interface StickerProps {
  x: number;
  color: string;
  children: string;
  fontSize?: number;
}

function Sticker({ x, color, children, fontSize = 0.0045 }: StickerProps) {
  return (
    <group position={[x, DECK_Y, 0.072]} rotation-x={-Math.PI / 2}>
      <mesh position={[0, 0, -0.0001]}>
        <planeGeometry args={[0.032, 0.014]} />
        <meshStandardMaterial color="#0e140f" roughness={0.8} />
      </mesh>
      <Text fontSize={fontSize} color={color} anchorX="center" anchorY="middle" maxWidth={0.03}>
        {children}
      </Text>
    </group>
  );
}

/** Three palm-rest stickers, per CLAUDE.md §3 — decorative, no interaction in phase 2. */
export default function Stickers() {
  return (
    <group name="stickers">
      <Sticker x={-0.042} color={theme.accent}>
        UBC EE
      </Sticker>
      <Sticker x={0} color={theme.warn} fontSize={0.008}>
        {'⚡'}
      </Sticker>
      <Sticker x={0.042} color={theme.muted} fontSize={0.0035}>
        ESP32 INSIDE
      </Sticker>
    </group>
  );
}

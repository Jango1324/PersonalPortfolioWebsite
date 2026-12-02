/** IDE ribbon cables — set dressing, no project attached yet. Hidden until Phase 6. */
export default function RibbonCables({ position }: { position: [number, number, number] }) {
  return (
    <mesh name="ribbon-cables" position={position} rotation-x={Math.PI / 2} castShadow>
      <boxGeometry args={[0.1, 0.16, 0.002]} />
      <meshStandardMaterial color="#c0c0b8" roughness={0.6} />
    </mesh>
  );
}

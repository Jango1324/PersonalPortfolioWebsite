/** HDD — set dressing, no project attached yet. Hidden until Phase 6. */
export default function Hdd({ position }: { position: [number, number, number] }) {
  return (
    <mesh name="hdd" position={position} castShadow receiveShadow>
      <boxGeometry args={[0.1, 0.026, 0.147]} />
      <meshStandardMaterial color="#2a2a2a" metalness={0.4} roughness={0.5} />
    </mesh>
  );
}

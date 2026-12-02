/** PSU — About / Education project, "what powers me" (CLAUDE.md §3 table). Hidden until Phase 6. */
export default function Psu({ position }: { position: [number, number, number] }) {
  return (
    <group name="psu-internal" position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.09, 0.14]} />
        <meshStandardMaterial color="#d8d2c0" roughness={0.6} />
      </mesh>
      {/* cable bundle exiting toward the motherboard */}
      <mesh position={[0, -0.02, -0.08]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.05, 10]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.6} />
      </mesh>
    </group>
  );
}

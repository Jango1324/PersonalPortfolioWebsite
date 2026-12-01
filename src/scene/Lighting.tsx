/**
 * Warm desk-lamp key light (soft shadows) + a dim cool fill standing in for
 * light from an off-screen window. CLAUDE.md §3 — "an engineer's workbench
 * at night."
 */
export default function Lighting() {
  return (
    <>
      <spotLight
        position={[1.3, 2.3, -0.7]}
        angle={0.55}
        penumbra={0.65}
        intensity={6}
        color="#ffd9a0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-radius={6}
      />
      <hemisphereLight args={['#3a4a5c', '#0b0f0c', 0.35]} />
      <ambientLight intensity={0.08} />
    </>
  );
}

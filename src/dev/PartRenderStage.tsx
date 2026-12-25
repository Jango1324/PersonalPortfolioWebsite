import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { AgXToneMapping, Box3, Vector3, type Group } from 'three';
import Motherboard from '../scene/parts/Motherboard';
import Ram from '../scene/parts/Ram';
import HeatsinkFan from '../scene/parts/HeatsinkFan';
import SoundCard from '../scene/parts/SoundCard';
import Gpu from '../scene/parts/Gpu';
import Psu from '../scene/parts/Psu';
import type { PartId } from '../data/types';

const ORIGIN: [number, number, number] = [0, 0, 0];

/** Same part components the real interior uses, each at its own local origin instead of its
 * assembled position — `scripts/render-parts.mjs` screenshots this one at a time. */
const PARTS: Partial<Record<PartId, React.ReactNode>> = {
  motherboard: <Motherboard position={ORIGIN} />,
  ram: <Ram position={ORIGIN} />,
  heatsinkFan: <HeatsinkFan position={ORIGIN} />,
  soundCard: <SoundCard position={ORIGIN} />,
  gpu: <Gpu position={ORIGIN} />,
  psu: <Psu position={ORIGIN} />,
};

/** Frames the camera on the rendered part's own bounding box (CLAUDE.md's own "computed from the
 * actual 3D bounding box, not eyeballed" rule, §3 "Framing") rather than a hand-picked offset —
 * each part's local origin isn't necessarily its visual centre, so a fixed camera look-angle
 * cropped some parts badly before this. Waits a frame so instanced meshes have actually added
 * their geometry before measuring. */
function FitCamera({ groupRef }: { groupRef: React.RefObject<Group | null> }) {
  const { camera, invalidate } = useThree();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const group = groupRef.current;
      if (!group) return;
      const box = new Box3().setFromObject(group);
      if (box.isEmpty()) return;
      const center = box.getCenter(new Vector3());
      const size = box.getSize(new Vector3());
      const radius = Math.max(size.x, size.y, size.z) / 2 || 0.02;
      // A ¾ product-shot angle, distance picked so the part's longest side fills most of frame
      // at this camera's fov (32°) — `1/tan(fov/2)` converts "half-size" to "fits-in-view" distance.
      const distance = radius / Math.tan((16 * Math.PI) / 180) + radius * 0.3;
      camera.position.set(center.x + distance * 0.35, center.y + distance * 0.45, center.z + distance * 0.9);
      camera.lookAt(center);
      camera.updateProjectionMatrix();
      invalidate();
    });
    return () => cancelAnimationFrame(id);
  }, [groupRef, camera, invalidate]);
  return null;
}

export default function PartRenderStage({ part }: { part: string }) {
  const node = PARTS[part as PartId];
  const groupRef = useRef<Group>(null);

  // theme.css sets a solid `--bg` on html/body — override it here so the page itself (not just
  // the WebGL canvas) is transparent, which Playwright's own `omitBackground` screenshot option
  // doesn't reach on its own since that's an explicit CSS background-color, not the browser's
  // default white canvas.
  useEffect(() => {
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    return () => {
      document.documentElement.style.background = '';
      document.body.style.background = '';
    };
  }, []);

  if (!node) return <div>unknown part: {part}</div>;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'transparent' }}>
      <Canvas
        frameloop="demand"
        gl={{ antialias: true, alpha: true, toneMapping: AgXToneMapping, toneMappingExposure: 1.6 }}
        camera={{ fov: 32, near: 0.01, far: 2 }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <ambientLight intensity={0.15} />
        <directionalLight position={[-0.3, 0.3, 0.3]} intensity={3} color="#fff1e0" />
        <directionalLight position={[0.3, 0.1, -0.2]} intensity={1.4} color="#dbe8ff" />
        <Suspense fallback={null}>
          <group ref={groupRef}>{node}</group>
          <FitCamera groupRef={groupRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}

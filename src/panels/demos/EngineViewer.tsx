import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import type { Group, Mesh, Material } from 'three';
import { theme } from '../../app/theme';
import ModelErrorBoundary from './ModelErrorBoundary';

const ENGINE_GLB = '/projects/bell-407-cad/engine.glb';

/**
 * `useGLTF`'s loader reports a 404 as a page-level error (it tries to parse the server's HTML
 * error page as JSON/binary glTF), not just the thrown value `ModelErrorBoundary` catches for
 * the UI swap — so even with that boundary in place, a missing file still logged a console
 * error. Checking first (a cheap HEAD request) means the loader is never pointed at a file that
 * doesn't exist, which is the only way to make a missing optional asset truly silent.
 *
 * `res.ok` alone isn't enough: both `vite preview` and this site's own `vercel.json` rewrite
 * (`/(.*) -> /index.html`, for client-side routing) fall back to serving `index.html` with a
 * genuine 200 for *any* unmatched path, missing assets included — verified directly (`curl -I`
 * on a nonexistent path returns `200 text/html` on both). A real glTF response never has an
 * HTML content-type, so that's the actual "does this file exist" signal here.
 */
function useFileExists(url: string): boolean {
  const [exists, setExists] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetch(url, { method: 'HEAD' })
      .then((res) => {
        const isHtmlFallback = (res.headers.get('content-type') ?? '').includes('html');
        if (!cancelled) setExists(res.ok && !isHtmlFallback);
      })
      .catch(() => {
        if (!cancelled) setExists(false);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);
  return exists;
}

/**
 * The actual `<Canvas>` + `three`/`@react-three/fiber`/`@react-three/drei` bits of `CoolerDemo`,
 * split into their own file and `React.lazy`-loaded from there. Those libraries are already a
 * large chunk (`Scene.tsx`'s own lazy import) — statically importing them here would otherwise
 * pull the whole 3D stack into the main bundle just for one micro-demo, which CLAUDE.md §10's
 * "initial JS < 350 KB gz excluding three chunk" budget explicitly rules out.
 */
export default function EngineViewer({ spin }: { spin: boolean }) {
  const engineExists = useFileExists(ENGINE_GLB);

  return (
    <Canvas camera={{ position: [0, 0.4, 1.1], fov: 40 }} dpr={[1, 1.5]} gl={{ alpha: true }}>
      <ambientLight intensity={1.2} />
      <directionalLight position={[2, 3, 2]} intensity={0.6} />
      <Suspense fallback={null}>
        {engineExists ? (
          <ModelErrorBoundary fallback={<PlaceholderTurbine spin={spin} />}>
            <EngineModel spin={spin} />
          </ModelErrorBoundary>
        ) : (
          <PlaceholderTurbine spin={spin} />
        )}
      </Suspense>
    </Canvas>
  );
}

function EngineModel({ spin }: { spin: boolean }) {
  const { scene } = useGLTF(ENGINE_GLB);
  const groupRef = useRef<Group>(null);

  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((mat: Material & { wireframe?: boolean }) => {
        mat.wireframe = true;
      });
    });
  }, [scene]);

  useFrame((_, delta) => {
    if (spin && groupRef.current) groupRef.current.rotation.y += delta * 0.6;
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={0.6} />
    </group>
  );
}

/** Stand-in turbine (concentric rotor discs + radial blades) used until a real `engine.glb` is
 * dropped in — kept in the same wireframe/phosphor style as the rest of the panel. */
function PlaceholderTurbine({ spin }: { spin: boolean }) {
  const groupRef = useRef<Group>(null);
  useFrame((_, delta) => {
    if (spin && groupRef.current) groupRef.current.rotation.y += delta * 0.6;
  });

  const bladeCount = 10;
  const blades = Array.from({ length: bladeCount }, (_, i) => (i / bladeCount) * Math.PI * 2);

  return (
    <group ref={groupRef}>
      {[0.3, 0.1, -0.1, -0.3].map((z, i) => (
        <mesh key={i} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.35 - i * 0.02, 0.35 - i * 0.02, 0.04, 24]} />
          <meshBasicMaterial color={theme.accent} wireframe />
        </mesh>
      ))}
      {blades.map((angle, i) => (
        <mesh
          key={i}
          position={[Math.cos(angle) * 0.2, Math.sin(angle) * 0.2, 0]}
          rotation={[0, 0, angle]}
        >
          <boxGeometry args={[0.3, 0.03, 0.5]} />
          <meshBasicMaterial color={theme.muted} wireframe />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.9, 12]} />
        <meshBasicMaterial color={theme.headline} wireframe />
      </mesh>
    </group>
  );
}

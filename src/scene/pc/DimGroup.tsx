import { useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Material, Mesh } from 'three';

/**
 * Wraps an exploded part and drives its materials' opacity imperatively —
 * CLAUDE.md §3 "Open it up path": "every other part dims to ~40%" while one
 * is hovered. Applied via `group.traverse()` rather than editing every
 * small part component (parts/*.tsx) to thread an `opacity` prop through
 * each of their own materials individually.
 */
export default function DimGroup({ opacity, children }: { opacity: number; children: ReactNode }) {
  const groupRef = useRef<Group>(null);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    group.traverse((obj) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((mat: Material & { opacity?: number; transparent?: boolean }) => {
        mat.transparent = true;
        mat.opacity = opacity;
      });
    });
  });

  return <group ref={groupRef}>{children}</group>;
}

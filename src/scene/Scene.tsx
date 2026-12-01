import { Canvas } from '@react-three/fiber';
import { theme } from '../app/theme';
import CameraRig from './CameraRig';
import { CAMERA_BASE_POSITION } from './sceneConstants';
import Lighting from './Lighting';
import Desk from './Desk';
import DeskLamp from './DeskLamp';
import Backdrop from './Backdrop';
import Laptop from './laptop/Laptop';
import BiosOverlay from './BiosOverlay';

/**
 * The 3D workbench scene — lazy-loaded from Landing via React.lazy so
 * three/@react-three/fiber/drei stay out of the main bundle. Closed-laptop
 * only for phase 2; no GSAP timelines yet.
 */
export default function Scene() {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        shadows="variance"
        dpr={[1, 1.75]}
        camera={{ position: CAMERA_BASE_POSITION, fov: 38, near: 0.1, far: 50 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={[theme.bg]} />
        {/* Starts past the laptop/props (~9 units from the hero camera) so only the
            back wall and desk edges fade — CLAUDE.md §3 revision. */}
        <fog attach="fog" args={[theme.bg, 10, 16]} />
        <CameraRig />
        <Lighting />
        <Desk />
        <DeskLamp />
        <Backdrop />
        <Laptop />
      </Canvas>
      <BiosOverlay />
    </div>
  );
}

import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { CAMERA_BASE_POSITION } from './sceneConstants';

const LOOK_TARGET = new Vector3(0, 0.55, -0.1);
const PARALLAX_X = 0.22;
const PARALLAX_Y = 0.12;
const EASE = 0.06;

/** Fixed cinematic rig with gentle mouse parallax — CLAUDE.md §3. No OrbitControls yet. */
export default function CameraRig() {
  const { camera, pointer } = useThree();

  useFrame(() => {
    const targetX = CAMERA_BASE_POSITION[0] + pointer.x * PARALLAX_X;
    const targetY = CAMERA_BASE_POSITION[1] + pointer.y * PARALLAX_Y;
    camera.position.x += (targetX - camera.position.x) * EASE;
    camera.position.y += (targetY - camera.position.y) * EASE;
    camera.position.z = CAMERA_BASE_POSITION[2];
    camera.lookAt(LOOK_TARGET);
  });

  return null;
}

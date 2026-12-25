import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useAppStore } from '../../state/store';
import { prefersReducedMotion } from '../reducedMotion';
import { FACING_DURATION, POWER_DURATION, CASE_OPEN_DURATION, FOCUS_DURATION } from '../sceneConstants';

/**
 * Tweens a single 0..1 (or arbitrary numeric) value toward `target` whenever
 * `target` changes, using a ref (not the React value) as the tween's start
 * point so re-renders in between don't restart it. `onReachTarget` fires
 * once the tween finishes, in *either* direction — the mode-advance actions
 * it calls are self-guarding (CLAUDE.md §4: "called by the driving hook
 * only"), so firing on both forward and reverse completion is safe and is
 * what lets one tween double as both a transition and its own reverse.
 */
function useTweenedValue(target: number, duration: number, onReachTarget?: () => void): number {
  const [value, setValue] = useState(target);
  const valueRef = useRef(target);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const reduced = prefersReducedMotion();

  // Reduced motion: snap synchronously during render (the React-sanctioned "adjust state
  // when a prop changes" pattern) rather than from inside the effect below, since that
  // effect's job is specifically to run (or skip) the GSAP tween — react-hooks/set-state-in-effect.
  if (reduced && value !== target) {
    setValue(target);
  }

  useEffect(() => {
    tweenRef.current?.kill();

    if (reduced) {
      valueRef.current = target;
      onReachTarget?.();
      return;
    }

    const state = { v: valueRef.current };
    tweenRef.current = gsap.to(state, {
      v: target,
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        valueRef.current = state.v;
        setValue(state.v);
      },
      onComplete: () => onReachTarget?.(),
    });

    return () => {
      tweenRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally keyed on target only; see comment above
  }, [target]);

  return value;
}

export interface ModeTransforms {
  /** 0 = PC at its ¾ idle yaw, 1 = facing the camera head-on. */
  facing: number;
  /** 0 = CRT dark/idle, 1 = powered on, camera dollied fully into the screen. */
  power: number;
  /** 0 = case closed, 1 = side panel fully open and camera pushed into the interior. */
  caseOpen: number;
  /** 0 = interior overview, 1 = camera eased in on the focused part. */
  focusT: number;
}

/**
 * Owns the four driving scalars for every post-idle transition — CLAUDE.md
 * §3/§4: facing, power-on, case-open, and per-part focus. Each is just "what
 * value does the *current* mode want", tweened whenever that target
 * changes; because the target for `facing`/`power`/`caseOpen` is already 0
 * once `mode` is back to `'idle'`, playing a mode's entry and exit is the
 * same tween running in opposite directions — there's no separate "reverse"
 * timeline to maintain.
 */
export function useModeTransforms(): ModeTransforms {
  const mode = useAppStore((s) => s.mode);
  const advanceAfterFacing = useAppStore((s) => s._advanceAfterFacing);
  const advanceAfterPoweringOn = useAppStore((s) => s._advanceAfterPoweringOn);
  const advanceAfterOpening = useAppStore((s) => s._advanceAfterOpening);

  const facingTarget = mode === 'idle' ? 0 : 1;
  // 'desktop' (CLAUDE.md §5 Phase 4 — `startx`) is a full DOM overlay on top of the CRT view,
  // not a new 3D state: keep the PC's facing/power targets exactly as they are in 'terminal' so
  // nothing reverses (or keeps animating) invisibly behind the overlay while it's open.
  const powerTarget =
    mode === 'poweringOn' || mode === 'booting' || mode === 'terminal' || mode === 'desktop' ? 1 : 0;
  const caseOpenTarget = mode === 'opening' || mode === 'open' || mode === 'focus' ? 1 : 0;
  const focusTarget = mode === 'focus' ? 1 : 0;

  const facing = useTweenedValue(facingTarget, FACING_DURATION, advanceAfterFacing);
  const power = useTweenedValue(powerTarget, POWER_DURATION, advanceAfterPoweringOn);
  const caseOpen = useTweenedValue(caseOpenTarget, CASE_OPEN_DURATION, advanceAfterOpening);
  const focusT = useTweenedValue(focusTarget, FOCUS_DURATION);

  return { facing, power, caseOpen, focusT };
}

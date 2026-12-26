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
 *
 * `ease` defaults to a plain `power2.inOut` but each caller below picks its
 * own: four physically different actions (a body turning, a screen powering
 * up, a hinged door, a camera push-in) sharing one curve read as the same
 * generic motion applied four times rather than four distinct mechanisms.
 */
function useTweenedValue(
  target: number,
  duration: number,
  onReachTarget?: () => void,
  ease: string = 'power2.inOut',
): number {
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
      ease,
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

  // facing: a body turning in place — the one case where a plain smooth inOut already fits.
  const facing = useTweenedValue(facingTarget, FACING_DURATION, advanceAfterFacing);
  // power: the CRT kicking on and the camera dollying in behind it — a harder initial push
  // (power3 ramps up steeper than power2) reads more like a switch being thrown than a glide.
  const power = useTweenedValue(powerTarget, POWER_DURATION, advanceAfterPoweringOn, 'power3.inOut');
  // caseOpen: a real hinged door — a touch of overshoot-and-settle instead of a clean ease,
  // like the panel has a little give when it reaches the end of its swing.
  const caseOpen = useTweenedValue(caseOpenTarget, CASE_OPEN_DURATION, advanceAfterOpening, 'back.out(1.4)');
  // focusT: the camera already has momentum from the click that triggered it, decelerating
  // into the new framing rather than easing both in and out of rest.
  const focusT = useTweenedValue(focusTarget, FOCUS_DURATION, undefined, 'power2.out');

  return { facing, power, caseOpen, focusT };
}

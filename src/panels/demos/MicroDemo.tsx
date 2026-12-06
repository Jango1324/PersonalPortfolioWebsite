import type { PartId } from '../../data/types';
import { useAppStore } from '../../state/store';
import { usePageVisible } from './useDemoActive';
import SoundDemo from './SoundDemo';
import GraphicsDemo from './GraphicsDemo';
import CoolerDemo from './CoolerDemo';
import MotherboardDemo from './MotherboardDemo';
import PsuDemo from './PsuDemo';
import RamDemo from './RamDemo';

/**
 * Dispatches to the right part's micro-demo — Phase 6b brief: "micro-demos when a part is
 * focused ... all respect Sound and reduced motion; stop on blur". `active` gates every demo's
 * intervals/audio: true only while this exact part is focused AND the tab is visible, so leaving
 * `focus` mode or switching tabs stops everything immediately rather than animating/playing
 * sound unseen.
 */
export default function MicroDemo({ partId }: { partId: PartId }) {
  const mode = useAppStore((s) => s.mode);
  const focusedPart = useAppStore((s) => s.focusedPart);
  const pageVisible = usePageVisible();
  const active = mode === 'focus' && focusedPart === partId && pageVisible;

  switch (partId) {
    case 'soundCard':
      return <SoundDemo active={active} />;
    case 'gpu':
      return <GraphicsDemo active={active} />;
    case 'heatsinkFan':
      return <CoolerDemo active={active} />;
    case 'motherboard':
      return <MotherboardDemo active={active} />;
    case 'psu':
      return <PsuDemo active={active} />;
    case 'ram':
      return <RamDemo active={active} />;
    default:
      return null;
  }
}

import Base from './Base';
import Keyboard from './Keyboard';
import Lid from './Lid';
import Screws from './Screws';
import BottomPanel from './BottomPanel';
import Stickers from './Stickers';

/** The whole laptop, closed and resting on the desk — CLAUDE.md §3/§9. */
export default function Laptop() {
  return (
    <group name="laptop">
      <Base />
      <Keyboard />
      <Lid />
      <Stickers />
      <BottomPanel />
      <Screws />
    </group>
  );
}

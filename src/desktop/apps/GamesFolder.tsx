import { useDesktopStore } from '../desktopStore';
import DesktopIcon from '../DesktopIcon';
import { ChessIcon, MinesIcon, ChompIcon, RaidersIcon } from '../icons/Icons';
import ChessGame from '../games/chess/ChessGame';
import MinesGame from '../games/mines/MinesGame';
import ChompGame from '../games/chomp/ChompGame';
import SpaceRaidersGame from '../games/spaceRaiders/SpaceRaidersGame';
import styles from './GamesFolder.module.css';

const GAMES = [
  { id: 'game-chess', title: 'Chess', icon: <ChessIcon />, component: ChessGame, w: 340, h: 420 },
  { id: 'game-mines', title: 'Mines', icon: <MinesIcon />, component: MinesGame, w: 320, h: 340 },
  { id: 'game-chomp', title: 'Chomp', icon: <ChompIcon />, component: ChompGame, w: 400, h: 400 },
  { id: 'game-raiders', title: 'Space Raiders', icon: <RaidersIcon />, component: SpaceRaidersGame, w: 400, h: 540 },
];

/** The Games folder window — CLAUDE.md §5 Phase 4: 4 original mini-games, each opened in its own
 * window via the same `desktopStore` window manager as every other app. */
export default function GamesFolder() {
  const openWindow = useDesktopStore((s) => s.openWindow);

  return (
    <div className={styles.wrap}>
      {GAMES.map((game) => (
        <DesktopIcon
          key={game.id}
          label={game.title}
          icon={game.icon}
          light
          onOpen={() =>
            openWindow({
              id: game.id,
              title: game.title,
              icon: game.icon,
              component: game.component,
              w: game.w,
              h: game.h,
            })
          }
        />
      ))}
    </div>
  );
}

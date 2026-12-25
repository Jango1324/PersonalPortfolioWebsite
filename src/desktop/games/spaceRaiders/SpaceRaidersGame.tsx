import { useEffect, useRef, useState } from 'react';
import styles from './SpaceRaidersGame.module.css';

const WIDTH = 360;
const HEIGHT = 420;
const PLAYER_W = 28;
const PLAYER_SPEED = 220; // px/sec
const BULLET_SPEED = 320;
const ENEMY_ROWS = 4;
const ENEMY_COLS = 8;
const ENEMY_W = 24;
const ENEMY_GAP = 10;
const ENEMY_DROP = 18;

interface Bullet {
  x: number;
  y: number;
  friendly: boolean;
}
interface Enemy {
  x: number;
  y: number;
  alive: boolean;
}

function makeWave(wave: number): Enemy[] {
  const enemies: Enemy[] = [];
  const startX = (WIDTH - (ENEMY_COLS * (ENEMY_W + ENEMY_GAP) - ENEMY_GAP)) / 2;
  for (let r = 0; r < ENEMY_ROWS; r++) {
    for (let c = 0; c < ENEMY_COLS; c++) {
      enemies.push({ x: startX + c * (ENEMY_W + ENEMY_GAP), y: 30 + r * 30, alive: true });
    }
  }
  void wave;
  return enemies;
}

/** Space Raiders — an original fixed-shooter for the desktop Games folder (CLAUDE.md §5 Phase
 * 4): player ship at the bottom, descending rows of enemies, shoot to clear. Original name,
 * original canvas-drawn shapes — no borrowed sprites. */
export default function SpaceRaidersGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);

  const gameRef = useRef({
    playerX: WIDTH / 2 - PLAYER_W / 2,
    bullets: [] as Bullet[],
    enemies: makeWave(1),
    enemyDir: 1,
    enemySpeed: 24,
    lastFire: 0,
    keys: new Set<string>(),
  });

  useEffect(() => {
    const g = gameRef.current;
    const onDown = (e: KeyboardEvent) => {
      g.keys.add(e.key);
      if (e.key === ' ') e.preventDefault();
    };
    const onUp = (e: KeyboardEvent) => g.keys.delete(e.key);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const g = gameRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');

      if (!gameOver && !paused && ctx && canvas) {
        if (g.keys.has('ArrowLeft')) g.playerX = Math.max(0, g.playerX - PLAYER_SPEED * dt);
        if (g.keys.has('ArrowRight')) g.playerX = Math.min(WIDTH - PLAYER_W, g.playerX + PLAYER_SPEED * dt);
        if (g.keys.has(' ') && now - g.lastFire > 280) {
          g.lastFire = now;
          g.bullets.push({ x: g.playerX + PLAYER_W / 2, y: HEIGHT - 36, friendly: true });
        }

        g.bullets.forEach((b) => (b.y += (b.friendly ? -BULLET_SPEED : BULLET_SPEED) * dt));
        g.bullets = g.bullets.filter((b) => b.y > -10 && b.y < HEIGHT + 10);

        const aliveEnemies = g.enemies.filter((e) => e.alive);
        const minX = Math.min(...aliveEnemies.map((e) => e.x), WIDTH);
        const maxX = Math.max(...aliveEnemies.map((e) => e.x + ENEMY_W), 0);
        if (aliveEnemies.length > 0 && (maxX >= WIDTH - 4 || minX <= 4)) {
          g.enemyDir *= -1;
          g.enemies.forEach((e) => (e.y += ENEMY_DROP));
        }
        g.enemies.forEach((e) => {
          if (e.alive) e.x += g.enemyDir * g.enemySpeed * dt;
        });

        for (const bullet of g.bullets) {
          if (!bullet.friendly) continue;
          for (const enemy of g.enemies) {
            if (!enemy.alive) continue;
            if (
              bullet.x > enemy.x &&
              bullet.x < enemy.x + ENEMY_W &&
              bullet.y > enemy.y &&
              bullet.y < enemy.y + 16
            ) {
              enemy.alive = false;
              bullet.y = -100;
              setScore((s) => s + 10);
            }
          }
        }

        if (g.enemies.some((e) => e.alive && e.y + 20 >= HEIGHT - 40)) {
          setGameOver(true);
        }
        if (g.enemies.every((e) => !e.alive)) {
          setWave((w) => {
            const next = w + 1;
            g.enemies = makeWave(next);
            g.enemySpeed += 6;
            return next;
          });
        }

        // render
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = '#39ff88';
        ctx.beginPath();
        ctx.moveTo(g.playerX + PLAYER_W / 2, HEIGHT - 40);
        ctx.lineTo(g.playerX, HEIGHT - 16);
        ctx.lineTo(g.playerX + PLAYER_W, HEIGHT - 16);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#5cc8ff';
        for (const e of g.enemies) {
          if (!e.alive) continue;
          ctx.fillRect(e.x, e.y, ENEMY_W, 16);
          ctx.fillRect(e.x + 4, e.y - 6, ENEMY_W - 8, 6);
        }

        ctx.fillStyle = '#ffd34d';
        for (const b of g.bullets) {
          ctx.fillRect(b.x - 1.5, b.y, 3, b.friendly ? 10 : -10);
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [gameOver, paused]);

  const reset = () => {
    gameRef.current = {
      playerX: WIDTH / 2 - PLAYER_W / 2,
      bullets: [],
      enemies: makeWave(1),
      enemyDir: 1,
      enemySpeed: 24,
      lastFire: 0,
      keys: new Set(),
    };
    setScore(0);
    setWave(1);
    setGameOver(false);
    setPaused(false);
  };

  return (
    <div className={styles.wrap} tabIndex={0} onClick={(e) => e.currentTarget.focus()}>
      <div className={styles.hud}>
        <span>score: {score}</span>
        <span>wave: {wave}</span>
        {gameOver && <span>game over</span>}
        <button type="button" onClick={reset}>
          {gameOver ? 'Retry' : 'Restart'}
        </button>
        <button type="button" onClick={() => setPaused((p) => !p)}>
          {paused ? 'Resume' : 'Pause'}
        </button>
      </div>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className={styles.canvas} />
      <div className={styles.hint}>← → to move, space to fire</div>
    </div>
  );
}

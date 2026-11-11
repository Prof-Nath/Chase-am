import { useCallback, useEffect, useRef, useState } from 'react';
import './index.css';

type GameStatus = 'ready' | 'playing' | 'won' | 'lost';
type Point = { x: number; y: number };
const W = 900;
const H = 560;
const PLAYER_START = { x: 125, y: 285 };
const CHASER_START = { x: 740, y: 280 };
const SAFE = { x: 820, y: 72, r: 34 };
const BLOCKS = [
  { x: 230, y: 65, w: 115, h: 76 },
  { x: 410, y: 65, w: 75, h: 125 },
  { x: 580, y: 70, w: 100, h: 70 },
  { x: 290, y: 235, w: 105, h: 82 },
  { x: 485, y: 235, w: 80, h: 120 },
  { x: 665, y: 365, w: 125, h: 75 },
  { x: 180, y: 405, w: 95, h: 75 },
  { x: 400, y: 430, w: 115, h: 65 },
];
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));
function hit(
  p: Point,
  b: { x: number; y: number; w: number; h: number },
  r = 12
) {
  const x = clamp(p.x, b.x, b.x + b.w);
  const y = clamp(p.y, b.y, b.y + b.h);
  return Math.hypot(p.x - x, p.y - y) < r;
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const game = useRef({
    player: { ...PLAYER_START },
    chaser: { ...CHASER_START },
    stamina: 100,
    time: 45,
    score: 0,
    status: 'ready' as GameStatus,
    last: 0,
    keys: new Set<string>(),
    touch: { x: 0, y: 0, sprint: false },
    direction: { x: 1, y: 0 },
    escaped: false,
  });
  const [status, setStatus] = useState<GameStatus>('ready');
  const [time, setTime] = useState(45);
  const [stamina, setStamina] = useState(100);
  const [score, setScore] = useState(0);
  const [muted, setMuted] = useState(true);

  const start = useCallback(() => {
    const g = game.current;
    g.player = { ...PLAYER_START };
    g.chaser = { ...CHASER_START };
    g.stamina = 100;
    g.time = 45;
    g.score = 0;
    g.status = 'playing';
    g.last = 0;
    g.escaped = false;
    g.direction = { x: 1, y: 0 };
    setStatus('playing');
    setTime(45);
    setStamina(100);
    setScore(0);
  }, []);

  useEffect(() => {
    const g = game.current;
    const down = (e: KeyboardEvent) => {
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)
      )
        e.preventDefault();
      g.keys.add(e.key.toLowerCase());
      if (e.key === ' ' && g.status !== 'playing') start();
    };
    const up = (e: KeyboardEvent) => g.keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [start]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    let raf = 0;
    const draw = (now: number) => {
      const g = game.current;
      const dt = Math.min((now - (g.last || now)) / 1000, 0.035);
      g.last = now;
      if (g.status === 'playing') {
        g.time = Math.max(0, g.time - dt);
        const keys = g.keys;
        let dx =
          (keys.has('d') || keys.has('arrowright') ? 1 : 0) -
          (keys.has('a') || keys.has('arrowleft') ? 1 : 0) +
          g.touch.x;
        let dy =
          (keys.has('s') || keys.has('arrowdown') ? 1 : 0) -
          (keys.has('w') || keys.has('arrowup') ? 1 : 0) +
          g.touch.y;
        const mag = Math.hypot(dx, dy);
        if (mag > 1) {
          dx /= mag;
          dy /= mag;
        }
        if (mag > 0.08) g.direction = { x: dx, y: dy };
        const sprint =
          (keys.has('shift') || g.touch.sprint) && g.stamina > 0 && mag > 0.08;
        const speed = sprint ? 235 : 150;
        if (sprint) g.stamina = Math.max(0, g.stamina - 30 * dt);
        else g.stamina = Math.min(100, g.stamina + 17 * dt);
        const next = {
          x: clamp(g.player.x + dx * speed * dt, 25, W - 25),
          y: clamp(g.player.y + dy * speed * dt, 25, H - 25),
        };
        if (!BLOCKS.some(b => hit(next, b))) g.player = next;
        const ax = g.player.x - g.chaser.x,
          ay = g.player.y - g.chaser.y;
        const dist = Math.hypot(ax, ay) || 1;
        const chaseSpeed = dist < 175 ? 116 : 98;
        const enemyNext = {
          x: clamp(g.chaser.x + (ax / dist) * chaseSpeed * dt, 25, W - 25),
          y: clamp(g.chaser.y + (ay / dist) * chaseSpeed * dt, 25, H - 25),
        };
        if (!BLOCKS.some(b => hit(enemyNext, b, 13))) g.chaser = enemyNext;
        else {
          const sideStep = {
            x: g.chaser.x + (ay / dist) * chaseSpeed * dt,
            y: g.chaser.y - (ax / dist) * chaseSpeed * dt,
          };
          if (!BLOCKS.some(b => hit(sideStep, b, 13))) g.chaser = sideStep;
        }
        if (dist < 27) {
          g.status = 'lost';
          setStatus('lost');
        }
        if (
          Math.hypot(g.player.x - SAFE.x, g.player.y - SAFE.y) <
          SAFE.r + 10
        ) {
          g.status = 'won';
          g.escaped = true;
          g.score += Math.ceil(g.time * 10 + g.stamina * 2);
          setStatus('won');
          setScore(g.score);
        } else if (g.time <= 0) {
          g.status = 'won';
          g.score += 450 + Math.ceil(g.stamina * 2);
          setStatus('won');
          setScore(g.score);
        }
        if (Math.floor(g.time) !== Math.floor(g.time + dt))
          setTime(Math.ceil(g.time));
        if (Math.floor(g.stamina / 5) !== Math.floor((g.stamina + 30 * dt) / 5))
          setStamina(Math.round(g.stamina));
        if (frame % 8 === 0) {
          setTime(Math.ceil(g.time));
          setStamina(Math.round(g.stamina));
        }
      }

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#b8b58c';
      ctx.fillRect(0, 0, W, H);
      // dusty street and lane markings
      ctx.fillStyle = '#77796e';
      ctx.fillRect(0, 195, W, 190);
      ctx.fillStyle = '#d9c77d';
      ctx.fillRect(0, 198, W, 4);
      ctx.fillRect(0, 378, W, 4);
      ctx.setLineDash([22, 18]);
      ctx.strokeStyle = '#d6d1aa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 290);
      ctx.lineTo(W, 290);
      ctx.stroke();
      ctx.setLineDash([]);
      // compound walls and kiosks
      BLOCKS.forEach((b, i) => {
        ctx.fillStyle = 'rgba(35,40,31,.18)';
        ctx.fillRect(b.x + 5, b.y + 7, b.w, b.h);
        ctx.fillStyle = ['#c97843', '#d8c6a2', '#77917a', '#e0b957'][i % 4];
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#655849';
        ctx.lineWidth = 3;
        ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = '#514c40';
        ctx.fillRect(b.x + 8, b.y + b.h - 24, 20, 24);
        ctx.fillStyle = 'rgba(255,246,215,.5)';
        ctx.fillRect(b.x + 10, b.y + 9, b.w - 20, 5);
      });
      // tiny market stall
      ctx.fillStyle = '#b74e3c';
      ctx.fillRect(45, 76, 92, 22);
      ctx.fillStyle = '#f0d99c';
      ctx.fillRect(45, 98, 92, 38);
      ctx.fillStyle = '#5d4934';
      ctx.fillRect(55, 110, 72, 26);
      ctx.fillStyle = '#e6c05b';
      ctx.fillRect(52, 70, 16, 12);
      ctx.fillRect(75, 70, 16, 12);
      ctx.fillRect(98, 70, 16, 12);
      ctx.fillStyle = '#3d4b38';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('MAMA TITI', 53, 124);
      // safe zone
      ctx.beginPath();
      ctx.arc(SAFE.x, SAFE.y, SAFE.r + 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(61,191,126,.15)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(SAFE.x, SAFE.y, SAFE.r, 0, Math.PI * 2);
      ctx.strokeStyle = '#38b879';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#176c4a';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SAFE ZONE', SAFE.x, SAFE.y - 46);
      ctx.textAlign = 'left';
      // players with shadows
      const actor = (
        p: Point,
        color: string,
        shirt: string,
        label: string,
        facing: Point
      ) => {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 12, 15, 7, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(20,24,20,.3)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y - 8, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#8f5c3d';
        ctx.fill();
        ctx.fillStyle = shirt;
        ctx.fillRect(p.x - 10, p.y - 1, 20, 21);
        ctx.fillStyle = color;
        ctx.fillRect(p.x - 11, p.y + 17, 8, 9);
        ctx.fillRect(p.x + 3, p.y + 17, 8, 9);
        ctx.fillStyle = '#202820';
        ctx.fillRect(p.x - 12, p.y + 24, 10, 4);
        ctx.fillRect(p.x + 2, p.y + 24, 10, 4);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + 3);
        ctx.lineTo(p.x + facing.x * 16, p.y + facing.y * 16 + 3);
        ctx.stroke();
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = 'rgba(0,0,0,.6)';
        ctx.lineWidth = 3;
        ctx.strokeText(label, p.x, p.y - 24);
        ctx.fillText(label, p.x, p.y - 24);
        ctx.textAlign = 'left';
      };
      actor(g.chaser, '#ef5350', '#cf3f3f', 'CHASER', {
        x: g.player.x - g.chaser.x,
        y: g.player.y - g.chaser.y,
      });
      actor(g.player, '#56a9ff', '#2878d3', 'YOU', g.direction);
      // little keke parked roadside
      ctx.fillStyle = '#e8b82f';
      ctx.fillRect(690, 475, 62, 31);
      ctx.fillStyle = '#283c34';
      ctx.fillRect(700, 480, 19, 12);
      ctx.fillRect(725, 480, 18, 12);
      ctx.fillStyle = '#222';
      [700, 742].forEach(x => {
        ctx.beginPath();
        ctx.arc(x, 507, 6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('KEKE', 708, 499);
      frame++;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const touchStart = (x: number, y: number) => {
    game.current.touch = { x, y, sprint: game.current.touch.sprint };
  };
  const stopTouch = () => {
    game.current.touch.x = 0;
    game.current.touch.y = 0;
  };
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            CA<span>!</span>
          </div>
          <div>
            <strong>CHASE AM!</strong>
            <small>NEIGHBOURHOOD RUN</small>
          </div>
        </div>
        <div className="top-actions">
          <span className="live-dot"></span>
          <span>SOLO MODE</span>
          <button
            className="sound"
            onClick={() => setMuted(!muted)}
            aria-label="Toggle sound"
          >
            {muted ? '♪̸' : '♪'}
          </button>
        </div>
      </header>
      <section className="hero">
        <div>
          <div className="eyebrow">LAGOS DISTRICT · PROTOTYPE 0.1</div>
          <h1>
            RUN YOUR <em>STREET.</em>
          </h1>
          <p>One street. One chaser. Find your way out.</p>
        </div>
        <div className="round-tag">
          <span>45</span>
          <small>
            SECONDS
            <br />
            TO ESCAPE
          </small>
        </div>
      </section>
      <section className="stats">
        <div className="stat">
          <span className="stat-label">TIME LEFT</span>
          <strong>
            {String(Math.floor(time)).padStart(2, '0')}
            <small>s</small>
          </strong>
        </div>
        <div className="stat">
          <span className="stat-label">STAMINA</span>
          <div className="meter">
            <div style={{ width: stamina + '%' }} />
          </div>
          <span className="meter-caption">
            {stamina > 65
              ? 'FRESH LEGS'
              : stamina > 25
                ? 'GETTING TIRED'
                : 'LOW ENERGY'}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">ESCAPE SCORE</span>
          <strong>{score.toLocaleString()}</strong>
        </div>
      </section>
      <section className="game-wrap">
        <div className="game-heading">
          <span>
            <i className="blue-dot"></i> DISTRICT 01 <b> / MARKET ROAD</b>
          </span>
          <span className="keyboard-hint">WASD / ARROWS TO MOVE</span>
        </div>
        <div className="canvas-holder">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            aria-label="Playable top-down Nigerian neighborhood chase game"
          />
          {status !== 'playing' && (
            <div className="overlay">
              <div className="overlay-card">
                <div className="overlay-kicker">
                  {status === 'ready'
                    ? 'YOUR NEIGHBOURHOOD AWAITS'
                    : status === 'won'
                      ? 'DISTRICT CLEARED'
                      : 'CAUGHT IN THE STREETS'}
                </div>
                <h2>
                  {status === 'ready' ? (
                    <>
                      READY?
                      <br />
                      <em>RUN!</em>
                    </>
                  ) : status === 'won' ? (
                    <>
                      YOU <em>ESCAPED!</em>
                    </>
                  ) : (
                    <>
                      AH! <em>CAUGHT.</em>
                    </>
                  )}
                </h2>
                <p>
                  {status === 'ready'
                    ? 'Dodge the blocks. Outrun the chaser. Reach the green safe zone or survive the timer.'
                    : status === 'won'
                      ? 'Sharp moves! The street is yours. Run it back?'
                      : 'The chaser got you this time. Use corners and save your sprint for the final stretch.'}
                </p>
                <button className="play-btn" onClick={start}>
                  {status === 'ready' ? 'START CHASE' : 'PLAY AGAIN'}{' '}
                  <span>↗</span>
                </button>
                <small>TIP: HOLD SHIFT OR SPRINT TO MOVE FASTER</small>
              </div>
            </div>
          )}
          <div className="canvas-badge">
            <span className="pulse"></span>
            {status === 'playing' ? 'CHASE IN PROGRESS' : 'GAME READY'}
          </div>
        </div>
        <div className="controls">
          <div className="control-info">
            <span className="control-icon">⌨</span>
            <div>
              <strong>MOVE</strong>
              <small>WASD or arrow keys</small>
            </div>
          </div>
          <div className="control-info">
            <span className="control-icon sprint-icon">»</span>
            <div>
              <strong>SPRINT</strong>
              <small>Hold Shift / button</small>
            </div>
          </div>
          <div className="touch-pad" aria-label="Touch movement controls">
            <button
              onTouchStart={() => touchStart(0, -1)}
              onTouchEnd={stopTouch}
              onContextMenu={e => e.preventDefault()}
            >
              ↑
            </button>
            <div>
              <button
                onTouchStart={() => touchStart(-1, 0)}
                onTouchEnd={stopTouch}
              >
                ←
              </button>
              <button
                onTouchStart={() => touchStart(0, 1)}
                onTouchEnd={stopTouch}
              >
                ↓
              </button>
              <button
                onTouchStart={() => touchStart(1, 0)}
                onTouchEnd={stopTouch}
              >
                →
              </button>
            </div>
          </div>
          <button
            className="sprint-button"
            onTouchStart={() => {
              game.current.touch.sprint = true;
            }}
            onTouchEnd={() => {
              game.current.touch.sprint = false;
            }}
            onMouseDown={() => {
              game.current.touch.sprint = true;
            }}
            onMouseUp={() => {
              game.current.touch.sprint = false;
            }}
            onMouseLeave={() => {
              game.current.touch.sprint = false;
            }}
          >
            SPRINT <span>»</span>
          </button>
        </div>
      </section>
      <footer>
        <span>
          CHASE AM! <b>·</b> A THE BLUES GAME CONCEPT
        </span>
        <span>
          BUILT FOR THE STREETS <b>✳</b>
        </span>
      </footer>
    </main>
  );
}
export default App;

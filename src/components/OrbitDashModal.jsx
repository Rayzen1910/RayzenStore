import React, { useEffect, useRef, useState } from 'react';
import { X, RotateCcw } from 'lucide-react';
import { DEFAULT_ICON } from '../data/defaultApp';

const HIGH_SCORE_KEY = 'orbit_dash_highscore';

export default function OrbitDashModal({ app, onClose }) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem(HIGH_SCORE_KEY) || 0));
  const stateRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const CX = 180;
    const CY = 180;
    const OUTER_R = 122;
    const INNER_R = 74;

    const normAngle = (a) => {
      let x = a % (Math.PI * 2);
      if (x < 0) x += Math.PI * 2;
      return x;
    };

    const angleDiff = (a, b) => {
      const d = Math.abs(normAngle(a) - normAngle(b));
      return d > Math.PI ? Math.PI * 2 - d : d;
    };

    const spawnEntities = () => [
      { angle: Math.PI * 0.35, lane: 1, type: 'orb' },
      { angle: Math.PI * 0.95, lane: 0, type: 'orb' },
      { angle: Math.PI * 1.45, lane: 1, type: 'hazard' },
      { angle: Math.PI * 1.85, lane: 0, type: 'hazard' },
    ];

    stateRef.current = {
      angle: -Math.PI / 2,
      lane: 1,
      speed: 0.036,
      score: 0,
      gameOver: false,
      entities: spawnEntities(),
      reset() {
        this.angle = -Math.PI / 2;
        this.lane = 1;
        this.speed = 0.036;
        this.score = 0;
        this.gameOver = false;
        this.entities = spawnEntities();
        setScore(0);
      },
      flip() {
        if (this.gameOver) {
          this.reset();
        } else {
          this.lane = this.lane === 1 ? 0 : 1;
        }
      },
    };

    const onKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        stateRef.current?.flip();
      } else if (e.code === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    const tick = () => {
      const st = stateRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#2E3035';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(CX, CY, OUTER_R, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#263142';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(CX, CY, INNER_R, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#0A315B';
      ctx.beginPath();
      ctx.arc(CX, CY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#A8C7FA';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!st.gameOver) {
        st.angle += st.speed;
        const playerR = st.lane === 1 ? OUTER_R : INNER_R;

        for (const ent of st.entities) {
          if (ent.lane === st.lane && angleDiff(st.angle, ent.angle) < 0.16) {
            if (ent.type === 'orb') {
              st.score += 10;
              setScore(st.score);
              setBest((prev) => {
                const next = Math.max(prev, st.score);
                localStorage.setItem(HIGH_SCORE_KEY, String(next));
                return next;
              });
              st.speed = Math.min(0.075, st.speed + 0.0012);
              ent.angle = normAngle(st.angle + Math.PI * (0.7 + Math.random() * 0.9));
              ent.lane = Math.random() > 0.5 ? 1 : 0;
            } else {
              st.gameOver = true;
            }
          }
        }

        for (const ent of st.entities) {
          const r = ent.lane === 1 ? OUTER_R : INNER_R;
          const ex = CX + Math.cos(ent.angle) * r;
          const ey = CY + Math.sin(ent.angle) * r;
          ctx.fillStyle = ent.type === 'orb' ? '#81C995' : '#FFB4AB';
          ctx.beginPath();
          ctx.arc(ex, ey, ent.type === 'orb' ? 8 : 10, 0, Math.PI * 2);
          ctx.fill();
        }

        const px = CX + Math.cos(st.angle) * playerR;
        const py = CY + Math.sin(st.angle) * playerR;
        ctx.fillStyle = '#A8C7FA';
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(19, 19, 20, 0.78)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#FFB4AB';
        ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Collision!', CX, CY - 12);
        ctx.fillStyle = '#E5E2E3';
        ctx.font = '500 14px Inter, sans-serif';
        ctx.fillText(`Score: ${st.score} — Tap or Space to retry`, CX, CY + 18);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-surface/90 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-lg rounded-xl bg-surface-container border border-outline-variant overflow-hidden shadow-2xl flex flex-col">
        <header className="flex items-center justify-between px-6 py-4 border-b border-outline-variant bg-surface-container-high">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={app?.iconUrl || DEFAULT_ICON}
              alt={app?.name || 'Orbit Dash'}
              className="w-9 h-9 rounded-sm object-cover border border-outline-variant"
            />
            <div className="min-w-0">
              <div className="font-headline text-[16px] font-semibold text-on-surface truncate">
                {app?.name || 'Orbit Dash'}
              </div>
              <div className="font-label text-[12px] text-on-surface-variant">
                v{app?.version || '1.4.0'} • Interactive Web Preview
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="p-6 flex flex-col items-center gap-4 bg-surface">
          <div className="w-full flex items-center justify-between text-[13px] font-medium">
            <span className="text-on-surface">
              Score: <strong className="text-primary tabular-nums">{score}</strong>
            </span>
            <span className="text-on-surface-variant">
              Best: <strong className="text-success tabular-nums">{best}</strong>
            </span>
          </div>

          <canvas
            ref={canvasRef}
            width={360}
            height={360}
            onPointerDown={(e) => {
              e.preventDefault();
              stateRef.current?.flip();
            }}
            className="rounded-lg bg-surface-container border border-outline-variant cursor-pointer touch-manipulation max-w-full"
          />

          <div className="w-full flex items-center justify-between gap-2">
            <p className="text-[13px] text-on-surface-variant">
              Tap, click, or press{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-surface-container-high border border-outline-variant text-on-surface text-[11px]">
                Space
              </kbd>{' '}
              to flip orbital lane.
            </p>
            <button
              type="button"
              onClick={() => stateRef.current?.reset()}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-[13px] font-semibold hover:opacity-90 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

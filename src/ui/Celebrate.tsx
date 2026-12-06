// Celebration pieces: a confetti burst on a canvas, numbers that count up, and the record seal.
// All of it switches off with "reducir movimiento" (Ajustes → Pantalla).
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { alphaOf, burst, countAt, countMs, step, type Particle } from '../game/celebrate';
import { useMotionPrefs } from './prefs';
import { nfmt } from '../game/context';
import { ES } from '../i18n/es';

const fired = new Set<string>();

/**
 * One confetti burst per `fireKey` (revisiting the page does not fire it again). The canvas sits
 * over the page without catching clicks and is removed as soon as the last particle is gone.
 */
export function Confetti({ fireKey, colours, count = 70, from = 'top' }: { fireKey: string; colours: string[]; count?: number; from?: 'top' | 'centre' }) {
  const [motion] = useMotionPrefs();
  const [live, setLive] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const palette = colours.join(',');

  useEffect(() => {
    if (motion.reduceMotion || fired.has(fireKey)) return;
    fired.add(fireKey);
    setLive(true);
  }, [fireKey, motion.reduceMotion]);

  useEffect(() => {
    if (!live) return;
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) { setLive(false); return; }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.scale(dpr, dpr);
    const cols = palette.split(',');
    const y0 = from === 'top' ? H * 0.28 : H * 0.5;
    let ps: Particle[] = [...burst(W * 0.3, y0, cols, count / 2), ...burst(W * 0.7, y0, cols, count / 2)];
    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ps = step(ps, dt, H);
      ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        ctx.save();
        ctx.globalAlpha = alphaOf(p);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.colour;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (ps.length) raf = requestAnimationFrame(frame);
      else setLive(false);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [live, palette, count, from]);

  if (!live) return null;
  return createPortal(<canvas ref={canvas} className="confetti" aria-hidden="true" />, document.body);
}

/** A number that counts up from zero with an ease-out, then stays put. Shows the final value at once with reduced motion. */
export function CountUp({ value, format = nfmt }: { value: number; format?: (n: number) => string }) {
  const [motion] = useMotionPrefs();
  const [shown, setShown] = useState(motion.reduceMotion ? value : 0);
  useEffect(() => {
    if (motion.reduceMotion || value === 0) { setShown(value); return; }
    const ms = countMs(value);
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const v = countAt(value, now - t0, ms);
      setShown(v);
      if (v !== value) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, motion.reduceMotion]);
  return <span className="count-up" data-final={value}>{format(shown)}</span>;
}

/** Renders a line of text with every number in it counting up. */
export function CountingText({ text }: { text: string }) {
  const parts = text.split(/(\d[\d.]*)/);
  return <>{parts.map((s, i) => (i % 2 === 1 ? <CountUp key={i} value={Number(s.replace(/\./g, ''))} /> : s))}</>;
}

/** The red stamp on a broken record. */
export function RecordSeal() {
  return <span className="record-seal" role="img" aria-label={ES.celebrate.recordSeal}>{ES.celebrate.recordSeal}</span>;
}

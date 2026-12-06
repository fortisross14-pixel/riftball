// Celebrations as data: the count-up curve and a tiny confetti system. Pure functions, so the
// fast tests can check that numbers land exactly and that every particle is gone at the end.
// Presentation only: it may use Math.random (passed in), it never touches the world.

/** Ease-out cubic: fast at first, settling gently on the target. */
export const easeOut = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

/** The number shown `elapsed` ms into a count-up to `target` lasting `ms`. Always lands exactly on the target. */
export function countAt(target: number, elapsed: number, ms: number): number {
  if (ms <= 0 || elapsed >= ms) return target;
  return Math.round(target * easeOut(elapsed / ms));
}

/** How long a count-up takes: short for small numbers, never more than 1.2 s. */
export const countMs = (target: number) => Math.min(1200, 450 + Math.abs(target) * 12);

export type Particle = { x: number; y: number; vx: number; vy: number; rot: number; spin: number; w: number; h: number; colour: string; life: number; age: number };

/** Few particles on purpose: a burst, not a blizzard. */
export const MAX_PARTICLES = 90;
const GRAVITY = 900; // px/s²
const DRAG = 0.6; // fraction of horizontal speed lost per second

/** A burst of confetti from (x, y), in the given colours. `rand` returns [0, 1). */
export function burst(x: number, y: number, colours: string[], count: number, rand: () => number = Math.random): Particle[] {
  const n = Math.max(0, Math.min(MAX_PARTICLES, Math.round(count)));
  const palette = colours.length ? colours : ['#e2b33c'];
  return Array.from({ length: n }, (_, i) => {
    const angle = -Math.PI / 2 + (rand() - 0.5) * Math.PI * 0.95;
    const speed = 380 + rand() * 520;
    return {
      x, y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      rot: rand() * Math.PI * 2, spin: (rand() - 0.5) * 14,
      w: 6 + rand() * 6, h: 3 + rand() * 4,
      colour: palette[i % palette.length],
      life: 1.6 + rand() * 1.0, age: 0,
    };
  });
}

/** Advances the particles by `dt` seconds and drops the ones that are spent or off screen. */
export function step(ps: Particle[], dt: number, floor: number): Particle[] {
  const out: Particle[] = [];
  for (const p of ps) {
    const age = p.age + dt;
    if (age >= p.life) continue;
    const vy = p.vy + GRAVITY * dt;
    const vx = p.vx * Math.max(0, 1 - DRAG * dt);
    const y = p.y + vy * dt;
    if (y > floor + 40) continue;
    out.push({ ...p, age, vx, vy, x: p.x + vx * dt, y, rot: p.rot + p.spin * dt });
  }
  return out;
}

/** Fade-out for the last third of a particle's life. */
export const alphaOf = (p: Particle) => Math.min(1, ((p.life - p.age) / p.life) * 3);

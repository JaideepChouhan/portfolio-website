import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildPixelParticlesFromRGBA,
  createSeededRandom,
  evaluateParticleState,
  type RectBox,
} from './portraitDiffusion';

describe('portraitDiffusion pure helpers', () => {
  it('generates deterministic sequences for the same seed', () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    assert.equal(a(), b());
    assert.equal(a(), b());
    assert.equal(a(), b());
  });

  it('samples only opaque pixels and preserves real RGB colors', () => {
    // 2x2 RGBA buffer: TL transparent, TR carbon, BL skin-tone, BR blazer-grey
    const rgba = new Uint8ClampedArray([
      0, 0, 0, 0,
      15, 23, 42, 255,
      198, 146, 122, 240,
      210, 214, 220, 255,
    ]);
    const res = buildPixelParticlesFromRGBA(rgba, 2, 2, { alphaThreshold: 140, seed: 7 });
    assert.equal(res.particles.length, 3);
    assert.equal(res.particles[0].color, 'rgb(15,23,42)');
    assert.equal(res.particles[1].color, 'rgb(198,146,122)');
    assert.equal(res.particles[2].color, 'rgb(210,214,220)');
  });

  it('converges accurately from srcRect (p=0) through scatter (p=0.5) to destRect (p=1)', () => {
    const rgba = new Uint8ClampedArray([100, 120, 140, 255]);
    const { particles, cols, rows } = buildPixelParticlesFromRGBA(rgba, 1, 1, { seed: 99 });
    const p = particles[0];
    const src: RectBox = { x: 500, y: 200, w: 400, h: 520 };
    const dest: RectBox = { x: 100, y: 80, w: 180, h: 240 };

    const start = evaluateParticleState(p, 0, src, dest, cols, rows, 1440, 830);
    const mid = evaluateParticleState(p, 0.5, src, dest, cols, rows, 1440, 830);
    const end = evaluateParticleState(p, 1, src, dest, cols, rows, 1440, 830);

    // Locked to src center at p=0
    assert.ok(Math.abs(start.x - (src.x + src.w * p.u)) < 0.01);
    assert.ok(Math.abs(start.y - (src.y + src.h * p.v)) < 0.01);

    // Locked to dest center at p=1
    assert.ok(Math.abs(end.x - (dest.x + dest.w * p.u)) < 0.01);
    assert.ok(Math.abs(end.y - (dest.y + dest.h * p.v)) < 0.01);

    // Displaced cleanly during diffusion without NaN
    assert.ok(Number.isFinite(mid.x) && Number.isFinite(mid.y) && Number.isFinite(mid.size));
    assert.ok(mid.size > 0);
  });
});

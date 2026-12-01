import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import ts from 'typescript';

const virtual = (source) => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;

const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  }).outputText;

const fxSource = await readFile(new URL('../src/lib/seasonal-effects.ts', import.meta.url), 'utf8');
const { isEasterEggSeason, createBurstParticles, isPointNearRect } = await import(
  virtual(compile(fxSource))
);

const starfieldSource = await readFile(
  new URL('../src/components/seasonal/starfield-season.ts', import.meta.url),
  'utf8',
);
const {
  getBackdropGradient,
  getStarColors,
  createSeasonalCanvasState,
  VALENTINE_CONSTELLATION_POINTS,
} = await import(virtual(compile(starfieldSource)));

test('isEasterEggSeason enables only winter, halloween, valentine, and easter', () => {
  for (const active of ['winter', 'halloween', 'valentine', 'easter']) {
    assert.equal(isEasterEggSeason(active), true);
  }
  for (const inactive of ['normal', 'birthday']) {
    assert.equal(isEasterEggSeason(inactive), false);
  }
});

test('createBurstParticles returns clamped deterministic particle specs', () => {
  const winter = createBurstParticles('winter', 1, 4);
  assert.equal(winter.length, 4);
  assert.ok(winter.every((p) => p.dy < 0 && typeof p.color === 'string'));

  const clamped = createBurstParticles('valentine', 2, 10);
  assert.equal(clamped.length, 4);

  const minimum = createBurstParticles('easter', 0, 0);
  assert.equal(minimum.length, 1);
});

test('isPointNearRect checks proximity accurately for Halloween footer eyes', () => {
  const rect = { left: 100, top: 200, right: 160, bottom: 230 };
  assert.equal(isPointNearRect({ x: 130, y: 215 }, rect, 140), true);
  assert.equal(isPointNearRect({ x: 240, y: 215 }, rect, 140), true);
  assert.equal(isPointNearRect({ x: 350, y: 215 }, rect, 140), false);
});

test('starfield-season provides distinct seasonal palettes, gradients, and particles', () => {
  const baselineGradient = getBackdropGradient('normal');
  assert.equal(getBackdropGradient('birthday'), baselineGradient);
  for (const season of ['winter', 'halloween', 'valentine', 'easter']) {
    assert.notEqual(getBackdropGradient(season), baselineGradient);
    assert.ok(getStarColors(season).length >= 4);
  }

  assert.equal(createSeasonalCanvasState('normal', 1280, 720).particles.length, 0);
  assert.ok(createSeasonalCanvasState('winter', 1280, 720).particles.length > 0);
  assert.ok(createSeasonalCanvasState('halloween', 1280, 720).particles.length > 0);
  assert.ok(createSeasonalCanvasState('easter', 1280, 720).particles.length > 0);
  assert.equal(VALENTINE_CONSTELLATION_POINTS.length, 8);
});

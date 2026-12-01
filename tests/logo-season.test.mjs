import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import ts from 'typescript';

const virtual = (source) => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;
const source = await readFile(new URL('../src/lib/logo-season.ts', import.meta.url), 'utf8');
const moduleUrl = virtual(compile(source));
const { getLogoSeason, getLogoSeasonPreview } = await import(moduleUrl);

test('seasonal logos follow annual local month boundaries, including April as a whole month', () => {
  for (const year of [2026, 2027, 2032]) {
    const expectations = [
      [0, 1, 'normal'],
      [2, 31, 'normal'],
      [3, 1, 'easter'],
      [3, 15, 'easter'],
      [3, 30, 'easter'],
      [4, 1, 'normal'],
      [8, 30, 'normal'],
      [9, 1, 'halloween'],
      [9, 31, 'halloween'],
      [10, 1, 'normal'],
      [10, 30, 'normal'],
      [11, 1, 'winter'],
      [11, 31, 'winter'],
    ];
    for (const [month, day, expected] of expectations) {
      assert.equal(getLogoSeason(new Date(year, month, day, 0, 0)), expected);
      assert.equal(getLogoSeason(new Date(year, month, day, 23, 59, 59)), expected);
    }
  }
});

test('birthday and Valentine logos last exactly one local day each year', () => {
  for (const year of [2026, 2027, 2032]) {
    for (const [month, day, theme] of [
      [1, 14, 'valentine'],
      [5, 28, 'birthday'],
    ]) {
      assert.equal(getLogoSeason(new Date(year, month, day - 1, 23, 59)), 'normal');
      assert.equal(getLogoSeason(new Date(year, month, day)), theme);
      assert.equal(getLogoSeason(new Date(year, month, day, 23, 59)), theme);
      assert.equal(getLogoSeason(new Date(year, month, day + 1)), 'normal');
    }
  }
  assert.equal(getLogoSeason(new Date(2032, 1, 29)), 'normal');
});

test('preview values are allowlisted and named themes take priority over legacy winter preview', () => {
  for (const theme of ['normal', 'winter', 'halloween', 'easter', 'birthday', 'valentine']) {
    assert.equal(getLogoSeasonPreview(`?season=${theme}`), theme);
  }
  assert.equal(getLogoSeasonPreview('?season=halloween&winter=1'), 'halloween');
  assert.equal(getLogoSeasonPreview('?winter=1'), 'winter');
  assert.equal(getLogoSeasonPreview('?winter=0'), 'normal');
  assert.equal(getLogoSeasonPreview('?season=unknown'), null);
  assert.equal(getLogoSeasonPreview('?season=../../logo'), null);
});

test('an open tab refreshes after midnight and on focus, while production ignores preview queries', async (t) => {
  let hookSource = await readFile(
    new URL('../src/hooks/useLogoSeason.ts', import.meta.url),
    'utf8',
  );
  hookSource = hookSource
    .replace(
      "from 'react'",
      `from '${virtual('export const useSyncExternalStore = (subscribe, getSnapshot, getServerSnapshot) => ({ subscribe, getSnapshot, getServerSnapshot });')}'`,
    )
    .replace("from '@/lib/logo-season'", `from '${moduleUrl}'`);
  const { useLogoSeason } = await import(virtual(compile(hookSource)));
  const originalWindow = globalThis.window;
  const originalEnv = process.env.NODE_ENV;
  const events = new Map();
  let tick;
  let cleared = false;
  globalThis.window = {
    location: { search: '?season=halloween' },
    setInterval(callback, delay) {
      assert.equal(delay, 60_000);
      tick = callback;
      return 123;
    },
    clearInterval(id) {
      assert.equal(id, 123);
      cleared = true;
    },
    addEventListener(name, callback) {
      events.set(name, callback);
    },
    removeEventListener(name, callback) {
      assert.equal(events.get(name), callback);
      events.delete(name);
    },
  };
  t.after(() => {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalEnv;
  });
  t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 31, 23, 59, 59) });
  process.env.NODE_ENV = 'production';
  const store = useLogoSeason();
  assert.equal(store.getServerSnapshot(), 'normal');
  assert.equal(store.getSnapshot(), 'winter');
  const observed = [];
  const unsubscribe = store.subscribe(() => observed.push(store.getSnapshot()));
  t.mock.timers.setTime(new Date(2027, 0, 1).getTime());
  tick();
  assert.deepEqual(observed, ['normal']);
  t.mock.timers.setTime(new Date(2027, 5, 28).getTime());
  events.get('focus')();
  assert.deepEqual(observed, ['normal', 'birthday']);
  process.env.NODE_ENV = 'development';
  assert.equal(store.getSnapshot(), 'halloween');
  unsubscribe();
  assert.equal(cleared, true);
  assert.equal(events.size, 0);
});

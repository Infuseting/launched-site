import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const transpile = async (relPath) => {
  const src = await readFile(new URL(relPath, import.meta.url), 'utf8');
  const out = ts.transpileModule(src, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(out).toString('base64')}`);
};

const dedup = await transpile('./telemetry/ephemeral-dedup.ts');

test('checkAndMarkDailyUnique deduplicates within same UTC day and resets on next UTC day', () => {
  dedup.resetEphemeralDedupForTests();
  const day1Morning = new Date('2026-12-14T08:00:00.000Z');
  const day1Evening = new Date('2026-12-14T23:59:59.000Z');
  const day2 = new Date('2026-12-15T00:00:01.000Z');

  assert.equal(dedup.checkAndMarkDailyUnique('launcher', '1.2.3.4|windows', day1Morning), true);
  assert.equal(dedup.checkAndMarkDailyUnique('launcher', '1.2.3.4|windows', day1Evening), false);
  assert.equal(dedup.checkAndMarkDailyUnique('web', '1.2.3.4|windows', day1Evening), true);
  assert.equal(dedup.checkAndMarkDailyUnique('launcher', '1.2.3.4|windows', day2), true);
});

test('hashDailyKey rotates salt on UTC day change', () => {
  dedup.resetEphemeralDedupForTests();
  const day1 = new Date('2026-12-14T12:00:00.000Z');
  const day2 = new Date('2026-12-15T12:00:00.000Z');

  const h1 = dedup.hashDailyKey('same-ip', day1);
  const h1Again = dedup.hashDailyKey('same-ip', day1);
  const h2 = dedup.hashDailyKey('same-ip', day2);

  assert.equal(h1, h1Again);
  assert.notEqual(h1, h2);
  assert.equal(h1.length, 64);
});

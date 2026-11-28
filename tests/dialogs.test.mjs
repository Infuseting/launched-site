import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/lib/dialog-queue.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText;
const { createDialogQueue } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`
);
const options = { kind: 'confirmation', title: 'Supprimer', message: 'Supprimer cette session ?' };

test('confirmation stays pending until accepted, and cancellation never authorizes an action', async () => {
  const queue = createDialogQueue();
  let mutations = 0;
  const action = queue.open(options).then((accepted) => {
    if (accepted) mutations++;
  });
  await Promise.resolve();
  assert.equal(mutations, 0);
  queue.resolve(queue.getSnapshot().id, false);
  await action;
  assert.equal(mutations, 0);
  const confirmed = queue.open(options).then((accepted) => {
    if (accepted) mutations++;
  });
  queue.resolve(queue.getSnapshot().id, true);
  await confirmed;
  assert.equal(mutations, 1);
});

test('queued dialogs are serialized and double activation cannot accept the next request', async () => {
  const queue = createDialogQueue();
  const first = queue.open(options);
  const firstId = queue.getSnapshot().id;
  const second = queue.open({ ...options, title: 'Transférer' });
  assert.equal(queue.getSnapshot().title, 'Supprimer');
  queue.resolve(firstId, true);
  assert.equal(await first, true);
  const secondId = queue.getSnapshot().id;
  queue.resolve(firstId, true);
  assert.equal(queue.getSnapshot().id, secondId);
  queue.resolve(secondId, false);
  assert.equal(await second, false);
  assert.equal(queue.getSnapshot(), null);
});

test('route changes cancel every outstanding dialog and listeners can unsubscribe', async () => {
  const queue = createDialogQueue();
  let updates = 0;
  const unsubscribe = queue.subscribe(() => updates++);
  const first = queue.open(options);
  const second = queue.open(options);
  queue.cancelAll();
  assert.deepEqual(await Promise.all([first, second]), [false, false]);
  assert.equal(queue.getSnapshot(), null);
  assert.equal(updates, 3);
  unsubscribe();
  const next = queue.open(options);
  queue.cancelAll();
  await next;
  assert.equal(updates, 3);
});

test('production code cannot reintroduce native alert, confirm or prompt dialogs', async () => {
  const violations = [];
  async function scan(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
      if (entry.isDirectory()) {
        await scan(url);
        continue;
      }
      if (!/\.[jt]sx?$/.test(entry.name)) continue;
      const file = ts.createSourceFile(
        url.pathname,
        await readFile(url, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
        entry.name.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
      );
      const names = new Set(['alert', 'confirm', 'prompt']);
      function visit(node) {
        if (
          ts.isIdentifier(node) &&
          names.has(node.text) &&
          ((ts.isCallExpression(node.parent) && node.parent.expression === node) ||
            ((ts.isParameter(node.parent) || ts.isVariableDeclaration(node.parent)) &&
              node.parent.initializer === node))
        )
          violations.push(url.pathname + ': ' + node.text);
        if (
          ts.isPropertyAccessExpression(node) &&
          ts.isIdentifier(node.expression) &&
          ['window', 'globalThis'].includes(node.expression.text) &&
          names.has(node.name.text)
        )
          violations.push(url.pathname + ': ' + node.name.text);
        if (
          ts.isElementAccessExpression(node) &&
          ts.isIdentifier(node.expression) &&
          ['window', 'globalThis'].includes(node.expression.text) &&
          ts.isStringLiteral(node.argumentExpression) &&
          names.has(node.argumentExpression.text)
        )
          violations.push(url.pathname + ': ' + node.argumentExpression.text);
        ts.forEachChild(node, visit);
      }
      visit(file);
    }
  }
  await scan(new URL('../src/', import.meta.url));
  assert.deepEqual(violations, []);
});

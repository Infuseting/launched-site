import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import ts from 'typescript';

const virtual = (source) => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;

const legalSource = await readFile(new URL('../src/lib/legal.ts', import.meta.url), 'utf8');
const legalMod = await import(virtual(compile(legalSource)));

const nextConfigSource = await readFile(new URL('../next.config.ts', import.meta.url), 'utf8');
const nextConfigMod = await import(virtual(compile(nextConfigSource)));

test('legal configuration defaults to Infuseting, infuseting@gmail.com, and Unxwares', () => {
  const cfg = legalMod.getLegalConfig();
  assert.equal(cfg.publisherName, 'Infuseting');
  assert.equal(cfg.contactEmail, 'infuseting@gmail.com');
  assert.equal(cfg.hostName, 'Unxwares');
});

test('security headers exclude session asset sandbox route from global CSP and block indexing of private routes', async () => {
  const rules = await nextConfigMod.default.headers();
  const cspRule = rules.find((rule) =>
    rule.headers.some((h) => h.key === 'Content-Security-Policy'),
  );
  assert.ok(cspRule);
  assert.match(cspRule.source, /api\/sessions/);
  const cspValue = cspRule.headers.find((h) => h.key === 'Content-Security-Policy').value;
  assert.match(cspValue, /https:\/\/cdn\.discordapp\.com/);

  for (const privatePath of [
    '/api/:path*',
    '/dashboard/:path*',
    '/admin/:path*',
    '/launch/:path*',
  ]) {
    const rule = rules.find((r) => r.source === privatePath);
    assert.ok(rule, `Missing noindex header rule for ${privatePath}`);
    assert.match(rule.headers.find((h) => h.key === 'X-Robots-Tag').value, /noindex, nofollow/);
  }
});

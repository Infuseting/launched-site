import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import ts from 'typescript';

const virtual = (source) => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;

const routesSource = await readFile(new URL('../src/lib/i18n/routes.ts', import.meta.url), 'utf8');
const routesMod = await import(virtual(compile(routesSource)));

const notesSource = await readFile(
  new URL('../src/lib/markdown-notes.ts', import.meta.url),
  'utf8',
);
const notesMod = await import(virtual(compile(notesSource)));

let githubSource = await readFile(new URL('../src/lib/github.ts', import.meta.url), 'utf8');
githubSource = githubSource.replace(
  "from './site'",
  `from '${virtual("export const GITHUB_RELEASES_URL='https://github.com/Infuseting/launched/releases';")}'`,
);
const githubMod = await import(virtual(compile(githubSource)));

let publicSessionsSource = await readFile(
  new URL('../src/lib/public-sessions.ts', import.meta.url),
  'utf8',
);
publicSessionsSource = publicSessionsSource.replace(
  "from '@/lib/prisma'",
  `from '${virtual('export const prisma = { session: { findMany: async () => [], findFirst: async () => null } };')}'`,
);
const publicSessionsMod = await import(virtual(compile(publicSessionsSource)));

test('bilingual route helpers preserve symmetry across static and server detail URLs', () => {
  assert.equal(routesMod.detectLocaleFromPathname('/'), 'fr');
  assert.equal(routesMod.detectLocaleFromPathname('/serveurs'), 'fr');
  assert.equal(routesMod.detectLocaleFromPathname('/en'), 'en');
  assert.equal(routesMod.detectLocaleFromPathname('/en/servers/skyblock'), 'en');

  assert.equal(routesMod.getAlternatePathname('/', 'en'), '/en');
  assert.equal(routesMod.getAlternatePathname('/en', 'fr'), '/');
  assert.equal(routesMod.getAlternatePathname('/mentions-legales', 'en'), '/en/legal-notice');
  assert.equal(routesMod.getAlternatePathname('/en/privacy', 'fr'), '/confidentialite');
  assert.equal(
    routesMod.getAlternatePathname('/serveurs/horizon-create', 'en'),
    '/en/servers/horizon-create',
  );
  assert.equal(
    routesMod.getAlternatePathname('/en/servers/horizon-create', 'fr'),
    '/serveurs/horizon-create',
  );
});

test('release notes parser strips unsafe protocols and keeps structured markdown blocks', () => {
  const blocks = notesMod.parseReleaseNotes(
    [
      '## Nouveautés',
      '- Ajout du **Studio Skin** avec `skinview3d`',
      '- Lien sûr [GitHub](https://github.com/Infuseting/launched) et lien [XSS](javascript:alert(1))',
      '```js',
      'ignored()',
      '```',
    ].join('\n'),
  );

  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'list');
  assert.equal(blocks[1].items.length, 2);
  const secondItemTokens = blocks[1].items[1];
  assert.ok(secondItemTokens.some((t) => t.type === 'link' && t.href.startsWith('https://')));
  assert.ok(!secondItemTokens.some((t) => t.type === 'link' && t.href.startsWith('javascript:')));
});

test('GitHub release parser extracts valid sha256 digests and ignores non-https assets', () => {
  const parsed = githubMod.parseGitHubRelease({
    tag_name: 'v26.1.5',
    name: 'v26.1.5',
    body: 'Changelog',
    published_at: '2026-11-20T10:00:00Z',
    html_url: 'https://github.com/Infuseting/launched/releases/tag/v26.1.5',
    assets: [
      {
        name: 'Launched.msi',
        browser_download_url:
          'https://github.com/Infuseting/launched/releases/download/v26.1.5/Launched.msi',
        size: 123456,
        content_type: 'application/x-msi',
        digest: `sha256:${'a'.repeat(64)}`,
      },
      {
        name: 'bad.exe',
        browser_download_url: 'http://insecure.example/bad.exe',
        size: 100,
      },
    ],
  });

  assert.equal(parsed.version, 'v26.1.5');
  assert.equal(parsed.assets.length, 1);
  assert.equal(parsed.assets[0].digest, 'a'.repeat(64));
});

test('public session sanitizer strips internal fields, filters unsafe links, and handles offline DB', async () => {
  const sanitized = publicSessionsMod.sanitizePublicSession({
    id: 'internal-uuid-must-not-leak',
    slug: 'alpha-rp',
    name: 'Alpha RP',
    minecraft: '1.21.1',
    forge: null,
    fabric: '0.16.9',
    neoforge: null,
    quilt: null,
    welcome: 'Bienvenue',
    credits: 'Infuseting',
    hostname: 'play.example.com',
    crack: false,
    updatedAt: new Date('2026-11-28T12:00:00Z'),
    sftpPassword: 'secret',
    links: [
      { name: 'Discord', url: 'https://discord.gg/MT2urwnNx' },
      { name: 'Bad', url: 'javascript:alert(1)' },
    ],
  });

  assert.equal('id' in sanitized, false);
  assert.equal('sftpPassword' in sanitized, false);
  assert.equal(sanitized.loader, 'fabric');
  assert.equal(sanitized.links.length, 1);
  assert.equal(sanitized.links[0].url, 'https://discord.gg/MT2urwnNx');

  const prevDb = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  publicSessionsMod.invalidatePublicSessionsCache();
  const offline = await publicSessionsMod.getPublicSessions();
  assert.deepEqual(offline, { status: 'unavailable', sessions: [] });
  if (prevDb !== undefined) process.env.DATABASE_URL = prevDb;
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const code = ts.transpileModule(
  await readFile(new URL('./discord-presence.ts', import.meta.url), 'utf8'),
  {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  },
).outputText;
const virtual = (source) => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const { parsePresenceUpdate, sessionPresenceForLauncher } = await import(virtual(code));

const custom = (activity) => ({
  mode: 'custom',
  config: {
    applicationId: '1552256142317453423',
    showElapsed: true,
    activity: { type: 0, ...activity },
  },
});

test('an omitted update preserves the configuration and null restores Launched', () => {
  assert.equal(parsePresenceUpdate(undefined), undefined);
  assert.equal(parsePresenceUpdate(null), null);
  assert.equal(sessionPresenceForLauncher(null), undefined);
  assert.equal(sessionPresenceForLauncher({ mode: 'off' }), undefined);
});

test('the stored custom configuration sends Discord fields and two ordered buttons', () => {
  const stored = parsePresenceUpdate(
    custom({
      details: '  Sur le serveur  ',
      status_display_type: 2,
      details_url: 'https://example.com/serveur',
      assets: { large_image: 'Serveur', large_url: 'https://example.com' },
      buttons: [
        { label: 'Discord', url: 'https://discord.gg/example' },
        { label: 'Site', url: 'https://example.com' },
      ],
      secrets: { join: 'ignored' },
    }),
  );
  const { activity } = sessionPresenceForLauncher(JSON.parse(JSON.stringify(stored)));
  assert.equal(activity.details, 'Sur le serveur');
  assert.equal(activity.assets.large_image, 'serveur');
  assert.equal(activity.assets.large_url, 'https://example.com/');
  assert.deepEqual(
    activity.buttons.map((button) => button.label),
    ['Discord', 'Site'],
  );
  assert.equal(activity.secrets, undefined);
});

test('rejects partial buttons, unsupported link schemes and more than two buttons', () => {
  assert.throws(
    () => parsePresenceUpdate(custom({ buttons: [{ label: 'Site' }] })),
    /libellé et l’adresse/,
  );
  assert.throws(
    () => parsePresenceUpdate(custom({ buttons: [{ label: 'Site', url: 'file:///tmp' }] })),
    /HTTP ou HTTPS/,
  );
  assert.throws(() => parsePresenceUpdate(custom({ buttons: [{}, {}, {}] })), /jusqu’à deux/);
  assert.throws(() => parsePresenceUpdate(custom({ status_display_type: 1 })), /sous-texte/);
});

test('preserves template variables in texts, images and URLs without percent-encoding', () => {
  const stored = parsePresenceUpdate(
    custom({
      name: 'MineRP · {player}',
      details: 'En jeu ({player})',
      details_url: 'https://example.com/players/{player}?uuid={uuid}',
      state: '{session} ({minecraft})',
      state_url: 'https://example.com/sessions/{session}',
      assets: {
        large_image: 'https://mc-heads.net/avatar/{player}/128.png',
        large_text: 'Skin de {player}',
        large_url: 'https://namemc.com/profile/{uuid}',
        small_image: '{avatar}',
        small_text: '{player}',
      },
      buttons: [
        {
          label: 'Profil de {player}',
          url: 'https://example.com/u/{player}',
        },
      ],
    }),
  );
  const { activity } = sessionPresenceForLauncher(JSON.parse(JSON.stringify(stored)));
  assert.equal(activity.name, 'MineRP · {player}');
  assert.equal(activity.details, 'En jeu ({player})');
  assert.equal(activity.details_url, 'https://example.com/players/{player}?uuid={uuid}');
  assert.equal(activity.state, '{session} ({minecraft})');
  assert.equal(activity.state_url, 'https://example.com/sessions/{session}');
  assert.equal(activity.assets.large_image, 'https://mc-heads.net/avatar/{player}/128.png');
  assert.equal(activity.assets.large_text, 'Skin de {player}');
  assert.equal(activity.assets.large_url, 'https://namemc.com/profile/{uuid}');
  assert.equal(activity.assets.small_image, '{avatar}');
  assert.equal(activity.assets.small_text, '{player}');
  assert.equal(activity.buttons[0].label, 'Profil de {player}');
  assert.equal(activity.buttons[0].url, 'https://example.com/u/{player}');
});

test('rejects template variables in URL authority and avatar placeholder in non-image URLs', () => {
  for (const badUrl of [
    'https://{player}.example.com/profile',
    'https://{player}@example.com/profile',
    'https://user:{player}@example.com/profile',
    '{avatar}',
  ]) {
    assert.throws(
      () => parsePresenceUpdate(custom({ details: 'Test', details_url: badUrl })),
      /URL HTTP ou HTTPS valide/,
    );
  }
});

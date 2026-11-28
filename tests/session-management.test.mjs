import assert from 'node:assert/strict';
import { test, after, beforeEach } from 'node:test';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire, isBuiltin } from 'node:module';
import ts from 'typescript';

// Run real authorization, rename, dashboard and SFTP code against isolated adapters.
const require = createRequire(import.meta.url);
const root = new URL('../', import.meta.url);
const storage = await mkdtemp(path.join(tmpdir(), 'launched-session-management-'));
process.env.STORAGE_BASE_DIR = storage;
process.env.SFTPGO_API_KEY = 'isolated-test-key';
let users, sessions, members, currentUser, failUser, failCommit;
const mounts = new Map();
const folderNames = new Map();
const match = (row, where = {}) =>
  Object.entries(where).every(([key, value]) => {
    if (key === 'OR') return value.some((branch) => match(row, branch));
    if (value && typeof value === 'object') {
      if ('not' in value) return row[key] !== value.not;
      if ('some' in value) return (row[key] ?? []).some((item) => match(item, value.some));
      if ('in' in value) return value.in.includes(row[key]);
    }
    return row[key] === value;
  });
const sessionRow = (session) =>
  session && {
    ...session,
    links: [],
    access: [],
    members: members
      .filter((m) => m.sessionId === session.id)
      .map((m) => ({ ...m, user: { id: m.userId, username: m.userId, avatar: null } })),
  };
const userRow = (user) =>
  user && { ...user, sessionMembers: members.filter((m) => m.userId === user.id) };
const db = {
  session: {
    findMany: async ({ where = {} } = {}) =>
      sessions.map(sessionRow).filter((s) => match(s, where)),
    findUnique: async ({ where }) => sessionRow(sessions.find((s) => match(s, where))) ?? null,
    findUniqueOrThrow: async ({ where }) => {
      const s = sessions.find((s) => match(s, where));
      if (!s) throw Error('Missing session');
      return structuredClone(s);
    },
    findFirst: async ({ where }) => sessionRow(sessions.find((s) => match(s, where))) ?? null,
    update: async ({ where, data }) =>
      Object.assign(
        sessions.find((s) => s.id === where.id),
        Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined)),
      ),
    delete: async ({ where }) => {
      sessions = sessions.filter((s) => s.id !== where.id);
      members = members.filter((m) => m.sessionId !== where.id);
    },
  },
  sessionMember: {
    findUnique: async ({ where }) => {
      const key = where.userId_sessionId;
      const m = members.find((m) => m.userId === key.userId && m.sessionId === key.sessionId);
      return m
        ? {
            ...m,
            session: sessionRow(sessions.find((s) => s.id === m.sessionId)),
            user: userRow(users.find((u) => u.id === m.userId)),
          }
        : null;
    },
    findMany: async ({ where }) =>
      members
        .filter((m) => match(m, where))
        .map((m) => ({ ...m, user: userRow(users.find((u) => u.id === m.userId)) })),
    create: async ({ data }) => {
      members.push({ ...data });
      return data;
    },
    count: async ({ where }) => members.filter((m) => match(m, where)).length,
    updateMany: async ({ where, data }) => {
      for (const m of members) if (match(m, where)) Object.assign(m, data);
    },
    update: async ({ where, data }) =>
      Object.assign(
        members.find((m) => match(m, where.userId_sessionId)),
        data,
      ),
  },
  user: {
    findMany: async ({ where = {} } = {}) => users.map(userRow).filter((u) => match(u, where)),
    findUnique: async ({ where }) => userRow(users.find((u) => match(u, where))) ?? null,
    update: async ({ where, data }) =>
      Object.assign(
        users.find((u) => u.id === where.id),
        data,
      ),
  },
  $queryRaw: async () => [],
  $transaction: async (operation) => {
    if (Array.isArray(operation)) return Promise.all(operation);
    const before = structuredClone({ users, sessions, members });
    try {
      const result = await operation(db);
      if (failCommit) throw Error('Commit rejected');
      return result;
    } catch (error) {
      ({ users, sessions, members } = before);
      throw error;
    }
  },
};
globalThis.__sessionManagement = { db, getCurrentUser: () => currentUser };
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, options = {}) => {
  const target = new URL(url);
  const username = decodeURIComponent(target.pathname.split('/').at(-1));
  if (target.pathname.includes('/users/') && options.method === 'PUT') {
    if (failUser === username) {
      failUser = null;
      return Response.json({}, { status: 503 });
    }
    mounts.set(username, JSON.parse(options.body));
  }
  if (target.pathname.includes('/folders/') && options.method === 'PUT')
    folderNames.set(username, JSON.parse(options.body));
  return Response.json({});
};
after(async () => {
  globalThis.fetch = originalFetch;
  delete globalThis.__sessionManagement;
  await rm(storage, { recursive: true, force: true });
});

const cache = new Map();
const virtual = (source, label = 'adapter') =>
  `data:text/javascript;base64,${Buffer.from(source + '\n//# sourceURL=isolated-test/' + label).toString('base64')}`;
async function load(relative) {
  if (cache.has(relative)) return cache.get(relative);
  let source = ts.transpileModule(await readFile(new URL(relative, root), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const spec of [...source.matchAll(/from ["']([^"']+)["']/g)].map((m) => m[1])) {
    let replacement;
    if (spec === '@/lib/auth')
      replacement = virtual(
        'export const getCurrentUser=async()=>globalThis.__sessionManagement.getCurrentUser();export const encryptSecret=v=>v;export const decryptSecret=v=>v;',
      );
    else if (spec === '@/lib/prisma' || spec === './prisma')
      replacement = virtual('export const prisma=globalThis.__sessionManagement.db;');
    else if (spec === '@prisma/client') replacement = virtual('export const Prisma={DbNull:null};');
    else if (spec.startsWith('@/')) replacement = await load(`src/${spec.slice(2)}.ts`);
    else if (spec.startsWith('.')) {
      const resolved = path.posix.join(path.posix.dirname(relative), spec);
      replacement = spec.endsWith('.mjs')
        ? pathToFileURL(path.join(fileURLToPath(root), resolved)).href
        : await load(`${resolved}.ts`);
    } else if (!isBuiltin(spec)) replacement = pathToFileURL(require.resolve(spec)).href;
    if (replacement)
      source = source
        .replaceAll(`from '${spec}'`, `from ${JSON.stringify(replacement)}`)
        .replaceAll(`from "${spec}"`, `from ${JSON.stringify(replacement)}`);
  }
  const url = virtual(source, relative);
  cache.set(relative, url);
  return url;
}
const rename = await import(await load('src/app/api/dashboard/sessions/[id]/rename/route.ts'));
const settings = await import(await load('src/app/api/dashboard/sessions/[id]/route.ts'));
const transfer = await import(await load('src/app/api/dashboard/sessions/[id]/transfer/route.ts'));
const collaborators = await import(
  await load('src/app/api/dashboard/sessions/[id]/collaborators/route.ts')
);
const dashboard = await import(await load('src/app/api/dashboard/me/route.ts'));
const credentials = await import(await load('src/lib/sftp-credentials.ts'));
const password = await import(await load('src/app/api/dashboard/password/route.ts'));
const adminRoutes = await import(await load('src/app/api/admin/users/route.ts'));
const params = () => ({ params: Promise.resolve({ id: 'session-a' }) });
const request = (body, method = 'POST') =>
  new Request('https://launched.test/api/dashboard/sessions/session-a/rename', {
    method,
    body: JSON.stringify(body),
  });
beforeEach(() => {
  users = ['owner', 'collaborator', 'admin', 'stranger'].map((id) => ({
    id,
    username: id,
    discordId: id,
    role: id === 'admin' ? 'ADMIN' : 'CREATOR',
    sessionLimit: 10,
    diskQuotaBytes: 1024n,
    sftpUsername: id,
    sftpPassword: 'test-password',
    avatar: null,
  }));
  sessions = [
    { id: 'session-a', name: 'Ancien nom', slug: 'ancien-nom', publicAccess: false },
    { id: 'session-b', name: 'Autre session', slug: 'nouveau-nom', publicAccess: false },
  ];
  members = [
    { userId: 'owner', sessionId: 'session-a', role: 'OWNER' },
    { userId: 'collaborator', sessionId: 'session-a', role: 'COLLABORATOR' },
    { userId: 'stranger', sessionId: 'session-b', role: 'OWNER' },
  ];
  currentUser = users[0];
  failUser = null;
  failCommit = false;
  mounts.clear();
  folderNames.clear();
});

test('rename rejects anonymous users, unrelated creators and collaborators without changing anything', async () => {
  for (const [id, status] of [
    [null, 401],
    ['stranger', 403],
    ['collaborator', 403],
  ]) {
    currentUser = users.find((u) => u.id === id) ?? null;
    assert.equal((await rename.POST(request({ name: 'Nouveau nom' }), params())).status, status);
  }
  currentUser = { ...users[0] };
  users[0].role = 'PLAYER';
  assert.equal((await rename.POST(request({ name: 'Ancien droit' }), params())).status, 403);
  currentUser = { ...users.find((user) => user.id === 'admin') };
  users.find((user) => user.id === 'admin').role = 'CREATOR';
  assert.equal((await rename.POST(request({ name: 'Ancien droit admin' }), params())).status, 403);
  assert.equal(sessions[0].name, 'Ancien nom');
  assert.equal(mounts.size, 0);
});
test('owner rename updates the name, unique slug and every member/admin SFTP mount without moving storage', async () => {
  const response = await rename.POST(request({ name: 'Nouveau nom' }), params());
  assert.equal(response.status, 200);
  const { session } = await response.json();
  assert.equal(session.id, 'session-a');
  assert.equal(session.slug, 'nouveau-nom-1');
  for (const id of ['owner', 'collaborator', 'admin'])
    assert.ok(
      mounts
        .get(id)
        .virtual_folders.some(
          (f) => f.virtual_path === '/nouveau-nom-1' && f.name === 'session_session-a',
        ),
    );
  assert.equal(mounts.has('stranger'), false);
  assert.equal(folderNames.get('session_session-a').mapped_path, path.join(storage, 'session-a'));
});
test('a global admin can rename and edit an unrelated private session without becoming its owner', async () => {
  currentUser = users.find((u) => u.role === 'ADMIN');
  assert.equal((await rename.POST(request({ name: 'Session administrée' }), params())).status, 200);
  assert.equal(
    (await settings.PUT(request({ welcome: 'Bienvenue' }, 'PUT'), params())).status,
    200,
  );
  assert.equal(
    members.some((m) => m.userId === 'admin'),
    false,
  );
  assert.equal(
    members.find((m) => m.role === 'OWNER' && m.sessionId === 'session-a').userId,
    'owner',
  );
});
test('collaborators cannot bypass rename restrictions through the general settings endpoint', async () => {
  currentUser = users.find((u) => u.id === 'collaborator');
  assert.equal(
    (await settings.PUT(request({ name: 'Contournement' }, 'PUT'), params())).status,
    403,
  );
  assert.equal((await settings.PUT(request({ welcome: 'Autorisé' }, 'PUT'), params())).status, 200);
  assert.equal(sessions[0].name, 'Ancien nom');
});

test('editing the name in the session form saves the complete identity and settings together', async () => {
  const response = await settings.PUT(
    request({ name: 'Nouveau nom', welcome: 'Bienvenue', hostname: 'play.example.test' }, 'PUT'),
    params(),
  );
  assert.equal(response.status, 200);
  const { session } = await response.json();
  assert.equal(session.name, 'Nouveau nom');
  assert.equal(session.slug, 'nouveau-nom-1');
  assert.equal(session.welcome, 'Bienvenue');
  assert.equal(session.hostname, 'play.example.test');
  for (const id of ['owner', 'collaborator', 'admin'])
    assert.ok(
      mounts.get(id).virtual_folders.some((folder) => folder.virtual_path === '/nouveau-nom-1'),
    );
});

test('a form save rolls back both the rename and other settings when SFTP fails', async () => {
  failUser = 'collaborator';
  const response = await settings.PUT(
    request({ name: 'Annulé', welcome: 'Ne doit pas être enregistré' }, 'PUT'),
    params(),
  );
  assert.equal(response.status, 502);
  assert.equal(sessions[0].name, 'Ancien nom');
  assert.equal(sessions[0].welcome, undefined);
  assert.ok(
    mounts.get('owner').virtual_folders.some((folder) => folder.virtual_path === '/ancien-nom'),
  );
});

test('invalid form settings cannot partially rename a session', async () => {
  const response = await settings.PUT(
    request({ name: 'Nouveau nom', minecraft: '' }, 'PUT'),
    params(),
  );
  assert.equal(response.status, 400);
  assert.equal(sessions[0].name, 'Ancien nom');
  assert.equal(mounts.size, 0);
});
test('rename rolls back the DB and restores already changed mounts when SFTP fails', async () => {
  failUser = 'collaborator';
  assert.equal((await rename.POST(request({ name: 'Annulé' }), params())).status, 502);
  assert.equal(sessions[0].name, 'Ancien nom');
  assert.equal(sessions[0].slug, 'ancien-nom');
  for (const id of ['owner', 'collaborator', 'admin'])
    assert.ok(mounts.get(id).virtual_folders.some((f) => f.virtual_path === '/ancien-nom'));
});
test('a failed DB commit also restores the SFTP mappings', async () => {
  failCommit = true;
  assert.equal((await rename.POST(request({ name: 'Annulé' }), params())).status, 500);
  assert.equal(sessions[0].slug, 'ancien-nom');
  assert.ok(mounts.get('owner').virtual_folders.some((f) => f.virtual_path === '/ancien-nom'));
});
test('rename validates Windows-compatible names and leaves an unchanged name alone', async () => {
  for (const name of ['', '   ', 'CON', '../escape', 'Invalid:name', 'x'.repeat(81), 'name.'])
    assert.equal((await rename.POST(request({ name }), params())).status, 400, name);
  assert.equal((await rename.POST(request({ name: 'Ancien nom' }), params())).status, 200);
  assert.equal(mounts.size, 0);
});
test('admin dashboard lists every session and SFTP mounts are unrestricted; creator scope stays limited', async () => {
  currentUser = users.find((u) => u.role === 'ADMIN');
  const result = await (
    await dashboard.GET(new Request('https://launched.test/api/dashboard/me'))
  ).json();
  assert.equal(result.sessions.length, 2);
  assert.ok(result.sessions.every((s) => s.myRole === 'ADMIN'));
  assert.ok(result.user.sftp);
  const adminMounts = mounts.get('admin');
  assert.equal(adminMounts.virtual_folders.length, 2);
  assert.equal(adminMounts.quota_size, 0);
  assert.deepEqual(adminMounts.filters.file_patterns, []);
  currentUser = users[0];
  const creator = await (
    await dashboard.GET(new Request('https://launched.test/api/dashboard/me'))
  ).json();
  assert.equal(creator.sessions.length, 1);
  assert.equal(creator.sessions[0].myRole, 'OWNER');
});
test('new sessions appear for admins and demotion revokes unrelated SFTP folders', async () => {
  sessions.push({ id: 'session-c', slug: 'nouvelle', name: 'Nouvelle' });
  await credentials.resyncAdminSftp();
  assert.equal(mounts.get('admin').virtual_folders.length, 3);
  const admin = users.find((u) => u.role === 'ADMIN');
  admin.role = 'CREATOR';
  await credentials.resyncUserSftp(admin);
  assert.equal(mounts.get('admin').virtual_folders.length, 0);
  assert.equal(mounts.get('admin').quota_size, 1024);
  assert.equal(mounts.get('admin').filters.file_patterns.length, 1);
});
test('rotating an admin SFTP password keeps all mounts and unrestricted access', async () => {
  currentUser = users.find((u) => u.role === 'ADMIN');
  assert.equal((await password.POST(request({ password: 'new-password' }))).status, 200);
  assert.equal(mounts.get('admin').virtual_folders.length, 2);
  assert.equal(mounts.get('admin').quota_size, 0);
});

test('admin promotion and demotion immediately grant and revoke all unrelated SFTP mounts', async () => {
  currentUser = users.find((u) => u.role === 'ADMIN');
  assert.equal(
    (await adminRoutes.PUT(request({ userId: 'stranger', role: 'ADMIN' }, 'PUT'))).status,
    200,
  );
  assert.equal(mounts.get('stranger').virtual_folders.length, 2);
  assert.equal(mounts.get('stranger').quota_size, 0);
  assert.equal(
    (await adminRoutes.PUT(request({ userId: 'stranger', role: 'CREATOR' }, 'PUT'))).status,
    200,
  );
  assert.equal(mounts.get('stranger').virtual_folders.length, 1);
  assert.equal(mounts.get('stranger').virtual_folders[0].name, 'session_session-b');
});

test('an admin can delete an unrelated session and all admin/member SFTP mounts are refreshed', async () => {
  currentUser = users.find((u) => u.role === 'ADMIN');
  assert.equal(
    (await settings.DELETE(new Request('https://launched.test', { method: 'DELETE' }), params()))
      .status,
    200,
  );
  assert.equal(
    sessions.some((s) => s.id === 'session-a'),
    false,
  );
  assert.equal(mounts.get('admin').virtual_folders.length, 1);
  assert.equal(mounts.get('owner').virtual_folders.length, 0);
});
test('an unrelated admin transfers the actual owner membership instead of creating an admin membership', async () => {
  currentUser = users.find((u) => u.role === 'ADMIN');
  assert.equal(
    (await transfer.POST(request({ newOwnerId: 'collaborator' }), params())).status,
    200,
  );
  assert.equal(members.find((m) => m.userId === 'owner').role, 'COLLABORATOR');
  assert.equal(members.find((m) => m.userId === 'collaborator').role, 'OWNER');
  assert.equal(
    members.some((m) => m.userId === 'admin'),
    false,
  );
});

test('collaborator selection uses the exact Discord account despite duplicate or renamed usernames', async () => {
  users.find((u) => u.id === 'stranger').discordId = '123456789012345678';
  users.find((u) => u.id === 'stranger').username = 'same.name';
  users.find((u) => u.id === 'collaborator').username = 'same.name';
  const response = await collaborators.POST(
    request({ discordId: '123456789012345678', username: 'forged-name' }),
    params(),
  );
  assert.equal(response.status, 200);
  assert.equal((await response.json()).collaborator.id, 'stranger');
  assert.equal(
    members.filter((m) => m.sessionId === 'session-a' && m.userId === 'stranger').length,
    1,
  );
  assert.equal(mounts.get('stranger').virtual_folders.length, 2);
  assert.equal(
    (await collaborators.POST(request({ discordId: '123456789012345678' }), params())).status,
    400,
  );
});

test('collaborator addition validates the selected registered account and owner permission', async () => {
  const before = structuredClone(members);
  for (const body of [
    { username: 'someone' },
    { discordId: 'x'.repeat(18) },
    { discordId: 123 },
    { discordId: '123456789012345678' },
  ]) {
    assert.ok([400, 404].includes((await collaborators.POST(request(body), params())).status));
  }
  for (const [actor, status] of [
    [null, 401],
    ['collaborator', 403],
    ['stranger', 403],
  ]) {
    currentUser = users.find((u) => u.id === actor) ?? null;
    assert.equal(
      (await collaborators.POST(request({ discordId: '123456789012345678' }), params())).status,
      status,
    );
  }
  assert.deepEqual(members, before);
});

test('a global admin can add a registered collaborator without being a session member', async () => {
  currentUser = users.find((u) => u.id === 'admin');
  users.find((u) => u.id === 'stranger').discordId = '123456789012345678';
  assert.equal(
    (await collaborators.POST(request({ discordId: '123456789012345678' }), params())).status,
    200,
  );
  assert.equal(
    members.some((m) => m.sessionId === 'session-a' && m.userId === 'admin'),
    false,
  );
});

test('ownership transfer rejects a forged recipient who is not a collaborator', async () => {
  const before = structuredClone(members);
  assert.ok(
    [400, 404].includes(
      (await transfer.POST(request({ newOwnerId: 'stranger' }), params())).status,
    ),
  );
  assert.deepEqual(members, before);
});

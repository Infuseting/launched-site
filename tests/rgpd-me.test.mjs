import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, beforeEach, test } from 'node:test';
import ts from 'typescript';

const virtual = (source) => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;

const TOKEN_ID_1 = '11111111-1111-4111-8111-111111111111';
const TOKEN_ID_2 = '22222222-2222-4222-8222-222222222222';

let state = {};

globalThis.__rgpdTest = {
  getCurrentUser: async () => state.user,
  clearSessionCookie: async (res) => {
    state.clearedCookie = true;
    res.headers.set('set-cookie', 'launched_session=; Max-Age=0');
  },
  deleteSftpUser: async (username) => {
    state.deletedSftpUsers.push(username);
    return state.sftpDeleteOk;
  },
  deleteSftpFolder: async (sessionId) => {
    state.deletedSftpFolders.push(sessionId);
    return true;
  },
  resyncUserSftp: async () => true,
  resyncAdminSftp: async () => true,
  ensureUserSftpCredentials: async (user) => ({ user, plainPassword: 'secret' }),
  prisma: {
    sessionMember: {
      findMany: async ({ where }) => {
        if (where.role === 'OWNER') return state.ownedMembers;
        return state.memberships;
      },
      count: async () => state.ownedMembers.length,
    },
    sessionAccess: {
      findMany: async () => state.whitelisted,
      deleteMany: async ({ where }) => {
        state.deletedAccessWhere.push(where);
        return { count: 1 };
      },
    },
    launcherToken: {
      findMany: async () => state.tokens.filter((t) => t.userId === state.user?.id),
      deleteMany: async ({ where }) => {
        const before = state.tokens.length;
        state.tokens = state.tokens.filter((t) => {
          if (where.id && t.id !== where.id) return true;
          if (where.userId && t.userId !== where.userId) return true;
          return false;
        });
        return { count: before - state.tokens.length };
      },
    },
    session: {
      findMany: async () => [],
      deleteMany: async ({ where }) => {
        state.deletedSessionsWhere.push(where);
        return { count: where.id.in.length };
      },
    },
    user: {
      delete: async ({ where }) => {
        state.deletedUsers.push(where.id);
        return { id: where.id };
      },
    },
    $transaction: async (fn) => fn(globalThis.__rgpdTest.prisma),
  },
};

function stubImports(source) {
  const replacements = {
    'next/server':
      'export const NextResponse = Object.assign(class extends Response {}, { json: (body, init) => Response.json(body, init) });',
    '@/lib/prisma': 'export const prisma = globalThis.__rgpdTest.prisma;',
    '@/lib/api/middleware':
      "export const withAuth = async (req, fn) => { const u = await globalThis.__rgpdTest.getCurrentUser(req); if (!u) return Response.json({ error: 'Unauthorized' }, { status: 401 }); return fn(u); };",
    '@/lib/auth':
      'export const clearSessionCookie = (res) => globalThis.__rgpdTest.clearSessionCookie(res);',
    '@/lib/http-headers':
      "export const PRIVATE_SESSION_HEADERS = { 'Cache-Control': 'private, no-store', Vary: 'Authorization, Cookie' };",
    '@/lib/sftp-credentials':
      'export const ensureUserSftpCredentials = (u) => globalThis.__rgpdTest.ensureUserSftpCredentials(u); export const resyncUserSftp = () => globalThis.__rgpdTest.resyncUserSftp(); export const resyncAdminSftp = () => globalThis.__rgpdTest.resyncAdminSftp();',
    '@/lib/sftpgo':
      "export const deleteSftpUser = (u) => globalThis.__rgpdTest.deleteSftpUser(u); export const deleteSftpFolder = (id) => globalThis.__rgpdTest.deleteSftpFolder(id); export const getSessionPhysicalPath = (id) => '/tmp/nonexistent-launched-' + id; export const isSftpConfigured = () => false;",
    '@/lib/public-sessions': 'export const invalidatePublicSessionsCache = () => {};',
  };
  let out = source;
  for (const [spec, code] of Object.entries(replacements)) {
    const url = virtual(code);
    out = out.replace(`from '${spec}'`, `from '${url}'`);
    out = out.replace(`import('${spec}')`, `import('${url}')`);
  }
  return out;
}

const exportRoute = await import(
  virtual(
    compile(
      stubImports(
        await readFile(
          new URL('../src/app/api/dashboard/me/export/route.ts', import.meta.url),
          'utf8',
        ),
      ),
    ),
  )
);
const tokensRoute = await import(
  virtual(
    compile(
      stubImports(
        await readFile(
          new URL('../src/app/api/dashboard/me/tokens/route.ts', import.meta.url),
          'utf8',
        ),
      ),
    ),
  )
);
const tokenIdRoute = await import(
  virtual(
    compile(
      stubImports(
        await readFile(
          new URL('../src/app/api/dashboard/me/tokens/[id]/route.ts', import.meta.url),
          'utf8',
        ),
      ),
    ),
  )
);
const meRoute = await import(
  virtual(
    compile(
      stubImports(
        await readFile(new URL('../src/app/api/dashboard/me/route.ts', import.meta.url), 'utf8'),
      ),
    ),
  )
);

beforeEach(() => {
  state = {
    user: {
      id: 'user-1',
      discordId: '123456789012345678',
      username: 'alice',
      avatar: null,
      role: 'CREATOR',
      sessionLimit: 2,
      diskQuotaBytes: 5368709120n,
      sftpUsername: 'u_alice_5678',
      sftpPassword: 'encrypted-ciphertext-must-not-leak',
      createdAt: new Date('2026-01-01T00:00:00Z'),
      updatedAt: new Date('2026-11-28T00:00:00Z'),
    },
    memberships: [
      {
        role: 'OWNER',
        createdAt: new Date('2026-02-01T00:00:00Z'),
        session: {
          slug: 'alpha',
          name: 'Alpha',
          minecraft: '1.21.1',
          forge: null,
          fabric: '0.16.9',
          neoforge: null,
          quilt: null,
          syncDir: 'mods',
          welcome: 'Hi',
          jvmArg: '-Xmx4G',
          credits: 'alice',
          hostname: null,
          crack: false,
          publicAccess: true,
          showInLauncher: true,
          discordPresence: null,
          links: [],
          access: [{ identifier: 'bob', discordId: '999' }],
        },
      },
      {
        role: 'COLLABORATOR',
        createdAt: new Date('2026-03-01T00:00:00Z'),
        session: {
          slug: 'beta',
          name: 'Beta',
          minecraft: '1.20.1',
          forge: null,
          fabric: null,
          neoforge: null,
          quilt: null,
          syncDir: 'mods',
          welcome: '',
          jvmArg: '-Xmx4G',
          credits: 'owner',
          hostname: null,
          crack: false,
          publicAccess: false,
          showInLauncher: true,
          discordPresence: null,
          links: [],
          access: [{ identifier: 'secret-player', discordId: '888' }],
        },
      },
    ],
    whitelisted: [],
    tokens: [
      {
        id: TOKEN_ID_1,
        userId: 'user-1',
        tokenHash: 'secret-hash-1',
        createdAt: new Date('2026-11-01T00:00:00Z'),
        expiresAt: new Date('2027-02-01T00:00:00Z'),
      },
      {
        id: TOKEN_ID_2,
        userId: 'other-user',
        tokenHash: 'secret-hash-2',
        createdAt: new Date('2026-11-01T00:00:00Z'),
        expiresAt: new Date('2027-02-01T00:00:00Z'),
      },
    ],
    ownedMembers: [],
    sftpDeleteOk: true,
    clearedCookie: false,
    deletedSftpUsers: [],
    deletedSftpFolders: [],
    deletedAccessWhere: [],
    deletedSessionsWhere: [],
    deletedUsers: [],
  };
});

after(() => {
  delete globalThis.__rgpdTest;
});

test('RGPD export serializes BigInt safely and omits sftpPassword, tokenHash, and collaborator allowlists', async () => {
  const res = await exportRoute.GET(new Request('https://launched.test/api/dashboard/me/export'));
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-disposition'), /launched-export-123456789012345678\.json/);

  const body = await res.json();
  assert.equal(body.account.diskQuotaBytes, 5368709120);
  assert.equal('sftpPassword' in body.account, false);
  assert.equal('password' in body.sftp, false);
  assert.equal(body.sftp.username, 'u_alice_5678');
  assert.equal(body.launcherTokens.length, 1);
  assert.equal('tokenHash' in body.launcherTokens[0], false);
  assert.ok(Array.isArray(body.sessions[0].session.access)); // OWNER sees own allowlist
  assert.equal('access' in body.sessions[1].session, false); // COLLABORATOR does not leak allowlist
});

test('launcher token endpoints prevent cross-user revocation and validate UUIDs', async () => {
  const listRes = await tokensRoute.GET(
    new Request('https://launched.test/api/dashboard/me/tokens'),
  );
  assert.equal(listRes.status, 200);
  assert.equal((await listRes.json()).tokens.length, 1);

  const badId = await tokenIdRoute.DELETE(
    new Request('https://launched.test/api/dashboard/me/tokens/not-a-uuid', { method: 'DELETE' }),
    { params: Promise.resolve({ id: 'not-a-uuid' }) },
  );
  assert.equal(badId.status, 400);

  const idorAttempt = await tokenIdRoute.DELETE(
    new Request(`https://launched.test/api/dashboard/me/tokens/${TOKEN_ID_2}`, {
      method: 'DELETE',
    }),
    { params: Promise.resolve({ id: TOKEN_ID_2 }) },
  );
  assert.equal(idorAttempt.status, 404);
  assert.equal(state.tokens.length, 2);

  const ownDelete = await tokenIdRoute.DELETE(
    new Request(`https://launched.test/api/dashboard/me/tokens/${TOKEN_ID_1}`, {
      method: 'DELETE',
    }),
    { params: Promise.resolve({ id: TOKEN_ID_1 }) },
  );
  assert.equal(ownDelete.status, 200);
  assert.equal(state.tokens.length, 1);
});

test('account deletion enforces owned session policy, exact username check, SFTP & SessionAccess cleanup', async () => {
  state.ownedMembers = [
    {
      session: {
        id: 'sess-owned',
        name: 'Alpha',
        slug: 'alpha',
        members: [{ userId: 'user-1', user: state.user }],
      },
    },
  ];

  const conflict = await meRoute.DELETE(
    new Request('https://launched.test/api/dashboard/me', {
      method: 'DELETE',
      body: JSON.stringify({ confirmUsername: 'alice' }),
    }),
  );
  assert.equal(conflict.status, 409);
  assert.equal((await conflict.json()).code, 'OWNED_SESSIONS_EXIST');

  const wrongName = await meRoute.DELETE(
    new Request('https://launched.test/api/dashboard/me', {
      method: 'DELETE',
      body: JSON.stringify({ confirmUsername: 'wrong', ownedSessionsPolicy: 'delete' }),
    }),
  );
  assert.equal(wrongName.status, 400);
  assert.equal(state.deletedUsers.length, 0);

  const ok = await meRoute.DELETE(
    new Request('https://launched.test/api/dashboard/me', {
      method: 'DELETE',
      body: JSON.stringify({ confirmUsername: 'alice', ownedSessionsPolicy: 'delete' }),
    }),
  );
  assert.equal(ok.status, 200);
  assert.deepEqual(state.deletedSftpUsers, ['u_alice_5678']);
  assert.deepEqual(state.deletedSftpFolders, ['sess-owned']);
  assert.deepEqual(state.deletedUsers, ['user-1']);
  assert.equal(state.deletedAccessWhere.length, 1);
  assert.equal(state.clearedCookie, true);
});

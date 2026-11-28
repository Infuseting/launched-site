import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { decryptSecret, encryptSecret } from '@/lib/auth';
import { syncSftpUser } from '@/lib/sftpgo';
import type { Prisma } from '@prisma/client';

interface UserWithSftp {
  id: string;
  username: string;
  discordId: string;
  sftpUsername: string | null;
  sftpPassword: string | null;
  diskQuotaBytes: bigint;
  role: string;
}

const PLACEHOLDER_SFTP_PASSWORD = 'dummy-encrypted-password';

function resolveStoredSftpPassword(raw: string | null): string | undefined {
  if (!raw || raw === PLACEHOLDER_SFTP_PASSWORD) return undefined;
  return decryptSecret(raw);
}

export function buildSftpUsername(username: string, discordId: string): string {
  const clean = username
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 10);
  return `u_${clean || 'creator'}_${discordId.slice(-4)}`;
}

export async function ensureUserSftpCredentials<T extends UserWithSftp>(
  user: T,
): Promise<{ user: T; plainPassword: string }> {
  const existingPassword = resolveStoredSftpPassword(user.sftpPassword);
  if (user.sftpUsername && existingPassword) {
    return { user, plainPassword: existingPassword };
  }

  const sftpUsername = user.sftpUsername || buildSftpUsername(user.username, user.discordId);
  const plainPassword = existingPassword ?? crypto.randomBytes(8).toString('hex');

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      sftpUsername,
      sftpPassword: encryptSecret(plainPassword),
    },
  });

  return { user: { ...user, ...updated }, plainPassword };
}

type SftpUser = {
  id: string;
  sftpUsername: string | null;
  sftpPassword: string | null;
  diskQuotaBytes: bigint;
  role: string;
};

/** Administrators mount every session; other users mount only their memberships. */
export async function getUserSftpSessions(
  user: Pick<SftpUser, 'id' | 'role'>,
  db: Prisma.TransactionClient = prisma,
) {
  const sessions = await db.session.findMany({
    where: user.role === 'ADMIN' ? {} : { members: { some: { userId: user.id } } },
    select: { id: true, slug: true, name: true },
    orderBy: { id: 'asc' },
  });
  return sessions.map((session) => ({
    sessionId: session.id,
    slug: session.slug,
    sessionName: session.name,
  }));
}

export async function resyncUserSftp(
  user: SftpUser,
  db: Prisma.TransactionClient = prisma,
): Promise<boolean> {
  if (!user.sftpUsername) return true;
  return syncSftpUser({
    username: user.sftpUsername,
    password: resolveStoredSftpPassword(user.sftpPassword),
    diskQuotaBytes: user.diskQuotaBytes,
    sessions: await getUserSftpSessions(user, db),
    isAdmin: user.role === 'ADMIN',
  });
}

/** Keep existing administrator mounts current when a session is created or removed. */
export async function resyncAdminSftp(): Promise<boolean> {
  const admins = await prisma.user.findMany({
    where: { role: 'ADMIN', sftpUsername: { not: null } },
  });
  return (await Promise.all(admins.map((user) => resyncUserSftp(user)))).every(Boolean);
}

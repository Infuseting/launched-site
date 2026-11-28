import { prisma } from '@/lib/prisma';
import { resyncUserSftp } from '@/lib/sftp-credentials';
import { sessionSlug } from '@/lib/session-name';
import type { Prisma } from '@prisma/client';

export class RenameSyncError extends Error {
  constructor() {
    super(
      'Le renommage a été annulé : le serveur SFTP est indisponible. Réessayez dans un instant.',
    );
  }
}

export class RenamePermissionError extends Error {
  constructor() {
    super('Seul le propriétaire ou un administrateur peut renommer cette session.');
  }
}

/** Change the public identity and SFTP mounts while retaining the immutable storage ID. */
export async function renameSession(
  id: string,
  name: string,
  actorId: string,
  settings: Prisma.SessionUpdateInput = {},
) {
  let affected: Awaited<ReturnType<typeof prisma.user.findMany>> = [];
  try {
    return await prisma.$transaction(
      async (tx) => {
        // Serialize renames of the same session before touching external mounts.
        await tx.$queryRaw`SELECT "id" FROM "Session" WHERE "id" = ${id} FOR UPDATE`;
        const actor = await tx.user.findUnique({ where: { id: actorId } });
        const membership =
          actor?.role === 'ADMIN'
            ? null
            : await tx.sessionMember.findUnique({
                where: { userId_sessionId: { userId: actorId, sessionId: id } },
              });
        if (
          !actor ||
          actor.role === 'PLAYER' ||
          (actor.role !== 'ADMIN' && membership?.role !== 'OWNER')
        )
          throw new RenamePermissionError();
        const current = await tx.session.findUniqueOrThrow({ where: { id } });
        if (current.name === name)
          return Object.keys(settings).length
            ? tx.session.update({ where: { id }, data: settings })
            : current;
        const base = sessionSlug(name);
        let slug = base;
        let suffix = 1;
        while (
          await tx.session.findFirst({ where: { slug, id: { not: id } }, select: { id: true } })
        ) {
          slug = `${base}-${suffix++}`;
        }
        const updated = await tx.session.update({
          where: { id },
          data: { ...settings, name, slug },
        });
        affected = await tx.user.findMany({
          where: { OR: [{ role: 'ADMIN' }, { sessionMembers: { some: { sessionId: id } } }] },
        });
        const synced = await Promise.allSettled(affected.map((user) => resyncUserSftp(user, tx)));
        if (synced.some((result) => result.status === 'rejected' || !result.value))
          throw new RenameSyncError();
        return updated;
      },
      { maxWait: 10_000, timeout: 90_000 },
    );
  } catch (error) {
    // A failed sync or transaction rolls back the DB; restore any mounts already updated.
    const restored = await Promise.allSettled(affected.map((user) => resyncUserSftp(user)));
    if (restored.some((result) => result.status === 'rejected' || !result.value)) {
      console.error('[Session Rename] Some SFTP mounts could not be restored');
    }
    throw error;
  }
}

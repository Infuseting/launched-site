import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { withSessionMember, withSessionOwner, validateInput } from '@/lib/api/middleware';
import { updateSessionSchema } from '@/lib/validations/session.schema';
import { parsePresenceUpdate } from '@/lib/discord-presence';
import { sessionLoaderUpdate } from '@/lib/session-loaders';
import { parseAccessUpdate } from '@/lib/launcher-protocol';
import { accessEntries } from '@/lib/launcher-auth';
import { getSessionPhysicalPath } from '@/lib/sftpgo';
import { resyncUserSftp, resyncAdminSftp } from '@/lib/sftp-credentials';
import { parseSessionName } from '@/lib/session-name';
import { renameSession, RenamePermissionError, RenameSyncError } from '@/lib/session-rename';
import { invalidatePublicSessionsCache } from '@/lib/public-sessions';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return withSessionMember(request, id, async ({ user, member, session }) => {
    const rawBody = await request.json();
    const validated = updateSessionSchema.parse(rawBody);
    const renaming = validated.name !== undefined && validated.name !== session.name;
    if (renaming) {
      const canRename = user.role === 'ADMIN' || member?.role === 'OWNER';
      if (!canRename)
        return NextResponse.json(
          { error: 'Seul le propriétaire ou un administrateur peut renommer cette session.' },
          { status: 403 },
        );
    }
    const name = renaming ? parseSessionName(validated.name) : session.name;

    const loaders = validateInput(() => sessionLoaderUpdate(rawBody));
    const access = validateInput(() => parseAccessUpdate(rawBody));
    const presence = validateInput(() => parsePresenceUpdate(rawBody.discordPresence));

    const appOrigin = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    const links = validated.links?.map((link) => {
      const isDiscord =
        link.url.toLowerCase().includes('discord') || link.name.toLowerCase().includes('discord');
      return {
        name: link.name,
        url: link.url,
        icon:
          link.icon?.trim() || `${appOrigin}/assets/icons/${isDiscord ? 'discord' : 'website'}.svg`,
      };
    });

    const data: Prisma.SessionUpdateInput = {
      // Nested writes commit settings, access entries and links together.
      ...(links ? { links: { deleteMany: {}, create: links } } : {}),
      ...(validated.minecraft ? { minecraft: validated.minecraft } : {}),
      ...loaders,
      discordPresence: presence === null ? Prisma.DbNull : presence,
      publicAccess: access.publicAccess,
      ...(access.identifiers
        ? {
            access: {
              deleteMany: { identifier: { notIn: access.identifiers } },
              upsert: (await accessEntries(access.identifiers)).map((entry) => ({
                where: { sessionId_identifier: { sessionId: id, identifier: entry.identifier } },
                create: entry,
                update: {},
              })),
            },
          }
        : {}),
      ...(validated.syncDir !== undefined ? { syncDir: validated.syncDir } : {}),
      ...(validated.welcome !== undefined ? { welcome: validated.welcome } : {}),
      ...(validated.jvmArg !== undefined ? { jvmArg: validated.jvmArg } : {}),
      ...(validated.credits !== undefined ? { credits: validated.credits } : {}),
      hostname:
        validated.hostname !== undefined
          ? validated.hostname
            ? validated.hostname.trim()
            : null
          : undefined,
      ...(validated.crack !== undefined ? { crack: Boolean(validated.crack) } : {}),
    };
    try {
      const updated = renaming
        ? await renameSession(id, name, user.id, data)
        : await prisma.session.update({ where: { id }, data });
      invalidatePublicSessionsCache();
      return NextResponse.json({ success: true, session: updated });
    } catch (error) {
      if (error instanceof RenamePermissionError)
        return NextResponse.json({ error: error.message }, { status: 403 });
      if (error instanceof RenameSyncError)
        return NextResponse.json({ error: error.message }, { status: 502 });
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002')
        return NextResponse.json(
          { error: 'Ce lien de session vient d’être utilisé. Réessayez.' },
          { status: 409 },
        );
      throw error;
    }
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return withSessionOwner(request, id, async () => {
    // Get all members before deleting to resync their SFTP
    const members = await prisma.sessionMember.findMany({
      where: { sessionId: id },
      include: { user: true },
    });

    // Delete session from DB
    await prisma.session.delete({ where: { id } });

    // Clean up physical directory
    const sessionDir = getSessionPhysicalPath(id);
    try {
      await fs.rm(sessionDir, { recursive: true, force: true });
    } catch (err) {
      console.warn(`[Delete Session] Failed to remove folder ${sessionDir}:`, err);
    }

    // Resync SFTP for each impacted member
    await Promise.all([...members.map((m) => resyncUserSftp(m.user)), resyncAdminSftp()]);
    invalidatePublicSessionsCache();

    return NextResponse.json({ success: true });
  });
}

import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/api/middleware';
import { PRIVATE_SESSION_HEADERS } from '@/lib/http-headers';
import { ensureUserSftpCredentials, resyncAdminSftp, resyncUserSftp } from '@/lib/sftp-credentials';
import {
  deleteSftpFolder,
  deleteSftpUser,
  getSessionPhysicalPath,
  isSftpConfigured,
} from '@/lib/sftpgo';
import { invalidatePublicSessionsCache } from '@/lib/public-sessions';

export const dynamic = 'force-dynamic';

class OwnedSessionsConflictError extends Error {
  ownedSessions: {
    id: string;
    name: string;
    slug: string;
    collaboratorsCount: number;
  }[];

  constructor(
    ownedSessions: {
      id: string;
      name: string;
      slug: string;
      collaboratorsCount: number;
    }[],
  ) {
    super(
      'Vous possédez encore des sessions actives. Transférez-les ou confirmez leur suppression.',
    );
    this.ownedSessions = ownedSessions;
  }
}

export async function GET(request: Request) {
  return withAuth(request, async (initialUser) => {
    const { searchParams } = new URL(request.url);
    if (searchParams.get('summary') === '1') {
      return NextResponse.json(
        {
          user: {
            id: initialUser.id,
            username: initialUser.username,
            avatar: initialUser.avatar,
            role: initialUser.role,
          },
        },
        { headers: PRIVATE_SESSION_HEADERS },
      );
    }

    const { user, plainPassword } = await ensureUserSftpCredentials(initialUser);
    if (user.role === 'ADMIN' && isSftpConfigured() && !(await resyncUserSftp(user))) {
      return NextResponse.json(
        { error: 'Les accès SFTP administrateur ne peuvent pas être synchronisés. Réessayez.' },
        { status: 502, headers: PRIVATE_SESSION_HEADERS },
      );
    }

    const [ownedCount, accessibleSessions] = await Promise.all([
      prisma.sessionMember.count({
        where: { userId: user.id, role: 'OWNER' },
      }),
      prisma.session.findMany({
        where: user.role === 'ADMIN' ? {} : { members: { some: { userId: user.id } } },
        include: {
          links: true,
          access: true,
          members: {
            include: {
              user: {
                select: { id: true, discordId: true, username: true, avatar: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const discordIds = [
      ...new Set(
        accessibleSessions.flatMap((session) =>
          session.access.flatMap((entry) => (entry.discordId ? [entry.discordId] : [])),
        ),
      ),
    ];
    const players = discordIds.length
      ? await prisma.user.findMany({
          where: { discordId: { in: discordIds } },
          select: { discordId: true, username: true, avatar: true },
        })
      : [];
    const playersById = new Map(players.map((player) => [player.discordId, player]));
    const sessions = accessibleSessions.map((session) => ({
      ...session,
      access: session.access.map((entry) => ({
        ...entry,
        user: entry.discordId ? (playersById.get(entry.discordId) ?? null) : null,
      })),
      myRole:
        user.role === 'ADMIN'
          ? 'ADMIN'
          : session.members.find((member) => member.userId === user.id)?.role,
    }));

    const hasSessions = accessibleSessions.length > 0 || user.role === 'ADMIN';

    return NextResponse.json(
      {
        user: {
          id: user.id,
          username: user.username,
          avatar: user.avatar,
          role: user.role,
          sessionLimit: user.sessionLimit,
          ownedSessionsCount: ownedCount,
          accessibleSessionsCount: sessions.length,
          diskQuotaBytes: Number(user.diskQuotaBytes),
          sftp: hasSessions
            ? {
                host: process.env.SFTPGO_SFTP_HOST || 'localhost',
                port: process.env.SFTPGO_SFTP_PORT || '2022',
                username: user.sftpUsername,
                password: plainPassword,
              }
            : null,
        },
        sessions,
      },
      { headers: PRIVATE_SESSION_HEADERS },
    );
  });
}

export async function DELETE(request: Request) {
  return withAuth(request, async (user) => {
    let body: { confirmUsername?: unknown; ownedSessionsPolicy?: unknown } = {};
    const rawText = await request.text();
    if (rawText.trim()) {
      const parsed: unknown = JSON.parse(rawText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return NextResponse.json({ error: 'Corps JSON invalide' }, { status: 400 });
      }
      body = parsed as { confirmUsername?: unknown; ownedSessionsPolicy?: unknown };
    }

    if (typeof body.confirmUsername !== 'string' || body.confirmUsername.trim() !== user.username) {
      return NextResponse.json(
        { error: 'Saisissez votre pseudo Discord exact pour confirmer la suppression.' },
        { status: 400 },
      );
    }

    let ownedSessionIds: string[] = [];
    const impactedCollaborators = new Map<string, Parameters<typeof resyncUserSftp>[0]>();

    try {
      await prisma.$transaction(async (tx) => {
        // Lock the User row inside the transaction to prevent concurrent session creation/transfer TOCTOU.
        if ('$queryRaw' in tx && typeof tx.$queryRaw === 'function') {
          await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${user.id} FOR UPDATE`;
        }

        const ownedMembers = await tx.sessionMember.findMany({
          where: { userId: user.id, role: 'OWNER' },
          include: {
            session: {
              include: {
                members: {
                  include: { user: true },
                },
              },
            },
          },
        });

        if (ownedMembers.length > 0 && body.ownedSessionsPolicy !== 'delete') {
          throw new OwnedSessionsConflictError(
            ownedMembers.map((m) => ({
              id: m.session.id,
              name: m.session.name,
              slug: m.session.slug,
              collaboratorsCount: m.session.members.filter((member) => member.userId !== user.id)
                .length,
            })),
          );
        }

        ownedSessionIds = ownedMembers.map((m) => m.session.id);
        for (const owned of ownedMembers) {
          for (const member of owned.session.members) {
            if (member.userId !== user.id) {
              impactedCollaborators.set(member.userId, member.user);
            }
          }
        }

        if (ownedSessionIds.length > 0) {
          await tx.session.deleteMany({
            where: { id: { in: ownedSessionIds } },
          });
        }

        await tx.sessionAccess.deleteMany({
          where: {
            OR: [{ discordId: user.discordId }, { identifier: user.discordId }],
          },
        });

        await tx.user.delete({
          where: { id: user.id },
        });
      });
    } catch (error) {
      if (error instanceof OwnedSessionsConflictError) {
        return NextResponse.json(
          {
            error: error.message,
            code: 'OWNED_SESSIONS_EXIST',
            ownedSessions: error.ownedSessions,
          },
          { status: 409 },
        );
      }
      throw error;
    }

    if (ownedSessionIds.length > 0) {
      invalidatePublicSessionsCache();
    }

    // Remove SFTP user and detach user folder mounts BEFORE deleting virtual folders in SFTPGo.
    await Promise.all([
      user.sftpUsername
        ? deleteSftpUser(user.sftpUsername).catch(() => false)
        : Promise.resolve(true),
      ...Array.from(impactedCollaborators.values()).map((collab) =>
        resyncUserSftp(collab).catch(() => false),
      ),
      ownedSessionIds.length > 0 ? resyncAdminSftp().catch(() => false) : Promise.resolve(true),
    ]);

    if (ownedSessionIds.length > 0) {
      await Promise.all([
        ...ownedSessionIds.map((sessionId) =>
          fs
            .rm(getSessionPhysicalPath(sessionId), { recursive: true, force: true })
            .catch(() => {}),
        ),
        ...ownedSessionIds.map((sessionId) => deleteSftpFolder(sessionId).catch(() => false)),
      ]);
    }

    const response = NextResponse.json({ success: true }, { headers: PRIVATE_SESSION_HEADERS });
    const { clearSessionCookie } = await import('@/lib/auth');
    await clearSessionCookie(response);
    return response;
  });
}

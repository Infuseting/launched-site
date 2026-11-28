import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/api/middleware';
import { ensureUserSftpCredentials, resyncUserSftp } from '@/lib/sftp-credentials';
import { isSftpConfigured } from '@/lib/sftpgo';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  return withAuth(request, async (initialUser) => {
    const { searchParams } = new URL(request.url);
    if (searchParams.get('summary') === '1') {
      return NextResponse.json({
        user: {
          id: initialUser.id,
          username: initialUser.username,
          avatar: initialUser.avatar,
          role: initialUser.role,
        },
      });
    }

    const { user, plainPassword } = await ensureUserSftpCredentials(initialUser);
    if (user.role === 'ADMIN' && isSftpConfigured() && !(await resyncUserSftp(user))) {
      return NextResponse.json(
        { error: 'Les accès SFTP administrateur ne peuvent pas être synchronisés. Réessayez.' },
        { status: 502 },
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

    return NextResponse.json({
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
    });
  });
}

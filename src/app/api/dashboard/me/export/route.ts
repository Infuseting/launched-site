import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/api/middleware';
import { PRIVATE_SESSION_HEADERS } from '@/lib/http-headers';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  return withAuth(request, async (user) => {
    const [memberships, whitelistedEntries, launcherTokens] = await Promise.all([
      prisma.sessionMember.findMany({
        where: { userId: user.id },
        include: {
          session: {
            include: {
              links: { select: { name: true, url: true, icon: true } },
              access: { select: { identifier: true, discordId: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.sessionAccess.findMany({
        where: { discordId: user.discordId },
        include: {
          session: { select: { slug: true, name: true } },
        },
      }),
      prisma.launcherToken.findMany({
        where: { userId: user.id, expiresAt: { gt: new Date() } },
        select: { id: true, createdAt: true, expiresAt: true },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        id: user.id,
        discordId: user.discordId,
        username: user.username,
        avatar: user.avatar,
        role: user.role,
        sessionLimit: user.sessionLimit,
        diskQuotaBytes: Number(user.diskQuotaBytes),
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      sftp: {
        username: user.sftpUsername,
      },
      sessions: memberships.map((membership) => ({
        role: membership.role,
        joinedAt: membership.createdAt,
        session: {
          slug: membership.session.slug,
          name: membership.session.name,
          minecraft: membership.session.minecraft,
          forge: membership.session.forge,
          fabric: membership.session.fabric,
          neoforge: membership.session.neoforge,
          quilt: membership.session.quilt,
          syncDir: membership.session.syncDir,
          welcome: membership.session.welcome,
          jvmArg: membership.session.jvmArg,
          credits: membership.session.credits,
          hostname: membership.session.hostname,
          crack: membership.session.crack,
          publicAccess: membership.session.publicAccess,
          showInLauncher: membership.session.showInLauncher,
          discordPresence: membership.session.discordPresence,
          links: membership.session.links,
          // Only session owners or global admins receive player allowlists.
          ...(membership.role === 'OWNER' || user.role === 'ADMIN'
            ? { access: membership.session.access }
            : {}),
        },
      })),
      whitelistedSessions: whitelistedEntries.map((entry) => ({
        identifier: entry.identifier,
        sessionSlug: entry.session.slug,
        sessionName: entry.session.name,
      })),
      launcherTokens: launcherTokens.map((token) => ({
        id: token.id,
        createdAt: token.createdAt,
        expiresAt: token.expiresAt,
      })),
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="launched-export-${user.discordId}.json"`,
        ...PRIVATE_SESSION_HEADERS,
      },
    });
  });
}

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/api/middleware';
import { PRIVATE_SESSION_HEADERS } from '@/lib/http-headers';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  return withAuth(request, async (user) => {
    const tokens = await prisma.launcherToken.findMany({
      where: { userId: user.id, expiresAt: { gt: new Date() } },
      select: { id: true, createdAt: true, expiresAt: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ tokens }, { headers: PRIVATE_SESSION_HEADERS });
  });
}

export async function DELETE(request: Request) {
  return withAuth(request, async (user) => {
    const result = await prisma.launcherToken.deleteMany({
      where: { userId: user.id },
    });

    return NextResponse.json(
      { success: true, revokedCount: result.count },
      { headers: PRIVATE_SESSION_HEADERS },
    );
  });
}

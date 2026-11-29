import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/api/middleware';
import { PRIVATE_SESSION_HEADERS } from '@/lib/http-headers';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return withAuth(request, async (user) => {
    if (!UUID_RE.test(id)) {
      return NextResponse.json({ error: 'Identifiant de jeton invalide' }, { status: 400 });
    }

    const result = await prisma.launcherToken.deleteMany({
      where: { id, userId: user.id },
    });

    if (result.count === 0) {
      return NextResponse.json({ error: 'Session launcher introuvable' }, { status: 404 });
    }

    return NextResponse.json({ success: true }, { headers: PRIVATE_SESSION_HEADERS });
  });
}

import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { PRIVATE_SESSION_HEADERS } from '@/lib/http-headers';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  let user;
  try {
    user = await getCurrentUser(request);
  } catch (err) {
    if (err instanceof Error && err.name === 'AuthenticationStorageError') {
      return NextResponse.json(
        { error: 'La recherche est indisponible. Réessayez dans un instant.' },
        { status: 503, headers: PRIVATE_SESSION_HEADERS },
      );
    }
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: PRIVATE_SESSION_HEADERS },
    );
  }

  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: PRIVATE_SESSION_HEADERS },
    );
  }

  if (user.role === 'PLAYER') {
    return NextResponse.json(
      { error: 'Accès réservé aux créateurs.' },
      { status: 403, headers: PRIVATE_SESSION_HEADERS },
    );
  }

  if (user.role === 'CREATOR' && user.sessionLimit === 0) {
    try {
      const membershipCount = await prisma.sessionMember.count({ where: { userId: user.id } });
      if (membershipCount === 0) {
        return NextResponse.json(
          { error: 'Accès réservé aux créateurs ou collaborateurs actifs.' },
          { status: 403, headers: PRIVATE_SESSION_HEADERS },
        );
      }
    } catch {
      return NextResponse.json(
        { error: 'La recherche est indisponible. Réessayez dans un instant.' },
        { status: 503, headers: PRIVATE_SESSION_HEADERS },
      );
    }
  }

  const query = (new URL(request.url).searchParams.get('q') ?? '').trim().replace(/^@/, '');
  if (query.length < 3) {
    return NextResponse.json({ users: [], hasMore: false }, { headers: PRIVATE_SESSION_HEADERS });
  }
  if (query.length > 100) {
    return NextResponse.json(
      { error: 'Recherche trop longue.' },
      { status: 400, headers: PRIVATE_SESSION_HEADERS },
    );
  }

  try {
    const users = await prisma.user.findMany({
      where: /^\d{17,20}$/.test(query)
        ? { discordId: query }
        : { username: { contains: query, mode: 'insensitive' } },
      select: { discordId: true, username: true, avatar: true },
      orderBy: [{ username: 'asc' }, { discordId: 'asc' }],
      take: 21,
    });
    return NextResponse.json(
      { users: users.slice(0, 20), hasMore: users.length > 20 },
      { headers: PRIVATE_SESSION_HEADERS },
    );
  } catch {
    return NextResponse.json(
      { error: 'La recherche est indisponible. Réessayez dans un instant.' },
      { status: 503, headers: PRIVATE_SESSION_HEADERS },
    );
  }
}

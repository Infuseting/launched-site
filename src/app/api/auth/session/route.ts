import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { PRIVATE_SESSION_HEADERS } from '@/lib/http-headers';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { status: 200, headers: PRIVATE_SESSION_HEADERS },
      );
    }

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: user.id,
          username: user.username,
          avatar: user.avatar,
          role: user.role,
        },
      },
      { status: 200, headers: PRIVATE_SESSION_HEADERS },
    );
  } catch {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 200, headers: PRIVATE_SESSION_HEADERS },
    );
  }
}

import { NextResponse } from 'next/server';
import { parseSessionName } from '@/lib/session-name';
import { withSessionOwner } from '@/lib/api/middleware';
import { renameSession, RenameSyncError, RenamePermissionError } from '@/lib/session-rename';
import { invalidatePublicSessionsCache } from '@/lib/public-sessions';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withSessionOwner(request, id, async ({ user }) => {
    const body = await request.json();
    const name = parseSessionName(body?.name);
    try {
      const session = await renameSession(id, name, user.id);
      invalidatePublicSessionsCache();
      return NextResponse.json({ success: true, session });
    } catch (error) {
      if (error instanceof RenamePermissionError)
        return NextResponse.json({ error: error.message }, { status: 403 });
      if (error instanceof RenameSyncError)
        return NextResponse.json({ error: error.message }, { status: 502 });
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
        return NextResponse.json(
          { error: 'Ce lien de session vient d’être utilisé. Réessayez.' },
          { status: 409 },
        );
      }
      throw error;
    }
  });
}

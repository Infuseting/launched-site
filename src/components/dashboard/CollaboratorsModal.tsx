import { DashboardModal, DashboardModalHeader } from './DashboardModal';
import Image from 'next/image';
import React from 'react';
import { ArrowRightLeft } from 'lucide-react';
import {
  DiscordUserSelect,
  type DiscordAccessUser,
  type SearchResult,
} from '@/components/discord-user-select';
import { Button } from '@/components/ui/button';
import type { SessionData } from '@/types/dashboard';

interface CollaboratorsModalProps {
  session: SessionData | null;
  collabUsers: DiscordAccessUser[];
  searchUsers: (query: string, signal: AbortSignal) => Promise<SearchResult>;
  collabError: string | null;
  transferUserId: string;
  onCollaboratorChange: (users: DiscordAccessUser[]) => void;
  onTransferUserIdChange: (userId: string) => void;
  onAddCollaborator: (e: React.FormEvent) => Promise<void>;
  onRemoveCollaborator: (userId: string) => Promise<void>;
  onTransferOwnership: () => Promise<void>;
  onClose: () => void;
}

export const CollaboratorsModal: React.FC<CollaboratorsModalProps> = ({
  session,
  collabUsers,
  searchUsers,
  collabError,
  transferUserId,
  onCollaboratorChange,
  onTransferUserIdChange,
  onAddCollaborator,
  onRemoveCollaborator,
  onTransferOwnership,
  onClose,
}) => {
  if (!session) return null;
  const eligibleMembers = session.members.filter((member) => member.role === 'COLLABORATOR');
  const memberOption = ({ user }: (typeof session.members)[number]): DiscordAccessUser => ({
    identifier: user.discordId,
    discordId: user.discordId,
    username: user.username,
    avatar: user.avatar,
  });
  const transferMember = eligibleMembers.find((member) => member.user.id === transferUserId);

  return (
    <DashboardModal
      open={Boolean(session)}
      onClose={onClose}
      className="bg-zinc-950 border border-white/10 rounded-xl max-w-md w-full max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 space-y-5 text-xs"
    >
      <DashboardModalHeader title={`Collaborateurs : ${session.name}`} onClose={onClose} />

      <form onSubmit={onAddCollaborator} className="space-y-2">
        <DiscordUserSelect
          fieldLabel="Ajouter un collaborateur"
          description="Recherchez un pseudo ou un ID Discord (3 caractères minimum), puis sélectionnez un compte déjà connecté au site. Il aura accès aux réglages et aux fichiers SFTP."
          value={collabUsers}
          onChange={onCollaboratorChange}
          maxSelected={1}
          allowUnknownIds={false}
          searchUsers={async (query, signal) => {
            const result = await searchUsers(query, signal);
            const existingIds = new Set(session.members.map((member) => member.user.discordId));
            return {
              ...result,
              users: result.users.filter((user) => !existingIds.has(user.discordId)),
            };
          }}
        />
        <Button type="submit" className="min-h-11" disabled={!collabUsers[0]?.discordId}>
          Ajouter
        </Button>
        {collabError && (
          <p role="alert" className="text-red-400">
            {collabError}
          </p>
        )}
      </form>

      <div className="space-y-2">
        <p className="block text-zinc-400 font-medium">Membres ({session.members.length})</p>
        <div className="divide-y divide-white/5 border border-white/10 rounded-lg overflow-hidden bg-white/[0.02]">
          {session.members.map((m) => (
            <div key={m.user.id} className="p-3 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                {m.user.avatar && (
                  <Image
                    src={m.user.avatar}
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="w-6 h-6 rounded-full"
                  />
                )}
                <div className="min-w-0">
                  <div className="break-words font-semibold text-white">{m.user.username}</div>
                  <div className="text-[10px] text-zinc-500">
                    {m.role === 'OWNER' ? 'Propriétaire' : 'Collaborateur (accès SFTP)'}
                  </div>
                </div>
              </div>

              {m.role !== 'OWNER' && (
                <button
                  type="button"
                  onClick={() => void onRemoveCollaborator(m.user.id)}
                  className="text-[11px] text-zinc-500 hover:text-red-400 cursor-pointer"
                >
                  Retirer
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Transfer of Ownership */}
      <div className="border-t border-white/10 pt-4 space-y-2">
        <div className="font-semibold text-zinc-300 flex items-center gap-1.5">
          <ArrowRightLeft className="w-3.5 h-3.5" />
          <span>Transférer la possession</span>
        </div>
        <p className="text-[11px] text-zinc-500">
          La session sera décomptée du quota du destinataire.
          {session.myRole !== 'ADMIN' ? ' Vous deviendrez collaborateur.' : ''}
        </p>
        {eligibleMembers.length ? (
          <div className="space-y-3">
            <DiscordUserSelect
              key={eligibleMembers.map((member) => member.user.id).join(',')}
              fieldLabel="Nouveau propriétaire"
              description="Choisissez un collaborateur actuel de la session."
              value={transferMember ? [memberOption(transferMember)] : []}
              onChange={(selected) =>
                onTransferUserIdChange(
                  eligibleMembers.find((member) => member.user.discordId === selected[0]?.discordId)
                    ?.user.id ?? '',
                )
              }
              maxSelected={1}
              allowUnknownIds={false}
              minSearchLength={0}
              searchUsers={async (query) => ({
                users: eligibleMembers
                  .filter(
                    ({ user }) =>
                      user.username.toLowerCase().includes(query.toLowerCase()) ||
                      user.discordId.includes(query),
                  )
                  .map(({ user }) => user),
                hasMore: false,
              })}
            />
            <Button
              type="button"
              variant="secondary"
              className="min-h-11"
              onClick={() => void onTransferOwnership()}
              disabled={!transferMember}
            >
              Transférer
            </Button>
          </div>
        ) : (
          <p className="text-muted-foreground">
            Ajoutez d’abord un collaborateur pour lui transférer la session.
          </p>
        )}
      </div>
    </DashboardModal>
  );
};

export default CollaboratorsModal;

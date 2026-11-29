'use client';

import React from 'react';
import Link from 'next/link';
import { RefreshCw, AlertCircle, Server } from 'lucide-react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { DashboardStatsCard } from '@/components/dashboard/DashboardStatsCard';
import { SftpCredentialsCard } from '@/components/dashboard/SftpCredentialsCard';
import { SessionCard } from '@/components/dashboard/SessionCard';
import { CreateOrEditSessionModal } from '@/components/dashboard/CreateOrEditSessionModal';
import { CollaboratorsModal } from '@/components/dashboard/CollaboratorsModal';
import { SftpPasswordModal } from '@/components/dashboard/SftpPasswordModal';
import { PrivacySecuritySection } from '@/components/dashboard/PrivacySecuritySection';
import { DeleteAccountModal } from '@/components/dashboard/DeleteAccountModal';
import { DISCORD_INVITE_URL } from '@/lib/site';

export default function DashboardPage() {
  const {
    sessionNotice,
    data,
    loading,
    error,
    authError,
    showPassword,
    setShowPassword,
    copiedKey,
    copyToClipboard,
    handleCopyAllSftp,
    passwordModalOpen,
    setPasswordModalOpen,
    newSftpPassword,
    setNewSftpPassword,
    passwordLoading,
    passwordError,
    passwordSuccessToast,
    dismissPasswordToast,
    generateRandomPassword,
    handleUpdatePassword,
    createModalOpen,
    setCreateModalOpen,
    editSession,
    setEditSession,
    collaboratorSession,
    setCollaboratorSession,
    formData,
    sessionSaving,
    sessionError,
    setFormData,
    collabUsers,
    setCollabUsers,
    collabError,
    transferUserId,
    setTransferUserId,
    handleSaveSession,
    handleDeleteSession,
    handleAddCollaborator,
    handleRemoveCollaborator,
    handleTransferOwnership,
    openEdit,
    openCreate,
    tokens,
    tokensLoading,
    revokingTokenId,
    handleRevokeToken,
    handleRevokeAllTokens,
    exportingData,
    handleExportData,
    deleteModalOpen,
    setDeleteModalOpen,
    deletingAccount,
    deleteError,
    ownedSessionsConflict,
    handleDeleteAccount,
    searchUsers,
  } = useDashboardData();

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="flex items-center gap-3 text-zinc-400 text-sm">
          <RefreshCw className="size-4 animate-spin text-blue-500" aria-hidden="true" />
          <span>Chargement de votre espace...</span>
        </div>
      </div>
    );
  }

  if (authError === 'not_in_guild' || authError === 'guild_join_failed') {
    return (
      <main className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="surface-card max-w-md rounded-3xl p-8 space-y-5">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#5865F2]/10 border border-[#5865F2]/25 text-[#5865F2]">
            <svg className="size-7 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold">Connexion Discord interrompue</h1>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Nous n&apos;avons pas pu vous ajouter au serveur Discord officiel de Launched. Réessayez
            dans un instant ou contactez l&apos;équipe sur Discord.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto rounded-full bg-[#5865F2] hover:bg-[#4752C4] px-6 py-2.5 text-sm font-semibold text-white transition"
            >
              Rejoindre le Discord
            </a>
            <a
              href="/api/auth/discord/login"
              className="w-full sm:w-auto rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] px-5 py-2.5 text-sm font-semibold text-zinc-200 transition"
            >
              Réessayer
            </a>
          </div>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center p-6">
        <div className="surface-card max-w-md w-full rounded-3xl p-8 text-center space-y-5">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
            <AlertCircle className="size-6 text-blue-400" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black tracking-tight text-white">Espace Créateur</h1>
            <p className="text-sm leading-relaxed text-zinc-400">
              {error ?? 'Connectez-vous avec Discord pour gérer vos sessions et vos accès SFTP.'}
            </p>
          </div>

          <a
            href="/api/auth/discord/login"
            className="inline-flex w-full min-h-12 items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
          >
            Se connecter avec Discord
          </a>

          <div>
            <Link href="/" className="text-xs text-zinc-400 hover:text-white transition">
              Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const { user, sessions } = data;
  const canCreateSession = user.role === 'ADMIN' || user.ownedSessionsCount < user.sessionLimit;
  const quotaGb = (user.diskQuotaBytes / 1024 ** 3).toFixed(0);
  const ownedSessions = sessions.filter((s) => s.myRole === 'OWNER');

  return (
    <div className="flex flex-1 flex-col">
      <DashboardHeader user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 space-y-8">
        <DashboardStatsCard
          user={user}
          canCreateSession={canCreateSession}
          quotaGb={quotaGb}
          onOpenCreate={openCreate}
        />

        <SftpCredentialsCard
          user={user}
          showPassword={showPassword}
          copiedKey={copiedKey}
          passwordSuccessToast={passwordSuccessToast}
          onCopyAll={handleCopyAllSftp}
          onCopyText={copyToClipboard}
          onToggleShowPassword={() => setShowPassword(!showPassword)}
          onOpenPasswordModal={() => {
            setNewSftpPassword('');
            setPasswordModalOpen(true);
          }}
          onDismissToast={dismissPasswordToast}
        />

        <section className="space-y-4">
          {sessionNotice && (
            <p role="status" className="text-sm text-emerald-300">
              {sessionNotice}
            </p>
          )}
          {sessions.length === 0 ? (
            <div className="surface-card border-dashed rounded-2xl p-12 text-center">
              <Server className="size-8 text-zinc-600 mx-auto mb-3" aria-hidden="true" />
              <p className="text-sm font-semibold text-zinc-200">Aucune session configurée</p>
              <p className="text-xs text-zinc-500 mt-1">
                Créez votre première session pour commencer à synchroniser vos fichiers.
              </p>
              {canCreateSession && (
                <button
                  type="button"
                  onClick={openCreate}
                  className="mt-4 rounded-full bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white transition cursor-pointer"
                >
                  Créer une session
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sessions.map((s) => (
                <SessionCard
                  key={s.id}
                  session={s}
                  onEdit={openEdit}
                  onOpenCollaborators={setCollaboratorSession}
                  onDelete={handleDeleteSession}
                />
              ))}
            </div>
          )}
        </section>

        <PrivacySecuritySection
          tokens={tokens}
          tokensLoading={tokensLoading}
          revokingTokenId={revokingTokenId}
          exportingData={exportingData}
          onRevokeToken={handleRevokeToken}
          onRevokeAllTokens={handleRevokeAllTokens}
          onExportData={handleExportData}
          onOpenDeleteAccount={() => setDeleteModalOpen(true)}
        />
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-zinc-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <span>Espace Créateur Launched · Hébergement UE (Unxwares)</span>
          <div className="flex flex-wrap gap-4">
            <Link href="/mentions-legales" className="hover:text-zinc-300">
              Mentions légales
            </Link>
            <Link href="/confidentialite" className="hover:text-zinc-300">
              Confidentialité
            </Link>
            <Link href="/cgu" className="hover:text-zinc-300">
              CGU
            </Link>
          </div>
        </div>
      </footer>

      <CreateOrEditSessionModal
        isSaving={sessionSaving}
        error={sessionError}
        isOpen={createModalOpen || Boolean(editSession)}
        editSession={editSession}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSaveSession}
        onClose={() => {
          setCreateModalOpen(false);
          setEditSession(null);
        }}
        searchUsers={searchUsers}
      />

      <CollaboratorsModal
        key={collaboratorSession?.id ?? 'closed'}
        searchUsers={searchUsers}
        session={collaboratorSession}
        collabUsers={collabUsers}
        collabError={collabError}
        transferUserId={transferUserId}
        onCollaboratorChange={setCollabUsers}
        onTransferUserIdChange={setTransferUserId}
        onAddCollaborator={handleAddCollaborator}
        onRemoveCollaborator={handleRemoveCollaborator}
        onTransferOwnership={handleTransferOwnership}
        onClose={() => setCollaboratorSession(null)}
      />

      <SftpPasswordModal
        isOpen={passwordModalOpen}
        newSftpPassword={newSftpPassword}
        passwordLoading={passwordLoading}
        passwordError={passwordError}
        onPasswordChange={setNewSftpPassword}
        onGenerateRandom={generateRandomPassword}
        onSubmit={handleUpdatePassword}
        onClose={() => setPasswordModalOpen(false)}
      />

      <DeleteAccountModal
        key={deleteModalOpen ? 'open' : 'closed'}
        isOpen={deleteModalOpen}
        username={user.username}
        ownedSessions={ownedSessions}
        conflictSessions={ownedSessionsConflict}
        deleting={deletingAccount}
        error={deleteError}
        onConfirm={handleDeleteAccount}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}

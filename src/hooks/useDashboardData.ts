import { authFetch, clearStoredToken, consumeTokenFromUrl, errorMessage } from '@/lib/browser-auth';
import { useState, useEffect, useCallback, useRef } from 'react';
import { presenceFormValue } from '@/components/session-discord-presence';
import type { DiscordAccessUser } from '@/components/discord-user-select';
import type { SessionPresence } from '@/lib/discord-presence';
import type {
  DashboardFormData,
  DashboardUser,
  LauncherTokenInfo,
  OwnedSessionSummary,
  SessionData,
} from '@/types/dashboard';
import { parseSessionName } from '@/lib/session-name';
import { resolveLoader } from '@/lib/public-sessions';
import { useAppDialogs } from '@/components/AppDialogProvider';

export function useDashboardData() {
  const { showMessage, confirmAction } = useAppDialogs();
  const [data, setData] = useState<{ user: DashboardUser; sessions: SessionData[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // SFTP state
  const [showPassword, setShowPassword] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [newSftpPassword, setNewSftpPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccessToast, setPasswordSuccessToast] = useState<string | null>(null);

  const [sessionSaving, setSessionSaving] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const saveInFlight = useRef(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editSession, setEditSession] = useState<SessionData | null>(null);
  const [collaboratorSession, setCollaboratorSession] = useState<SessionData | null>(null);
  // Form states
  const [formData, setFormData] = useState<DashboardFormData>({
    name: '',
    minecraft: '1.20.1',
    loaderType: 'fabric',
    loaderVersion: '0.16.9',
    syncDir: 'mods,resourcepacks,shaderpacks',
    welcome: '',
    jvmArg: '-Xmx4G',
    credits: '',
    hostname: '',
    crack: false,
    publicAccess: true,
    discordPresence: presenceFormValue(),
    allowedDiscordUsers: [],
    links: [{ name: 'Discord', url: '', icon: '' }],
  });

  const [collabUsers, setCollabUsers] = useState<DiscordAccessUser[]>([]);
  const [collabError, setCollabError] = useState<string | null>(null);
  const [transferUserId, setTransferUserId] = useState('');

  // RGPD & Launcher tokens state
  const [tokens, setTokens] = useState<LauncherTokenInfo[]>([]);
  const [tokensLoading, setTokensLoading] = useState(false);
  const [revokingTokenId, setRevokingTokenId] = useState<string | null>(null);
  const [exportingData, setExportingData] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [ownedSessionsConflict, setOwnedSessionsConflict] = useState<OwnedSessionSummary[] | null>(
    null,
  );

  const fetchTokens = useCallback(async (signal?: AbortSignal) => {
    setTokensLoading(true);
    try {
      const response = await authFetch('/api/dashboard/me/tokens', { signal });
      if (signal?.aborted) return;
      if (response.ok) {
        const json = await response.json();
        if (!signal?.aborted && Array.isArray(json.tokens)) {
          setTokens(json.tokens);
        }
      }
    } catch {
      // Non-fatal; section shows empty or previous state cleanly.
    } finally {
      if (!signal?.aborted) setTokensLoading(false);
    }
  }, []);

  const fetchDashboardData = useCallback(
    (signal?: AbortSignal) =>
      authFetch('/api/dashboard/me', { headers: { Accept: 'application/json' }, signal })
        .then(async (response) => {
          if (signal?.aborted) return;
          setError(null);
          setAuthError(new URLSearchParams(window.location.search).get('error'));
          if (response.status === 401) {
            setData(null);
            setTokens([]);
            return;
          }
          if (!response.ok) throw new Error('Erreur lors du chargement');
          const json = await response.json();
          if (!signal?.aborted) {
            setData(json);
            void fetchTokens(signal);
          }
        })
        .catch((error: unknown) => {
          if (!signal?.aborted)
            setError(errorMessage(error, 'Impossible de charger le tableau de bord'));
        })
        .finally(() => {
          if (!signal?.aborted) setLoading(false);
        }),
    [fetchTokens],
  );

  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    consumeTokenFromUrl();
    const controller = new AbortController();
    void fetchDashboardData(controller.signal);
    return () => {
      controller.abort();
      if (copyTimer.current) clearTimeout(copyTimer.current);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [fetchDashboardData]);

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      await showMessage(
        'Vous pouvez sélectionner et copier le texte manuellement.',
        'Copie indisponible',
      );
    }
  };

  const handleCopyAllSftp = () => {
    if (!data?.user.sftp) return;
    const { sftp } = data.user;
    const fullText = `Hôte: ${sftp.host}\nPort: ${sftp.port}\nUtilisateur: ${sftp.username}\nMot de passe: ${sftp.password}`;
    copyToClipboard(fullText, 'all');
  };

  const generateRandomPassword = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let result = '';
    const randomValues = new Uint32Array(16);
    if (window.crypto) {
      window.crypto.getRandomValues(randomValues);
      for (let i = 0; i < 16; i++) {
        result += chars[randomValues[i] % chars.length];
      }
    } else {
      setPasswordError(
        'La génération sécurisée est indisponible. Saisissez un mot de passe ou demandez une génération au serveur.',
      );
      return;
    }
    setNewSftpPassword(result);
  };

  const handleUpdatePassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setPasswordLoading(true);
    setPasswordError(null);
    try {
      const payload: { password?: string } = {};
      if (newSftpPassword.trim()) {
        if (newSftpPassword.trim().length < 6) {
          setPasswordError('Le mot de passe doit comporter au moins 6 caractères');
          setPasswordLoading(false);
          return;
        }
        payload.password = newSftpPassword.trim();
      }

      const res = await authFetch('/api/dashboard/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Erreur lors de la mise à jour du mot de passe');
      }

      setData((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          user: {
            ...prev.user,
            sftp: prev.user.sftp
              ? { ...prev.user.sftp, password: json.password || json.sftpPassword }
              : null,
          },
        };
      });

      setShowPassword(true);
      let copied = false;
      try {
        await navigator.clipboard.writeText(json.password || json.sftpPassword);
        copied = true;
      } catch {
        // Saving succeeded even when clipboard access is denied.
      }
      setPasswordModalOpen(false);
      setNewSftpPassword('');
      setPasswordSuccessToast(
        copied
          ? 'Mot de passe SFTP mis à jour et copié dans le presse-papier !'
          : 'Mot de passe SFTP mis à jour. La copie est indisponible.',
      );
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setPasswordSuccessToast(null), 5000);
    } catch (err) {
      setPasswordError(errorMessage(err, 'Impossible de mettre à jour le mot de passe'));
    } finally {
      setPasswordLoading(false);
    }
  };

  const mutate = async (
    url: string,
    options: RequestInit,
    onSuccess: () => void,
    onError: (message: string) => void | Promise<void> = (message) =>
      showMessage(message, 'Action impossible'),
  ) => {
    try {
      const response = await authFetch(url, options);
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Impossible de terminer cette opération');
      await fetchDashboardData();
      onSuccess();
    } catch (error) {
      await onError(errorMessage(error, 'Le serveur est indisponible. Réessayez.'));
    }
  };

  const handleSaveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saveInFlight.current) return;
    setSessionError(null);
    let name: string;
    try {
      name = parseSessionName(formData.name);
    } catch (error) {
      setSessionError(errorMessage(error, 'Nom de session invalide'));
      return;
    }
    const renamed = Boolean(editSession && name !== editSession.name);
    saveInFlight.current = true;
    setSessionSaving(true);
    setSessionError(null);
    const { mode, config } = formData.discordPresence;
    const discordPresence: SessionPresence | null = mode === 'custom' ? { mode, config } : null;
    const payload = {
      name,
      minecraft: formData.minecraft,
      forge: formData.loaderType === 'forge' ? formData.loaderVersion : null,
      fabric: formData.loaderType === 'fabric' ? formData.loaderVersion : null,
      neoforge: formData.loaderType === 'neoforge' ? formData.loaderVersion : null,
      syncDir: formData.syncDir,
      welcome: formData.welcome,
      jvmArg: formData.jvmArg,
      credits: formData.credits,
      hostname: formData.hostname || undefined,
      crack: formData.crack,
      publicAccess: formData.publicAccess,
      discordPresence,
      allowedDiscordUsers: formData.allowedDiscordUsers.map((u) => u.identifier),
      links: formData.links.filter((l) => l.name && l.url),
    };

    await mutate(
      editSession ? `/api/dashboard/sessions/${editSession.id}` : '/api/dashboard/sessions',
      {
        method: editSession ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      () => {
        setEditSession(null);
        setCreateModalOpen(false);
        if (renamed)
          setSessionNotice(
            `Session renommée en « ${name} ». Le lien et le chemin SFTP ont été mis à jour.`,
          );
      },
      setSessionError,
    );
    saveInFlight.current = false;
    setSessionSaving(false);
  };

  const handleDeleteSession = async (session: SessionData) => {
    if (
      !(await confirmAction({
        title: 'Supprimer la session',
        message: `Supprimer la session « ${session.name} » et tous ses fichiers ? Cette action est irréversible.`,
        confirmLabel: 'Supprimer',
        destructive: true,
      }))
    )
      return;
    await mutate(`/api/dashboard/sessions/${session.id}`, { method: 'DELETE' }, () => {});
  };

  const handleAddCollaborator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collaboratorSession || !collabUsers[0]?.discordId) return;
    setCollabError(null);
    await mutate(
      `/api/dashboard/sessions/${collaboratorSession.id}/collaborators`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ discordId: collabUsers[0].discordId }),
      },
      () => setCollabUsers([]),
      setCollabError,
    );
  };

  const handleRemoveCollaborator = async (userId: string) => {
    if (
      !collaboratorSession ||
      !(await confirmAction({
        title: 'Retirer le collaborateur',
        message: 'Ce membre perdra son accès aux réglages et aux fichiers SFTP de la session.',
        confirmLabel: 'Retirer',
        destructive: true,
      }))
    )
      return;
    await mutate(
      `/api/dashboard/sessions/${collaboratorSession.id}/collaborators?userId=${encodeURIComponent(userId)}`,
      { method: 'DELETE' },
      () => {},
      setCollabError,
    );
  };

  const handleTransferOwnership = async () => {
    if (!collaboratorSession || !transferUserId) return;
    if (
      !(await confirmAction({
        title: 'Transférer la session',
        message:
          collaboratorSession.myRole === 'ADMIN'
            ? 'Transférer la possession de cette session au membre sélectionné ?'
            : 'Transférer la possession de cette session ? Vous deviendrez collaborateur.',
        confirmLabel: 'Transférer',
      }))
    )
      return;
    await mutate(
      `/api/dashboard/sessions/${collaboratorSession.id}/transfer`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newOwnerId: transferUserId }),
      },
      () => setCollaboratorSession(null),
      setCollabError,
    );
  };

  const openEdit = (s: SessionData) => {
    setSessionError(null);
    const resolved = resolveLoader(s);
    const loader = resolved.loader;
    const version = resolved.loaderVersion ?? '';

    setFormData({
      name: s.name,
      minecraft: s.minecraft,
      loaderType: loader,
      loaderVersion: version,
      syncDir: s.syncDir,
      welcome: s.welcome,
      jvmArg: s.jvmArg,
      credits: s.credits,
      hostname: s.hostname || '',
      crack: s.crack,
      publicAccess: s.publicAccess ?? true,
      discordPresence: presenceFormValue(s.discordPresence),
      allowedDiscordUsers: (s.access ?? []).map((entry) => ({
        identifier: entry.identifier,
        discordId: entry.discordId,
        username:
          entry.user?.username ?? (/^\d{17,20}$/.test(entry.identifier) ? null : entry.identifier),
        avatar: entry.user?.avatar ?? null,
      })),
      links: s.links.length > 0 ? s.links : [{ name: 'Discord', url: '', icon: '' }],
    });
    setEditSession(s);
  };

  const openCreate = () => {
    setSessionError(null);
    if (!data) return;
    setFormData({
      name: '',
      minecraft: '1.20.1',
      loaderType: 'fabric',
      loaderVersion: '0.16.9',
      syncDir: 'mods,resourcepacks,shaderpacks',
      welcome: '',
      jvmArg: '-Xmx4G',
      credits: `Created by ${data.user.username}`,
      hostname: '',
      crack: false,
      publicAccess: true,
      discordPresence: presenceFormValue(),
      allowedDiscordUsers: [],
      links: [{ name: 'Discord', url: '', icon: '' }],
    });
    setCreateModalOpen(true);
  };

  const handleRevokeToken = async (tokenId: string) => {
    if (
      !(await confirmAction({
        title: 'Révoquer cet appareil',
        message:
          'Le launcher connecté avec ce jeton devra se reconnecter avec Discord lors de son prochain démarrage.',
        confirmLabel: 'Révoquer',
        destructive: true,
      }))
    ) {
      return;
    }

    setRevokingTokenId(tokenId);
    try {
      const response = await authFetch(`/api/dashboard/me/tokens/${encodeURIComponent(tokenId)}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const json = await response.json().catch(() => ({}));
        throw new Error(json.error || 'Impossible de révoquer cet appareil');
      }
      setTokens((prev) => prev.filter((item) => item.id !== tokenId));
    } catch (err) {
      await showMessage(errorMessage(err, 'Action impossible'), 'Révocation impossible');
    } finally {
      setRevokingTokenId(null);
    }
  };

  const handleRevokeAllTokens = async () => {
    if (
      !(await confirmAction({
        title: 'Déconnecter tous les launchers',
        message:
          'Tous les jetons desktop enregistrés seront révoqués immédiatement. Votre session web actuelle reste ouverte.',
        confirmLabel: 'Tout révoquer',
        destructive: true,
      }))
    ) {
      return;
    }

    setRevokingTokenId('all');
    try {
      const response = await authFetch('/api/dashboard/me/tokens', { method: 'DELETE' });
      if (!response.ok) {
        const json = await response.json().catch(() => ({}));
        throw new Error(json.error || 'Impossible de révoquer les jetons');
      }
      setTokens([]);
    } catch (err) {
      await showMessage(errorMessage(err, 'Action impossible'), 'Révocation impossible');
    } finally {
      setRevokingTokenId(null);
    }
  };

  const handleExportData = async () => {
    setExportingData(true);
    try {
      const response = await authFetch('/api/dashboard/me/export');
      if (!response.ok) {
        const json = await response.json().catch(() => ({}));
        throw new Error(json.error || 'Exportation impossible');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `launched-export-${data?.user.username ?? 'compte'}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      await showMessage(errorMessage(err, 'Impossible de télécharger vos données'), 'Export RGPD');
    } finally {
      setExportingData(false);
    }
  };

  const handleDeleteAccount = async ({
    confirmUsername,
    deleteOwnedSessions,
  }: {
    confirmUsername: string;
    deleteOwnedSessions: boolean;
  }) => {
    setDeletingAccount(true);
    setDeleteError(null);
    try {
      const response = await authFetch('/api/dashboard/me', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          confirmUsername,
          ownedSessionsPolicy: deleteOwnedSessions ? 'delete' : 'abort',
        }),
      });
      const json = await response.json().catch(() => ({}));
      if (response.status === 409 && json.code === 'OWNED_SESSIONS_EXIST') {
        setOwnedSessionsConflict(Array.isArray(json.ownedSessions) ? json.ownedSessions : []);
        setDeleteError(json.error || 'Vous possédez encore des sessions.');
        return;
      }
      if (!response.ok) {
        throw new Error(json.error || 'Impossible de supprimer le compte');
      }
      clearStoredToken();
      window.location.assign(new URL('/?deleted=1', window.location.origin).href);
    } catch (err) {
      setDeleteError(errorMessage(err, 'Impossible de supprimer le compte'));
    } finally {
      setDeletingAccount(false);
    }
  };

  return {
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
    dismissPasswordToast: () => setPasswordSuccessToast(null),
    generateRandomPassword,
    handleUpdatePassword,
    createModalOpen,
    setCreateModalOpen,
    editSession,
    setEditSession,
    collaboratorSession:
      data?.sessions.find((session) => session.id === collaboratorSession?.id) ?? null,
    setCollaboratorSession: (session: SessionData | null) => {
      setCollabUsers([]);
      setCollabError(null);
      setTransferUserId('');
      setCollaboratorSession(session);
    },
    formData,
    setFormData,
    sessionSaving,
    sessionError,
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
    setDeleteModalOpen: (open: boolean) => {
      if (!open) {
        setDeleteError(null);
        setOwnedSessionsConflict(null);
      }
      setDeleteModalOpen(open);
    },
    deletingAccount,
    deleteError,
    ownedSessionsConflict,
    handleDeleteAccount,
    searchUsers: async (query: string, signal: AbortSignal) => {
      const res = await authFetch(`/api/dashboard/users?q=${encodeURIComponent(query)}`, {
        signal,
      });
      if (!res.ok) throw new Error('Recherche indisponible');
      return res.json();
    },
  };
}

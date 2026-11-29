'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { Cookie, ShieldCheck, Trash2 } from 'lucide-react';
import { DashboardModal, DashboardModalHeader } from '@/components/dashboard/DashboardModal';
import { Button } from '@/components/ui/button';
import { clearStoredToken } from '@/lib/browser-auth';
import { PUBLIC_ROUTES } from '@/lib/i18n/routes';
import type { Dictionary, Locale } from '@/lib/i18n/types';

const NOTICE_KEY = 'launched_privacy_notice';
const LOCALE_PREF_KEY = 'launched_locale_pref';
const LOCALE_VALUE_KEY = 'launched_locale';
const LEGACY_TOKEN_KEY = 'launched_token';
const STORAGE_EVENT = 'launched:privacy-storage';

interface StorageSnapshot {
  hydrated: boolean;
  noticeDismissed: boolean;
  localePrefEnabled: boolean;
  hasLegacyToken: boolean;
}

const SERVER_SNAPSHOT: StorageSnapshot = {
  hydrated: false,
  noticeDismissed: true,
  localePrefEnabled: false,
  hasLegacyToken: false,
};

let cachedSnapshot: StorageSnapshot | null = null;

function readStorageSnapshot(): StorageSnapshot {
  if (typeof window === 'undefined') return SERVER_SNAPSHOT;
  try {
    const noticeDismissed = window.localStorage.getItem(NOTICE_KEY) === '1';
    const localePrefEnabled =
      window.localStorage.getItem(LOCALE_PREF_KEY) === '1' ||
      window.localStorage.getItem(LOCALE_VALUE_KEY) !== null;
    const hasLegacyToken = window.localStorage.getItem(LEGACY_TOKEN_KEY) !== null;
    if (
      cachedSnapshot &&
      cachedSnapshot.hydrated &&
      cachedSnapshot.noticeDismissed === noticeDismissed &&
      cachedSnapshot.localePrefEnabled === localePrefEnabled &&
      cachedSnapshot.hasLegacyToken === hasLegacyToken
    ) {
      return cachedSnapshot;
    }
    cachedSnapshot = {
      hydrated: true,
      noticeDismissed,
      localePrefEnabled,
      hasLegacyToken,
    };
    return cachedSnapshot;
  } catch {
    return {
      hydrated: true,
      noticeDismissed: false,
      localePrefEnabled: false,
      hasLegacyToken: false,
    };
  }
}

function subscribeStorage(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => {
    cachedSnapshot = null;
    callback();
  };
  window.addEventListener('storage', handler);
  window.addEventListener(STORAGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(STORAGE_EVENT, handler);
  };
}

function notifyStorageChanged() {
  cachedSnapshot = null;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }
}

interface PrivacyContextValue {
  openPreferences: () => void;
  closePreferences: () => void;
  rememberLocaleIfAllowed: (locale: Locale) => void;
}

const PrivacyContext = createContext<PrivacyContextValue | null>(null);

export function usePrivacyPreferences(): PrivacyContextValue {
  const ctx = useContext(PrivacyContext);
  if (!ctx) {
    return {
      openPreferences: () => {},
      closePreferences: () => {},
      rememberLocaleIfAllowed: () => {},
    };
  }
  return ctx;
}

export function PrivacyPreferencesProvider({
  locale,
  copy,
  hideFloatingBanner = false,
  children,
}: {
  locale: Locale;
  copy: Dictionary['privacyNotice'];
  hideFloatingBanner?: boolean;
  children: ReactNode;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const snapshot = useSyncExternalStore(
    subscribeStorage,
    readStorageSnapshot,
    () => SERVER_SNAPSHOT,
  );

  const dismissNotice = useCallback(() => {
    try {
      window.localStorage.setItem(NOTICE_KEY, '1');
    } catch {
      // Storage blocked; banner remains dismissible for the current view.
    }
    notifyStorageChanged();
  }, []);

  const toggleLocalePref = useCallback(
    (enabled: boolean) => {
      try {
        if (enabled) {
          window.localStorage.setItem(LOCALE_PREF_KEY, '1');
          window.localStorage.setItem(LOCALE_VALUE_KEY, locale);
        } else {
          window.localStorage.removeItem(LOCALE_PREF_KEY);
          window.localStorage.removeItem(LOCALE_VALUE_KEY);
        }
      } catch {
        // Ignore storage errors cleanly.
      }
      notifyStorageChanged();
    },
    [locale],
  );

  const rememberLocaleIfAllowed = useCallback((nextLocale: Locale) => {
    try {
      if (window.localStorage.getItem(LOCALE_PREF_KEY) === '1') {
        window.localStorage.setItem(LOCALE_VALUE_KEY, nextLocale);
        notifyStorageChanged();
      }
    } catch {
      // Ignore storage errors cleanly.
    }
  }, []);

  const purgeLegacyToken = useCallback(() => {
    clearStoredToken();
    notifyStorageChanged();
  }, []);

  const value = useMemo<PrivacyContextValue>(
    () => ({
      openPreferences: () => setModalOpen(true),
      closePreferences: () => setModalOpen(false),
      rememberLocaleIfAllowed,
    }),
    [rememberLocaleIfAllowed],
  );

  const privacyHref = PUBLIC_ROUTES.privacy[locale];

  return (
    <PrivacyContext.Provider value={value}>
      {children}

      {!hideFloatingBanner && snapshot.hydrated && !snapshot.noticeDismissed && (
        <aside
          aria-label={copy.title}
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-40 rounded-2xl border border-white/15 bg-[#0a0b10]/95 p-4 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-blue-500/10 border border-blue-500/25 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                  {copy.badge}
                </span>
              </div>
              <p className="text-sm font-semibold text-white">{copy.title}</p>
              <p className="text-xs leading-relaxed text-zinc-400">{copy.body}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button type="button" size="sm" onClick={dismissNotice}>
                  {copy.acceptClose}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    dismissNotice();
                    setModalOpen(true);
                  }}
                >
                  {copy.manage}
                </Button>
                <Link
                  href={privacyHref}
                  className="ml-auto text-xs text-zinc-400 hover:text-white underline-offset-4 hover:underline"
                >
                  {copy.privacyLink}
                </Link>
              </div>
            </div>
          </div>
        </aside>
      )}

      <DashboardModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        className="w-full max-w-lg rounded-2xl border border-white/12 bg-[#0a0b10] p-6 text-white shadow-2xl space-y-5"
      >
        <DashboardModalHeader
          title={copy.modalTitle}
          icon={<Cookie className="size-4 text-blue-400" aria-hidden="true" />}
          onClose={() => setModalOpen(false)}
        />

        <p className="text-xs leading-relaxed text-zinc-400">{copy.modalIntro}</p>

        <div className="space-y-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-white">{copy.essentialTitle}</span>
              <span className="shrink-0 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                {copy.essentialStatus}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-400">{copy.essentialDesc}</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-white">{copy.prefsTitle}</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">{copy.prefsDesc}</p>
              </div>
              <input
                id="privacy-locale-toggle"
                type="checkbox"
                aria-label={copy.prefsToggleLabel}
                checked={snapshot.localePrefEnabled}
                onChange={(e) => toggleLocalePref(e.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-2">
            <p className="text-xs font-semibold text-white">{copy.legacyTitle}</p>
            <p className="text-xs leading-relaxed text-zinc-400">{copy.legacyDesc}</p>
            {snapshot.hasLegacyToken ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={purgeLegacyToken}
                className="mt-1"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                {copy.legacyClear}
              </Button>
            ) : (
              <p className="text-[11px] font-mono text-zinc-500">{copy.legacyNone}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <Link
            href={privacyHref}
            onClick={() => setModalOpen(false)}
            className="text-xs text-blue-400 hover:text-blue-300 hover:underline"
          >
            {copy.privacyLink}
          </Link>
          <Button type="button" onClick={() => setModalOpen(false)}>
            {copy.saveClose}
          </Button>
        </div>
      </DashboardModal>
    </PrivacyContext.Provider>
  );
}

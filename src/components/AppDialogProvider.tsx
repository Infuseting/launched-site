'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import { AlertTriangle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DashboardModal, DashboardModalTitle } from '@/components/dashboard/DashboardModal';
import { createDialogQueue, type DialogOptions } from '@/lib/dialog-queue';

interface AppDialogs {
  showMessage: (message: string, title?: string) => Promise<void>;
  confirmAction: (options: DialogOptions) => Promise<boolean>;
}
const DialogContext = createContext<AppDialogs | null>(null);
const serverSnapshot = () => null;

export function useAppDialogs(): AppDialogs {
  const dialogs = useContext(DialogContext);
  if (!dialogs) throw new Error('AppDialogProvider is required');
  return dialogs;
}

export function AppDialogProvider({ children }: { children: ReactNode }) {
  const [queue] = useState(createDialogQueue);
  const dialog = useSyncExternalStore(queue.subscribe, queue.getSnapshot, serverSnapshot);
  const pathname = usePathname();
  useEffect(() => () => queue.cancelAll(), [pathname, queue]);
  const showMessage = useCallback(
    async (message: string, title = 'Information') => {
      await queue.open({ kind: 'message', title, message, confirmLabel: 'Compris' });
    },
    [queue],
  );
  const confirmAction = useCallback(
    (options: DialogOptions) => queue.open({ ...options, kind: 'confirmation' }),
    [queue],
  );
  const value = useMemo(() => ({ showMessage, confirmAction }), [showMessage, confirmAction]);
  const close = () => {
    if (dialog) queue.resolve(dialog.id, false);
  };

  return (
    <DialogContext.Provider value={value}>
      {children}
      <DashboardModal
        open={Boolean(dialog)}
        onClose={close}
        descriptionId="app-dialog-message"
        className="w-full max-w-md rounded-xl border border-border bg-background p-6 text-foreground"
      >
        <div className="flex items-center gap-3">
          {dialog?.kind === 'confirmation' ? (
            <AlertTriangle aria-hidden="true" className="size-5 shrink-0" />
          ) : (
            <Info aria-hidden="true" className="size-5 shrink-0" />
          )}
          <DashboardModalTitle className="text-lg font-semibold">
            {dialog?.title}
          </DashboardModalTitle>
        </div>
        <p
          id="app-dialog-message"
          className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground"
        >
          {dialog?.message}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {dialog?.kind === 'confirmation' && (
            <Button type="button" variant="outline" className="min-h-11" onClick={close}>
              {dialog.cancelLabel ?? 'Annuler'}
            </Button>
          )}
          <Button
            type="button"
            variant={dialog?.destructive ? 'destructive' : 'default'}
            className="min-h-11"
            onClick={() => {
              if (dialog) queue.resolve(dialog.id, true);
            }}
          >
            {dialog?.confirmLabel ?? 'Continuer'}
          </Button>
        </div>
      </DashboardModal>
    </DialogContext.Provider>
  );
}

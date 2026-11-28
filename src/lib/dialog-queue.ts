export interface DialogOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

export interface AppDialog extends DialogOptions {
  id: number;
  kind: 'message' | 'confirmation';
}

/** Serialize dialogs and ignore stale or duplicate button activations. */
export function createDialogQueue() {
  let nextId = 1;
  const listeners = new Set<() => void>();
  let requests: { dialog: AppDialog; resolve: (accepted: boolean) => void }[] = [];
  const notify = () => listeners.forEach((listener) => listener());
  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => requests[0]?.dialog ?? null,
    open(options: DialogOptions & { kind: AppDialog['kind'] }): Promise<boolean> {
      return new Promise((resolve) => {
        requests.push({ dialog: { ...options, id: nextId++ }, resolve });
        notify();
      });
    },
    resolve(id: number, accepted: boolean) {
      if (requests[0]?.dialog.id !== id) return;
      const request = requests.shift();
      notify();
      request?.resolve(accepted);
    },
    cancelAll() {
      const pending = requests;
      requests = [];
      notify();
      pending.forEach((request) => request.resolve(false));
    },
  };
}

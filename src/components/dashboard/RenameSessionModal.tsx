'use client';

import { CaseSensitive, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from '@/components/ui/field';
import { DashboardModal, DashboardModalTitle } from './DashboardModal';
import type { SessionData } from '@/types/dashboard';

export function RenameSessionModal({
  session,
  name,
  error,
  saving,
  onChange,
  onValidate,
  onSubmit,
  onClose,
}: {
  session: SessionData | null;
  name: string;
  error: string | null;
  saving: boolean;
  onChange: (name: string) => void;
  onValidate: () => void;
  onSubmit: (event: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <DashboardModal
      open={Boolean(session)}
      onClose={onClose}
      className="w-full max-w-md rounded-xl border border-border bg-background p-6"
    >
      <DashboardModalTitle className="text-lg font-semibold">
        Renommer la session
      </DashboardModalTitle>
      <form onSubmit={onSubmit} aria-busy={saving} className="mt-5 flex flex-col gap-5">
        <FieldGroup>
          <Field data-invalid={Boolean(error)} data-disabled={saving}>
            <FieldLabel htmlFor="session-rename-name">Nouveau nom</FieldLabel>
            <Input
              id="session-rename-name"
              value={name}
              onChange={(event) => onChange(event.target.value)}
              onBlur={onValidate}
              required
              maxLength={80}
              disabled={saving}
              aria-invalid={Boolean(error)}
              aria-describedby={`session-rename-description${error ? ' session-rename-error' : ''}`}
            />
            <FieldDescription id="session-rename-description">
              Le nom, le lien web et le chemin SFTP seront mis à jour. Les fichiers et les membres
              sont conservés. Les anciens liens de session devront être remplacés.
            </FieldDescription>
            {error && (
              <FieldError id="session-rename-error" role="alert">
                {error}
              </FieldError>
            )}
          </Field>
        </FieldGroup>
        <div className="flex flex-wrap justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={saving}
            onClick={onClose}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            className="min-h-11"
            disabled={saving || !name.trim() || name.trim() === session?.name}
          >
            {saving ? (
              <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" />
            ) : (
              <CaseSensitive data-icon="inline-start" aria-hidden="true" />
            )}
            {saving ? 'Renommage…' : 'Renommer'}
          </Button>
        </div>
      </form>
    </DashboardModal>
  );
}

import { ValidationError } from '@/lib/validations/validator';

/** Human names must remain usable as a launcher directory on Windows as well as Unix. */
export function parseSessionName(input: unknown): string {
  if (typeof input !== 'string') throw new ValidationError('Le nom de la session est requis');
  const name = input.trim();
  if (
    !name ||
    name.length > 80 ||
    /[<>:"/\\|?*]/u.test(name) ||
    [...name].some((char) => char.charCodeAt(0) < 32) ||
    name.endsWith('.') ||
    /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)
  ) {
    throw new ValidationError(
      'Choisissez un nom de 1 à 80 caractères, sans caractères interdits dans un dossier.',
    );
  }
  return name;
}

export function sessionSlug(name: string): string {
  return (
    name
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'session'
  );
}

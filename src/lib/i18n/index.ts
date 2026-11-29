import { en } from './en';
import { fr } from './fr';
import type { Dictionary, Locale } from './types';

export type { Dictionary, Locale, PublicRouteKey } from './types';

export function getDictionary(locale: Locale): Dictionary {
  return locale === 'en' ? en : fr;
}

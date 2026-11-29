export interface LegalConfig {
  publisherName: string;
  publisherStatus: string;
  publisherDirector: string;
  publisherAddress: string;
  contactEmail: string;
  dpoEmail: string;
  hostName: string;
  hostAddress: string;
  hostUrl: string;
  lastUpdatedFr: string;
  lastUpdatedEn: string;
}

function readEnv(key: string, fallback: string): string {
  const value = process.env[key]?.trim();
  return value ? value : fallback;
}

export function getLegalConfig(): LegalConfig {
  const contactEmail = readEnv('NEXT_PUBLIC_LEGAL_EMAIL', 'infuseting@gmail.com');
  return {
    publisherName: readEnv('LEGAL_PUBLISHER_NAME', 'Infuseting'),
    publisherStatus: readEnv(
      'LEGAL_PUBLISHER_STATUS',
      'Projet logiciel indépendant — open source, licence MIT',
    ),
    publisherDirector: readEnv('LEGAL_PUBLISHER_DIRECTOR', 'Infuseting'),
    publisherAddress: readEnv(
      'LEGAL_PUBLISHER_ADDRESS',
      'France — coordonnées complémentaires disponibles sur demande par e-mail',
    ),
    contactEmail,
    dpoEmail: readEnv('LEGAL_DPO_EMAIL', contactEmail),
    hostName: readEnv('LEGAL_HOST_NAME', 'Unxwares'),
    hostAddress: readEnv(
      'LEGAL_HOST_ADDRESS',
      'Infrastructure hébergée en Union européenne (Unxwares)',
    ),
    hostUrl: readEnv('LEGAL_HOST_URL', 'https://unxwares.com'),
    lastUpdatedFr: '29 novembre 2026',
    lastUpdatedEn: 'November 29, 2026',
  };
}

export const RETENTION_POLICIES = {
  oauthCookiesSeconds: 600,
  launcherCodeSeconds: 60,
  webSessionDays: 30,
  launcherTokenDays: 90,
} as const;

export const SUBPROCESSORS = [
  {
    name: 'Unxwares',
    roleFr: 'Hébergement de l’application web, base de données PostgreSQL et stockage SFTP',
    roleEn: 'Web application hosting, PostgreSQL database and SFTP storage',
    locationFr: 'Union européenne',
    locationEn: 'European Union',
  },
  {
    name: 'Discord Inc.',
    roleFr: 'Authentification OAuth2 (identify, guilds.join) et affichage d’avatar CDN',
    roleEn: 'OAuth2 authentication (identify, guilds.join) and CDN avatar display',
    locationFr: 'États-Unis (Clauses Contractuelles Types / Data Privacy Framework)',
    locationEn: 'United States (Standard Contractual Clauses / Data Privacy Framework)',
  },
  {
    name: 'GitHub Inc.',
    roleFr: 'Distribution des binaires du launcher (requêtes serveur et téléchargements directs)',
    roleEn: 'Launcher binary distribution (server-side metadata & direct downloads)',
    locationFr: 'États-Unis (téléchargement initié uniquement sur clic utilisateur)',
    locationEn: 'United States (download initiated strictly on user click)',
  },
] as const;

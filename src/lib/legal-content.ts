import type { Locale } from './i18n/types';
import { getLegalConfig, RETENTION_POLICIES, SUBPROCESSORS } from './legal';

export type LegalDocumentKey = 'legal' | 'privacy' | 'terms';

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocument {
  title: string;
  subtitle: string;
  updatedLabel: string;
  updatedDate: string;
  sections: LegalSection[];
}

export function getLegalDocument(doc: LegalDocumentKey, locale: Locale): LegalDocument {
  const cfg = getLegalConfig();

  if (doc === 'legal') {
    if (locale === 'en') {
      return {
        title: 'Legal Notice',
        subtitle: 'Mandatory publisher and hosting disclosures under French Law (LCEN) & EU rules.',
        updatedLabel: 'Last updated',
        updatedDate: cfg.lastUpdatedEn,
        sections: [
          {
            id: 'publisher',
            title: '1. Publisher',
            paragraphs: [
              `The website launched.infuseting.fr and the Launched platform are published by ${cfg.publisherName} (${cfg.publisherStatus}).`,
              `Publication director: ${cfg.publisherDirector}.`,
              `Location: ${cfg.publisherAddress}.`,
              `Contact email: ${cfg.contactEmail}.`,
            ],
          },
          {
            id: 'hosting',
            title: '2. Hosting',
            paragraphs: [
              `The application, PostgreSQL database, and SFTP file storage are hosted in the European Union by ${cfg.hostName}.`,
              `Host details: ${cfg.hostAddress} (${cfg.hostUrl}).`,
            ],
          },
          {
            id: 'ip',
            title: '3. Intellectual Property & Open Source',
            paragraphs: [
              'The Launched desktop launcher and portal source code are distributed under the MIT License unless stated otherwise.',
              'Minecraft is a trademark of Mojang AB / Microsoft Corporation. Launched is an independent community tool and is not affiliated with or endorsed by Mojang AB or Microsoft.',
            ],
          },
          {
            id: 'responsibility',
            title: '4. User-Hosted Content',
            paragraphs: [
              'Session creators remain solely responsible for the mods, resource packs, descriptions, and external links they publish on their sessions via Creator Space or SFTP.',
              `To report illegal content or request removal, write to ${cfg.contactEmail}.`,
            ],
          },
        ],
      };
    }

    return {
      title: 'Mentions légales',
      subtitle: 'Informations légales publiées conformément à l’article 6-III de la LCEN.',
      updatedLabel: 'Dernière mise à jour',
      updatedDate: cfg.lastUpdatedFr,
      sections: [
        {
          id: 'editeur',
          title: '1. Éditeur du service',
          paragraphs: [
            `Le site launched.infuseting.fr et le portail associé sont édités par ${cfg.publisherName} (${cfg.publisherStatus}).`,
            `Directeur de la publication : ${cfg.publisherDirector}.`,
            `Localisation : ${cfg.publisherAddress}.`,
            `Adresse e-mail de contact : ${cfg.contactEmail}.`,
          ],
        },
        {
          id: 'hebergeur',
          title: '2. Hébergement',
          paragraphs: [
            `Le site web, la base de données PostgreSQL et le stockage SFTP des sessions sont hébergés en Union européenne par ${cfg.hostName}.`,
            `Informations hébergeur : ${cfg.hostAddress} (${cfg.hostUrl}).`,
          ],
        },
        {
          id: 'propriete',
          title: '3. Propriété intellectuelle & Open Source',
          paragraphs: [
            'Le code source de Launched est publié sous licence MIT, sauf mention contraire sur les bibliothèques tierces.',
            'Minecraft est une marque déposée de Mojang AB / Microsoft Corporation. Launched est un projet communautaire indépendant et n’est ni affilié ni approuvé par Mojang AB ou Microsoft.',
          ],
        },
        {
          id: 'signalement',
          title: '4. Contenus publiés par les créateurs',
          paragraphs: [
            'Chaque créateur de session demeure responsable des fichiers (mods, packs de ressources, visuels) et liens externes mis à disposition via son espace SFTP.',
            `Pour signaler tout contenu manifestement illicite ou demander un retrait, contactez ${cfg.contactEmail}.`,
          ],
        },
      ],
    };
  }

  if (doc === 'privacy') {
    if (locale === 'en') {
      return {
        title: 'Privacy Policy (GDPR)',
        subtitle:
          'How Launched processes personal data in strict compliance with Regulation (EU) 2016/679.',
        updatedLabel: 'Last updated',
        updatedDate: cfg.lastUpdatedEn,
        sections: [
          {
            id: 'controller',
            title: '1. Data Controller',
            paragraphs: [
              `Data controller: ${cfg.publisherName}. Privacy & GDPR inquiries: ${cfg.dpoEmail}.`,
            ],
          },
          {
            id: 'data',
            title: '2. Data Collected & Legal Basis',
            paragraphs: [
              'Public browsing requires no account and sets no advertising or cross-site trackers. Anonymous, aggregated audience and reliability statistics are collected without cookies or persistent identifiers.',
            ],
            bullets: [
              'Discord OAuth2 (identify & guilds.join): Discord ID, username, and avatar hash to authenticate you, enforce private session allowlists, and add your account to the official Launched Discord server (Contract performance / legitimate service operation, Art. 6(1)(b)).',
              'Creator SFTP credentials: generated SFTP username and AES-256-GCM encrypted password managed via SFTPGo when you create or collaborate on sessions.',
              'Launcher sessions: hashed opaque bearer token (SHA-256, never stored in plaintext) when signing in from the desktop launcher.',
              'Microsoft OAuth2 (desktop app only): handled directly between your machine and Microsoft; launched-site never receives or stores your Microsoft tokens.',
              'Anonymous telemetry (website & desktop launcher): daily aggregated counters (OS, CPU architecture, launcher version, RAM tier, Minecraft version, loader, sync/launch success, crash counts, and page/download totals). Daily unique counts are computed in memory using an ephemeral HMAC-SHA256 salt rotated every 24 hours; IP addresses, user-agents, Discord IDs, and client identifiers are never stored. You can disable launcher telemetry anytime in Settings → General.',
            ],
          },
          {
            id: 'cookies',
            title: '3. Cookies & Browser Storage',
            paragraphs: ['Only strictly necessary cookies exempt under ePrivacy rules are used:'],
            bullets: [
              `launched_session (HttpOnly, SameSite=Lax, ${RETENTION_POLICIES.webSessionDays} days): keeps your Creator Space login active.`,
              `oauth_state & oauth_launcher (HttpOnly, SameSite=Lax, ${RETENTION_POLICIES.oauthCookiesSeconds / 60} minutes): anti-CSRF state during Discord OAuth2.`,
              'launched_locale (optional localStorage): only stored if you explicitly allow language memory or switch language.',
            ],
          },
          {
            id: 'processors',
            title: '4. Hosting & Subprocessors',
            paragraphs: ['Personal data is stored in the European Union and processed only with:'],
            bullets: SUBPROCESSORS.map((s) => `${s.name} — ${s.roleEn} (${s.locationEn})`),
          },
          {
            id: 'retention',
            title: '5. Retention Periods',
            paragraphs: [
              `Web session JWT cookies expire after ${RETENTION_POLICIES.webSessionDays} days. Desktop launcher tokens expire after ${RETENTION_POLICIES.launcherTokenDays} days of inactivity. OAuth CSRF cookies expire in 10 minutes and authorization codes in ${RETENTION_POLICIES.launcherCodeSeconds} seconds.`,
              'Account data is retained until you delete your account from Creator Space or request erasure by email.',
            ],
          },
          {
            id: 'rights',
            title: '6. Your GDPR Rights (Art. 15–22)',
            paragraphs: [
              'You may exercise your rights of access, portability, rectification, restriction, and erasure at any time:',
              'Self-service tools in Creator Space (/dashboard): download a full JSON export of your account data, revoke connected launcher devices, or permanently delete your account and associated SFTP access.',
              `You may also contact ${cfg.dpoEmail} or lodge a complaint with your EU supervisory authority (in France: CNIL — cnil.fr).`,
            ],
          },
        ],
      };
    }

    return {
      title: 'Politique de confidentialité (RGPD)',
      subtitle:
        'Transparence complète sur les données traitées par Launched conformément au Règlement (UE) 2016/679.',
      updatedLabel: 'Dernière mise à jour',
      updatedDate: cfg.lastUpdatedFr,
      sections: [
        {
          id: 'responsable',
          title: '1. Responsable du traitement',
          paragraphs: [
            `Responsable du traitement : ${cfg.publisherName}. Contact pour toute demande relative à vos données personnelles : ${cfg.dpoEmail}.`,
          ],
        },
        {
          id: 'donnees',
          title: '2. Données collectées et bases légales',
          paragraphs: [
            'Launched applique le principe de minimisation des données. La navigation sur le site public ne nécessite aucun compte et n’active aucun traceur publicitaire ou inter-sites. Des statistiques anonymes et agrégées sont collectées sans cookie ni identifiant persistant.',
          ],
          bullets: [
            'Connexion Discord OAuth2 (scopes identify et guilds.join) : identifiant Discord, nom d’utilisateur et avatar pour vous authentifier, vérifier l’accès aux sessions privées et vous ajouter au serveur Discord officiel Launched (exécution du service demandé, Art. 6.1.b RGPD).',
            'Accès créateur SFTP : identifiant SFTP généré et mot de passe chiffré en AES-256-GCM pour gérer vos dossiers de session sur SFTPGo.',
            'Jetons du launcher desktop : empreinte SHA-256 du jeton de session (jamais conservé en clair côté serveur) et codes PKCE temporaires.',
            'Compte Microsoft / Minecraft : la connexion Microsoft OAuth2 s’effectue exclusivement dans l’application de bureau entre votre poste et Microsoft ; le site web ne reçoit jamais vos jetons Microsoft.',
            'Statistiques anonymes et agrégées (site web et launcher desktop) : compteurs journaliers sans cookie ni identifiant client (OS, architecture CPU, version du launcher, palier de RAM, version Minecraft, loader, succès/échec de synchronisation, crashs, pages vues et téléchargements). Les utilisateurs uniques par jour sont dédupliqués uniquement en mémoire vive à l’aide d’un sel HMAC-SHA256 éphémère renouvelé toutes les 24 heures : aucune adresse IP, aucun User-Agent, aucun identifiant Discord ni aucun historique individuel n’est conservé. Désactivable à tout moment dans Paramètres → Général du launcher.',
          ],
        },
        {
          id: 'cookies',
          title: '3. Cookies et stockage navigateur',
          paragraphs: [
            'Seuls des cookies techniques strictement nécessaires au fonctionnement du service (exemptés de consentement selon les directives ePrivacy et CNIL) sont utilisés :',
          ],
          bullets: [
            `launched_session (HttpOnly, SameSite=Lax, ${RETENTION_POLICIES.webSessionDays} jours) : maintien de la connexion à l’Espace Créateur.`,
            `oauth_state et oauth_launcher (HttpOnly, SameSite=Lax, ${RETENTION_POLICIES.oauthCookiesSeconds / 60} minutes) : protection anti-CSRF pendant l’authentification Discord.`,
            'launched_locale (localStorage facultatif) : enregistré uniquement pour mémoriser votre choix de langue si vous l’autorisez.',
          ],
        },
        {
          id: 'soustraitants',
          title: '4. Hébergement et destinataires',
          paragraphs: [
            'Vos données applicatives sont hébergées en Union européenne. Les seuls prestataires techniques impliqués sont :',
          ],
          bullets: SUBPROCESSORS.map((s) => `${s.name} — ${s.roleFr} (${s.locationFr})`),
        },
        {
          id: 'conservation',
          title: '5. Durées de conservation',
          paragraphs: [
            `Le cookie de session web expire après ${RETENTION_POLICIES.webSessionDays} jours. Un jeton de launcher desktop expire après ${RETENTION_POLICIES.launcherTokenDays} jours sans utilisation. Les cookies temporaires OAuth expirent en 10 minutes et les codes d’échange PKCE en ${RETENTION_POLICIES.launcherCodeSeconds} secondes.`,
            'Les comptes utilisateurs et sessions sont conservés tant que votre compte reste actif, jusqu’à suppression par vos soins ou demande par e-mail.',
          ],
        },
        {
          id: 'droits',
          title: '6. Vos droits RGPD (Art. 15 à 22)',
          paragraphs: [
            'Vous disposez d’un droit d’accès, de rectification, de portabilité, de limitation et d’effacement de vos données.',
            'Outils en libre-service depuis votre Espace Créateur (/dashboard) : exportation de toutes vos données au format JSON, révocation des appareils launcher connectés et suppression définitive de votre compte et de votre accès SFTP.',
            `Vous pouvez également écrire à ${cfg.dpoEmail} ou introduire une réclamation auprès de la CNIL (cnil.fr).`,
          ],
        },
      ],
    };
  }

  // Terms of Use ('terms')
  if (locale === 'en') {
    return {
      title: 'Terms of Use',
      subtitle: 'Rules governing access to the Launched website, launcher, and creator SFTP space.',
      updatedLabel: 'Last updated',
      updatedDate: cfg.lastUpdatedEn,
      sections: [
        {
          id: 'purpose',
          title: '1. Purpose',
          paragraphs: [
            'Launched provides a Minecraft multi-instance desktop launcher, a public session directory, and an optional Creator Space enabling community administrators to synchronize modpack files via SFTP.',
          ],
        },
        {
          id: 'access',
          title: '2. Access & Authentication',
          paragraphs: [
            'Playing Minecraft through Launched requires a valid Microsoft/Minecraft account (unless a session explicitly allows offline mode as configured by its creator).',
            'Signing in with Discord automatically adds your account to the official Launched Discord server via the guilds.join scope so community announcements, support, and session permissions work consistently.',
          ],
        },
        {
          id: 'creators',
          title: '3. Creator & SFTP Responsibilities',
          paragraphs: [
            'Creators granted a session and storage quota agree not to upload malware, copyrighted assets without permission, illegal material, or abusive network payloads.',
            'Launched reserves the right to suspend quotas or remove non-compliant sessions without prior notice.',
          ],
        },
        {
          id: 'liability',
          title: '4. Availability & Liability',
          paragraphs: [
            'The service is provided as-is under the MIT License without uptime guarantee. Creators should keep independent backups of their modpacks and server configurations.',
          ],
        },
        {
          id: 'law',
          title: '5. Applicable Law',
          paragraphs: [
            `These terms are governed by French law and applicable European Union consumer and data-protection regulations. Contact: ${cfg.contactEmail}.`,
          ],
        },
      ],
    };
  }

  return {
    title: "Conditions Générales d'Utilisation",
    subtitle:
      "Règles d'utilisation du site Launched, du launcher desktop et de l'espace créateur SFTP.",
    updatedLabel: 'Dernière mise à jour',
    updatedDate: cfg.lastUpdatedFr,
    sections: [
      {
        id: 'objet',
        title: '1. Objet du service',
        paragraphs: [
          'Launched met à disposition un launcher Minecraft multi-instances, un annuaire de sessions publiques et un Espace Créateur permettant aux administrateurs de serveurs de synchroniser leurs packs par SFTP.',
        ],
      },
      {
        id: 'acces',
        title: '2. Accès et authentification',
        paragraphs: [
          'L’utilisation de Minecraft via Launched requiert un compte Microsoft/Minecraft valide (sauf mode hors-ligne explicitement activé sur une session par son créateur).',
          'La connexion Discord utilise le scope guilds.join pour ajouter votre compte au serveur Discord officiel de Launched afin d’assurer la gestion des accès et le support.',
        ],
      },
      {
        id: 'createurs',
        title: '3. Engagements des créateurs SFTP',
        paragraphs: [
          'Les utilisateurs disposant d’un quota de sessions et de stockage SFTP s’engagent à ne déposer aucun logiciel malveillant, contenu illicite ou fichier portant atteinte aux droits de tiers.',
          'L’éditeur se réserve le droit de suspendre un quota ou une session en cas d’abus manifeste.',
        ],
      },
      {
        id: 'responsabilite',
        title: '4. Disponibilité et responsabilité',
        paragraphs: [
          'Le service est fourni en l’état dans le cadre d’un projet communautaire open source (licence MIT). Il appartient aux créateurs de conserver une sauvegarde locale de leurs modpacks.',
        ],
      },
      {
        id: 'droit',
        title: '5. Droit applicable',
        paragraphs: [
          `Les présentes conditions sont soumises au droit français et aux dispositions impératives du droit de l’Union européenne. Contact : ${cfg.contactEmail}.`,
        ],
      },
    ],
  };
}

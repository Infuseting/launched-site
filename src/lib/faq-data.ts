import type { Locale } from './i18n/types';

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: Record<Locale, ReadonlyArray<FaqItem>> = {
  fr: [
    {
      question: 'Comment Launched économise de la place disque ?',
      answer:
        'Les ressources communes de Minecraft et les versions de Java sont partagées dans un seul dossier .minecraft. Chaque serveur ne stocke que ses propres mods et configurations.',
    },
    {
      question: 'Launched a-t-il accès à mon mot de passe Microsoft ?',
      answer:
        'Non. La connexion passe directement par la page officielle Microsoft. Launched n’a jamais accès à votre mot de passe.',
    },
    {
      question: 'Quels modloaders sont supportés ?',
      answer:
        'Vanilla, Fabric, Forge et NeoForge. Launched installe le modloader et Java automatiquement et contrôle les fichiers avant le lancement.',
    },
    {
      question: 'Comment fonctionnent les liens directs launched:// ?',
      answer:
        'Lors de l’installation, Launched enregistre le protocole launched:// sur votre système. Cliquer sur un lien de session ou depuis la page /serveurs ouvre directement le bon serveur dans le launcher.',
    },
    {
      question: 'Comment héberger ma propre session ?',
      answer:
        'Connectez-vous à l’Espace Créateur avec Discord pour choisir la version, les mods optionnels et récupérer vos identifiants SFTP.',
    },
  ],
  en: [
    {
      question: 'How does Launched save disk space?',
      answer:
        'Shared Minecraft assets and Java runtimes stay in a single .minecraft folder. Each server only stores its own mods and config files.',
    },
    {
      question: 'Does Launched have access to my Microsoft password?',
      answer:
        'No. Login goes directly through Microsoft’s official sign-in flow. Launched never sees or stores your password.',
    },
    {
      question: 'Which modloaders are supported?',
      answer:
        'Vanilla, Fabric, Forge, and NeoForge. Launched sets up Java and verifies files automatically before launching.',
    },
    {
      question: 'How do launched:// links work?',
      answer:
        'During setup, Launched registers the launched:// protocol on your computer. Opening a session link or clicking a server in /en/servers jumps straight to that pack inside the launcher.',
    },
    {
      question: 'How do I host my own session?',
      answer:
        'Sign in to Creator Space with Discord to configure your Minecraft version, flag optional mods, and get SFTP credentials.',
    },
  ],
};

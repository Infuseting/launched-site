# Launched — site et espace créateur

Site Next.js / React du launcher Minecraft Launched : présentation, téléchargements,
connexion Discord, gestion des sessions et des accès SFTP. L'application Tauri se trouve
dans le dépôt voisin `launched`.

## Démarrer en local

Prérequis : Node.js 22 LTS recommandé (20.9 minimum), npm, PostgreSQL et SFTPGo pour
les fonctions de gestion. La vitrine et les tests isolés ne nécessitent pas de base active.

```sh
npm ci
# Copier .env.example vers .env et adapter les valeurs à votre environnement.
npm run db:generate
npm run db:push
npm run dev
```

Ouvrir `http://localhost:3000`. Configurer le callback Discord local sur
`http://localhost:3000/api/auth/discord/callback` et utiliser la même valeur pour
`DISCORD_REDIRECT_URI`. `db:push` modifie le schéma de la base ciblée : vérifier
`DATABASE_URL` et sauvegarder une base existante avant de l'utiliser.

Le fichier `.env.example` décrit les variables attendues. Ne pas réutiliser ses valeurs
de démonstration en production. Le secret JWT chiffre aussi les identifiants SFTP
historiques : une rotation doit prendre en compte les données déjà stockées.

Le logo et l'icône du navigateur suivent chaque année le calendrier local du visiteur :
hiver en décembre, Halloween en octobre, Pâques pendant tout avril, anniversaire le
28 juin et Saint-Valentin le 14 février. Le logo habituel revient automatiquement
hors de ces périodes, même dans un onglet resté ouvert (actualisation chaque minute
et au retour dans l'onglet). La fusée d'origine est conservée sous les décorations SVG.
En développement, `/?season=normal|winter|halloween|easter|birthday|valentine` permet
de prévisualiser chaque variante (choisir une seule valeur après `season=`).
Les anciens paramètres `/?winter=1` et `/?winter=0` restent disponibles.
Tous ces paramètres de prévisualisation sont ignorés en production.

La connexion Discord demande `identify guilds.join` et ajoute automatiquement
l’utilisateur au serveur officiel, depuis le site comme depuis le launcher.
Configurer `DISCORD_BOT_TOKEN` côté serveur avant activation : consulter
[le guide Discord](docs/discord-oauth.md) pour le Developer Portal et les permissions.

## Liens vers le launcher

Chaque carte de session conserve son lien direct `launched://session/<slug>` et propose
un **Lien web** partageable : `https://launched.infuseting.fr/launch/<slug>`.
Cette page publique tente d'ouvrir le launcher et propose un bouton pour réessayer si
le navigateur bloque l'ouverture automatique, ainsi qu'un lien de téléchargement.
Elle ne donne aucun accès supplémentaire aux sessions privées : le launcher vérifie
toujours les droits Discord. Après installation, ouvrir le launcher une fois permet
aussi d'enregistrer ou de réparer l'association `launched://` sous Windows et Linux.

## Contrôles qualité

```sh
npm run check       # Formatage, ESLint sans avertissement, types et tests
npm run build       # Compilation et génération Next.js de production
npm run format      # Appliquer le formatage partagé
npm audit           # Audit du graphe de dépendances npm installé
```

`npm run db:generate` est nécessaire après une installation ou un changement Prisma.
`typecheck` exécute `next typegen` avant TypeScript pour fonctionner sur un clone neuf.
Les tests Node couvrent notamment l'authentification du launcher, les fichiers de
synchronisation, les migrations, les accès Discord, les loaders et les mises à jour
partielles. Ils utilisent des adaptateurs isolés et des répertoires temporaires, sans
modifier les sessions ni la base réelles. La CI exécute les mêmes contrôles et le build.

## Organisation du code

| Dossier                    | Responsabilité                                          |
| -------------------------- | ------------------------------------------------------- |
| `src/app`                  | Pages et routes HTTP Next.js App Router                 |
| `src/components/dashboard` | Cartes et formulaires de l'espace créateur              |
| `src/components/ui`        | Primitives réutilisables shadcn/Base UI/Radix           |
| `src/hooks`                | État et interactions côté navigateur                    |
| `src/lib`                  | Authentification, Prisma, SFTPGo et protocoles partagés |
| `src/lib/validations`      | Validation des entrées et distinction absent/vide       |
| `src/types`                | Contrats de données du tableau de bord                  |
| `prisma`                   | Schéma PostgreSQL et données de développement           |
| `tests`                    | Tests des routes et des comportements métier            |
| `scripts`                  | Maintenance et migration des sessions                   |

Consulter [CONTRIBUTING.md](CONTRIBUTING.md) avant de modifier le code et
[docs/launcher-discord.md](docs/launcher-discord.md) pour le protocole launcher.
Les règles propres à la version Next.js installée sont dans `AGENTS.md` et
`node_modules/next/dist/docs`.

## Exploitation

Le propriétaire d'une session et les administrateurs globaux peuvent modifier le champ
**Nom de la session** dans le formulaire de modification. L'enregistrement met à jour le nom, le slug des liens et
le chemin virtuel SFTP. Les fichiers restent dans le dossier de l'identifiant interne,
et les membres et réglages sont conservés. Les anciens liens doivent être remplacés.
Si la synchronisation SFTP échoue, le changement en base est annulé et les montages
déjà modifiés sont restaurés.

Les administrateurs globaux voient et gèrent toutes les sessions, même privées et
sans adhésion. Leur propre compte SFTP monte tous les dossiers de session, sans quota
ni filtre de noms de fichiers. Ces montages sont actualisés après une création,
suppression, modification de rôle, rotation de mot de passe ou renommage. Une
rétrogradation rétablit les seuls dossiers accessibles par appartenance.

Les messages et confirmations du tableau de bord et de l'administration utilisent les
modales intégrées au site. Une annulation ou un changement de page ne confirme jamais
une suppression, un retrait de collaborateur ou un transfert.

`npm run build` puis `npm start` lancent une version de production. Le Dockerfile
et `docker-compose.yml` fournissent l'intégration PostgreSQL/SFTPGo ; le réseau
externe `npm-network` doit déjà exister. Le conteneur applique actuellement
`prisma db push` au démarrage : vérifier cette politique avant un déploiement.

La migration de stockage est séparée : consulter le script `scripts/migrate-sessions.mjs`
et sa documentation avant toute exécution sur les données du serveur. Ne pas lancer
de seed, de migration ou de déploiement pour un simple contrôle de code.

## Dépendances à suivre

L'audit du 21 novembre 2026 est passé de 22 alertes à 4 alertes élevées après les
correctifs compatibles, dont Next.js et sa configuration ESLint en `16.4.6`.
Les quatre entrées restantes sont `prisma`, `@prisma/config`, `deepmerge-ts` et
`effect`. Prisma `6.19.3` verrouille les deux dernières bibliothèques en `7.1.5`
et `3.21.0` : elles concernent l'épuisement de pile lors de fusions récursives et
une expression régulière coûteuse dans les schémas. `npm audit --omit=dev` les
signale également, Prisma étant présent dans le graphe du client.

Une mise à niveau Prisma ou un correctif amont est nécessaire pour lever ces
alertes. Ne pas appliquer d'override majeur transitoire sans valider la génération
du client, les migrations et les opérations PostgreSQL/SFTPGo. Relancer `npm audit`
au moment de la livraison : ce résultat décrit les dépendances installées, pas
une garantie générale d'absence de vulnérabilités.

Les sélecteurs Discord sont communs aux comptes autorisés, aux collaborateurs et au transfert
de propriété : pseudo, avatar et ID identifient le compte sélectionné. Un collaborateur doit
déjà s’être connecté au site ; le transfert propose uniquement les collaborateurs actuels.
Les listes de joueurs autorisés conservent la possibilité d’ajouter un ID avant sa première connexion.

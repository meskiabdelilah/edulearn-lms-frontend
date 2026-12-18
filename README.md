# EduLearn LMS — Frontend

EduLearn est une application de gestion de l’apprentissage (LMS)
permettant aux administrateurs, formateurs et apprenants de gérer
et de suivre des parcours pédagogiques.

Ce projet est réalisé dans le cadre du Sprint React de YouCode.

## Technologies

| Technologie | Utilisation |
|---|---|
| JavaScript | Langage de programmation |
| React | Interface utilisateur |
| Vite | Développement et build |
| React Router | Navigation et routes protégées |
| Axios | Communication avec l’API REST |
| Redux Toolkit | Gestion de la session et des états partagés |
| TanStack Query | Gestion des données serveur et du cache |
| CSS | Interface et responsive design |
| Vitest | Tests automatisés |
| React Testing Library | Tests des composants |
| MSW | Simulation des réponses API |

## Fonctionnalités

### Visiteur

- Consulter le catalogue des cours publiés.
- Rechercher et filtrer les cours.
- Consulter les détails d’un cours.
- Se connecter.

### Administrateur

- Consulter et filtrer les utilisateurs.
- Créer et modifier les comptes.
- Gérer les rôles et les statuts des utilisateurs.
- Gérer le catalogue des cours.
- Modifier le contenu des cours.

### Formateur

- Consulter et gérer ses cours.
- Créer et modifier des cours.
- Publier et dépublier des cours.
- Créer et modifier des modules.
- Ajouter des ressources pédagogiques.
- Envoyer et télécharger des fichiers PDF et MP4.
- Créer et modifier des quiz.
- Suivre la progression des apprenants.

### Apprenant

- Consulter les cours disponibles.
- S’inscrire à un cours ou annuler son inscription.
- Consulter ses cours inscrits.
- Accéder aux ressources pédagogiques.
- Passer les quiz disponibles.
- Suivre sa progression.
- Reprendre son apprentissage.

L’accès aux modules suivants dépend de la progression
et des règles appliquées par le backend.

## Installation

### Prérequis

- Node.js 26 (version utilisée pour la validation).
- npm.
- Backend EduLearn opérationnel.
- MongoDB.

Le backend est disponible dans le dépôt
[LMS_YouLearn](https://github.com/meskiabdelilah/LMS_YouLearn).

### Démarrage

Installer les dépendances :

```bash
npm ci
```

Configurer les variables d’environnement :

```bash
cp .env.example .env.local
```

Démarrer le serveur de développement :

```bash
npm run dev
```

Ouvrir l’adresse affichée par Vite.

## Variables d’environnement

| Variable | Valeur par défaut | Description |
|---|---|---|
| VITE_API_BASE_URL | /api | URL de base de l’API |
| VITE_API_PROXY_TARGET | http://localhost:3100 | Adresse du backend |

Exemple de fichier `.env.local` :

```env
VITE_API_BASE_URL=/api
VITE_API_PROXY_TARGET=http://localhost:3100
```

Les variables préfixées par `VITE_` sont accessibles
dans le navigateur. Elles ne doivent pas contenir de secrets.

## Architecture du projet

Le projet utilise une architecture modulaire afin de séparer
les responsabilités et faciliter la maintenance.

```text
src/
├── api/
│   └── axiosInstance.js
├── app/
│   ├── AppQueryProvider.jsx
│   ├── queryClient.js
│   └── store.js
├── components/
│   ├── auth/
│   ├── courses/
│   ├── layout/
│   └── shared/
├── features/
│   ├── auth/
│   └── ui/
├── layouts/
│   └── MainLayout.jsx
├── pages/
│   ├── admin/
│   ├── auth/
│   ├── courses/
│   │   └── components/
│   ├── errors/
│   ├── learner/
│   │   └── components/
│   ├── trainer/
│   │   └── components/
│   └── Dashboard.jsx
├── routes/
│   ├── AppRoutes.jsx
│   ├── ManagedCourse.jsx
│   ├── ProtectedRoute.jsx
│   ├── RoleGuard.jsx
│   └── SessionGate.jsx
├── services/
├── tests/
├── utils/
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

### Organisation des responsabilités

| Dossier | Responsabilité |
|---|---|
| api | Configuration Axios et interceptors |
| app | Configuration Redux et TanStack Query |
| components | Composants réutilisables |
| features | Slices Redux et selectors |
| layouts | Structure générale de l’application |
| pages | Pages et composants spécifiques |
| routes | Navigation et contrôle des accès |
| services | Communication avec l’API par domaine |
| utils | Fonctions utilitaires et règles métier |
| tests | Tests automatisés et mocks |

## Gestion des états

L’application distingue trois types d’états :

| Type | Solution | Exemples |
|---|---|---|
| État local | useState | Formulaires, filtres |
| État global | Redux Toolkit | Session, notifications |
| Données serveur | TanStack Query | Cours, utilisateurs, progression |

Redux Toolkit n’est pas utilisé comme cache des données serveur.

TanStack Query assure le chargement, la mise en cache,
l’invalidation et la synchronisation des données.

## Authentification et autorisation

L’authentification repose sur un token JWT fourni par le backend.

- Le token est conservé dans `sessionStorage`.
- Le profil est vérifié via `/auth/me`.
- Axios ajoute automatiquement le token aux requêtes authentifiées.
- `SessionGate` restaure la session.
- `ProtectedRoute` protège les routes privées.
- `RoleGuard` contrôle les permissions selon le rôle.
- `ManagedCourse` vérifie les droits de gestion d’un cours.
- Une réponse 401 invalide la session concernée.
- Une réponse 403 affiche un refus sans supprimer la session.
- Le cache privé est réinitialisé lors d’un changement de compte.

Le backend reste responsable de la validation des permissions.

## Gestion des données avec TanStack Query

TanStack Query permet de gérer :

- Le chargement des données avec `useQuery`.
- Les modifications avec `useMutation`.
- Les Query Keys.
- La mise en cache.
- L’invalidation et le refetch.
- Le préchargement des données.
- Les mises à jour optimistes.
- Le rollback en cas d’échec.

## Tests automatisés

Les tests utilisent Vitest, React Testing Library
et Mock Service Worker (MSW).

MSW permet de simuler les réponses du backend sans démarrer
Express ou MongoDB.

### Exécuter les vérifications

```bash
npm run lint
npm run build
npm run test
```

### Générer le rapport de couverture

```bash
npm run test:coverage
```

Le rapport HTML est disponible dans :

```text
coverage/index.html
```

### Résultats de la dernière validation locale

| Suite | Tests réussis |
|---|---:|
| Authentification | 9/9 |
| Catalogue | 4/4 |
| Cours | 5/5 |
| Apprentissage | 3/3 |
| Administration et formation | 5/5 |
| Ressources | 3/3 |
| Restauration de session | 2/2 |
| Gestion des états | 4/4 |
| **Total** | **35/35** |

- ESLint : réussi.
- Build de production : réussi.
- Tests automatisés : 35 réussis sur 35.

## Build de production

```bash
npm run build
```

Les fichiers générés se trouvent dans le dossier `dist/`.

Pour prévisualiser le build :

```bash
npm run preview
```

En production, le serveur doit rediriger les routes SPA vers
`index.html` et transmettre les requêtes `/api` au backend.

Pour un déploiement sur des origines distinctes, une configuration
CORS adaptée est nécessaire côté backend.

## Limites actuelles

- La suppression définitive des utilisateurs, cours, modules
  et ressources n’est pas proposée par l’API.
- Les utilisateurs peuvent être désactivés.
- Les cours peuvent être dépubliés.
- L’archivage d’un cours n’est pas proposé par l’API.
- Le renouvellement automatique du JWT n’est pas disponible.
- La déconnexion efface la session locale sans révoquer le JWT
  côté serveur.
- Les uploads PDF et MP4 sont limités à 5 Mio par fichier.
- La réinitialisation autonome du mot de passe n’est pas
  disponible.
- Les réponses correctes des quiz sont masquées lors
  de leur consultation par les apprenants.

## Documentation

- [Audit technique et fonctionnel](docs/AUDIT.md)
- [Validation et conformité](docs/VALIDATION.md)
- [Support de soutenance](docs/SOUTENANCE.md)

## Auteur

**Abdelilah Meski**

Étudiant développeur Full Stack JavaScript — YouCode.

[GitHub](https://github.com/meskiabdelilah)
# EduLearn LMS Frontend

EduLearn permet à un administrateur de gérer les comptes et les cours, à un formateur de construire ses cours et de suivre ses apprenants, et à un apprenant de suivre un parcours pédagogique.

Le frontend utilise JavaScript, React, Vite et React Router. Axios envoie les requêtes, Redux Toolkit gère la session et les notifications partagées, et TanStack Query gère les données de l’API.

## Installation et démarrage

Utiliser Node.js 26 pour reproduire la configuration validée. Les branches Node.js 22 à partir de 22.22.2 et 24 à partir de 24.15 sont également prises en charge par les dépendances du projet.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Ouvrir l’URL affichée par Vite. Démarrer le backend [LMS_YouLearn](../LMS_YouLearn) et MongoDB selon son README. Le frontend utilise les comptes de ce backend et son API REST. Les variables du backend, dont le secret JWT, se configurent dans le dépôt backend.

| Variable frontend | Valeur par défaut | Rôle |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | URL de base Axios |
| `VITE_API_PROXY_TARGET` | `http://localhost:3100` | Cible du proxy du serveur Vite en développement |

En production, servir le build de Vite et proxifier `/api` vers Express sur la même origine. Configurer le serveur web pour renvoyer `index.html` sur les routes React. Le backend local ne définit pas de politique CORS pour un frontend servi depuis une origine distincte. Les variables `VITE_*` sont visibles dans le navigateur.

## Parcours disponibles

| Rôle | Parcours |
| --- | --- |
| Visiteur | Catalogue des cours publiés avec recherche, filtres par catégorie et niveau, et pagination, détail et connexion |
| Admin | Liste des utilisateurs, recherche et filtres, création, édition, changement de rôle et activation ou désactivation. Liste des cours et édition de leur contenu. |
| Formateur | Liste de ses cours, brouillons, création, édition, publication et dépublication. Création et édition des modules, ressources texte/liens, liens PDF et vidéo, envoi et téléchargement de PDF/MP4, création et modification des quiz, suivi des apprenants. |
| Apprenant | Inscription et annulation, liste des cours inscrits, reprise, ressources texte/liens, téléchargement PDF/MP4, complétion, progression et passage des quiz disponibles. L’API décide des modules accessibles. |

Le JWT est conservé dans `sessionStorage` pour restaurer la session après rechargement du même onglet. Le profil est relu via `/auth/me`. Une réponse 401 pour la session active retire le JWT et ouvre la reconnexion sur une route protégée. Une réponse 403 affiche le refus en conservant la session. Le cache est recréé lors d’un changement de session.

## Interface

La page de connexion permet de consulter le catalogue sans compte. Le bouton `Forgot password?` explique comment contacter l’administrateur, car l’API ne propose pas de réinitialisation autonome.

Le tableau de bord présente jusqu’à trois cours. Le bouton `View all` ouvre la liste du rôle connecté. Sur mobile, le bouton `Course outline` permet de consulter le sommaire sans perdre la leçon en cours.

Les couleurs, la typographie et les contrôles communs se trouvent dans `src/index.css`. La navigation et la grille des cours utilisent `src/App.css`. Chaque espace a aussi ses propres styles. DM Sans et les icônes Lucide sont fournis avec le build. Les photos se trouvent dans `public/images/`. Le composant `CourseCover` choisit une illustration selon le titre et la catégorie, avec une photo de livres par défaut.

## Architecture

| Emplacement | Contenu |
| --- | --- |
| `src/App.jsx`, `src/routes/` | Routes, layout, restauration de session, gardes de rôle et de propriété |
| `src/app/`, `src/features/` | Store Redux, slices et configuration TanStack Query |
| `src/api/`, `src/services/` | Instance Axios et services par domaine |
| `src/pages/`, `src/components/` | Écrans, formulaires et composants partagés |
| `src/utils/` | Règles et calculs réutilisables |
| `src/tests/` | Tests Vitest, React Testing Library, User Event et MSW |

## Vérifications

```bash
npm run lint
npm run build
npm run test
npm run test:coverage
```

Les tests frontend interceptent les appels avec MSW et s’exécutent sans Express ni MongoDB. La couverture HTML est générée dans `coverage/index.html`.

## Limites du contrat

- Les endpoints de suppression des utilisateurs, des cours, des modules et des ressources sont absents. Les utilisateurs peuvent être désactivés. Les cours publiés peuvent être remis en brouillon. Les archives existantes sont consultables, mais l’API ne propose aucune transition vers le statut archivé.
- La déconnexion efface la session locale. Le backend ne révoque pas le JWT et ne propose pas de renouvellement automatique.
- Le backend limite les uploads à un fichier PDF ou MP4 de 5 Mio. Le contenu d’un cours dépublié devient indisponible aux apprenants.
- Le formateur peut modifier les réglages d’un quiz indépendamment de ses questions. Lorsqu’il choisit de modifier les questions, il doit sélectionner les bonnes réponses avant d’enregistrer. La lecture du quiz via l’API masque ces réponses.
- Les critères des briefs sont repris dans la mission fournie. Les énoncés frontend séparés n’étaient pas disponibles dans les dépôts consultés.

[Audit](docs/AUDIT.md) · [Validation et conformité](docs/VALIDATION.md) · [Support de soutenance](docs/SOUTENANCE.md)

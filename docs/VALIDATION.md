# Validation finale EduLearn LMS

Branche frontend `feature/redux-toolkit`. Backend de référence `fix/backend-security` (`fc8eb94`).

## Résultats

| Vérification | Résultat |
| --- | --- |
| `npm run lint` | Réussi |
| `npm run build` | Réussi, 253 modules transformés. JavaScript 414,24 kB et CSS 2,15 kB. |
| `npm run test` | 23 tests réussis sur 6 fichiers de test |
| `npm run test:coverage` | 23 tests réussis. 89,01 % des lignes, 87,21 % des instructions, 83,64 % des branches et 87,55 % des fonctions. |
| `npm audit --json` | 0 vulnérabilité signalée après la mise à jour de `minimatch` dans le verrou npm |
| Suite backend | 119 tests réussis sur 14 suites, avec une base MongoDB temporaire dédiée |
| Chromium, build Vite et API réelle | Liste des utilisateurs admin, création de cours formateur, restauration au rechargement, création de module et de ressources, publication, inscription, reprise, téléchargement PDF, progression à 100 % et suivi formateur |

[Rapport de couverture HTML](../coverage/index.html)

Le test navigateur a utilisé un projet Playwright temporaire et une base MongoDB dédiée. Les jeux de données existants ont été préservés. Les tests frontend de la suite du dépôt utilisent MSW et restent indépendants du backend.

## Fonctionnalités et estimation

Les valeurs ci-dessous sont des estimations sur la base de la mission fournie. Les critères des briefs frontend séparés restent à confirmer.

| Brief | Estimation | Périmètre vérifié |
| --- | --- | --- |
| 1 | 100 % | Connexion et déconnexion, JWT, profil, persistance, redirection, rôles, 401, 403 et 404 |
| 2 | 95 % | Catalogue et gestion des cours, admin et comptes, modules et ressources, inscriptions, reprise, verrouillage, quiz apprenant et suivi. Les suppressions sont limitées par le contrat API. |
| 3 | 100 % | Axios, Redux Toolkit, TanStack Query, cache isolé par session, mutation optimiste avec rollback, tests et documentation |

## Décisions et limites

- `sessionStorage` conserve uniquement le JWT. Redux contient le profil vérifié après rechargement et partage les notifications.
- TanStack Query conserve les réponses API et recrée son cache au changement de session. Les formulaires gardent leurs champs localement dans React.
- La complétion de ressource actualise immédiatement le pourcentage. Le serveur confirme ensuite les droits d’accès et les nouveaux modules débloqués.
- Le backend propose la désactivation des utilisateurs et l’annulation des inscriptions. La suppression des utilisateurs, cours, modules et ressources ainsi que la révocation et le renouvellement des JWT n’ont pas d’endpoint. Le passage des quiz débloque le parcours apprenant. L’édition des quiz et le feedback sont hors mission.
- Le scénario navigateur réel a vérifié un PDF et une ressource texte. Le parcours quiz et le rollback ont été vérifiés avec MSW. La couverture HTML montre les branches restantes.

## Dépendances ajoutées

- Dépendance applicative ajoutée, `@tanstack/react-query`.
- Dépendances de développement ajoutées, `vitest`, `@vitest/coverage-v8`, `jsdom`, `msw`, `@testing-library/react`, `@testing-library/user-event` et `@testing-library/jest-dom`.

## Fichiers modifiés

- `.gitignore`
- `README.md`
- `eslint.config.js`
- `package-lock.json`
- `package.json`
- `src/App.css`
- `src/App.jsx`
- `src/api/axiosInstance.js`
- `src/app/store.js`
- `src/components/CourseStatusActions.jsx`
- `src/components/LoginForm.jsx`
- `src/features/auth/authSlice.js`
- `src/main.jsx`
- `src/pages/courses/CourseDetailsPage.jsx`
- `src/pages/courses/CourseListPage.jsx`
- `src/pages/courses/CreateCoursePage.jsx`
- `src/pages/courses/EditCoursePage.jsx`
- `src/pages/courses/MyCoursesPage.jsx`
- `src/services/courseService.js`
- `vite.config.js`

## Fichiers créés

- `.env.example`
- `docs/AUDIT.md`
- `docs/SOUTENANCE.md`
- `docs/VALIDATION.md`
- `src/app/AppQueryProvider.jsx`
- `src/app/queryClient.js`
- `src/components/CourseForm.jsx`
- `src/components/Pagination.jsx`
- `src/components/QueryState.jsx`
- `src/features/auth/authSelectors.js`
- `src/features/ui/uiSlice.js`
- `src/pages/admin/EditUserPage.jsx`
- `src/pages/admin/UsersPage.jsx`
- `src/pages/learner/EnrollmentActions.jsx`
- `src/pages/learner/LearningPage.jsx`
- `src/pages/learner/LearningQuiz.jsx`
- `src/pages/learner/LearningResource.jsx`
- `src/pages/learner/MyLearningPage.jsx`
- `src/pages/trainer/CourseContentPage.jsx`
- `src/pages/trainer/CourseLearnersPage.jsx`
- `src/pages/trainer/ModuleForm.jsx`
- `src/pages/trainer/ResourceForm.jsx`
- `src/routes/ManagedCourse.jsx`
- `src/routes/ProtectedRoute.jsx`
- `src/routes/RoleGuard.jsx`
- `src/routes/SessionGate.jsx`
- `src/services/authService.js`
- `src/services/enrollmentService.js`
- `src/services/moduleService.js`
- `src/services/progressService.js`
- `src/services/quizService.js`
- `src/services/resourceService.js`
- `src/services/trainerService.js`
- `src/services/userService.js`
- `src/tests/auth.test.jsx`
- `src/tests/courses.test.jsx`
- `src/tests/learning.test.jsx`
- `src/tests/management.test.jsx`
- `src/tests/renderApp.jsx`
- `src/tests/restore.test.jsx`
- `src/tests/server.js`
- `src/tests/setup.js`
- `src/tests/state.test.js`
- `src/utils/coursePermissions.js`
- `src/utils/learningProgress.js`

`src/welcome-page.jsx` était déjà présent dans les fichiers locaux avant la mission et a été conservé.

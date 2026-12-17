# Audit initial EduLearn LMS

Frontend sur `feature/redux-toolkit` (`227d9b7`), avec `src/welcome-page.jsx` non suivi. Backend local `../LMS_YouLearn`, branche `fix/backend-security` (`fc8eb94`). Références consultées : audit historique, OpenAPI, contrat frontend, routes, contrôleurs, modèles et tests du backend. Les énoncés séparés des trois briefs frontend n’ont pas été trouvés dans les dépôts. La mission fournie sert de périmètre.

## État du frontend avant modification

| Domaine | Code présent | Reste à faire |
| --- | --- | --- |
| Authentification | Formulaire contrôlé, login, profil `/auth/me`, logout local, tableaux de bord par rôle | Persister et restaurer le JWT, centraliser la session, traiter 401/403, conserver la destination |
| Catalogue | Liste et détail des cours publiés, affichage du chargement et des erreurs | Pagination, cache partagé, prise en charge du détail privé |
| Édition des cours | Création, édition, actions de publication | Lecture authentifiée des brouillons, contrôle propriétaire à l’ouverture de l’éditeur, synchronisation des listes, actions depuis l’éditeur |
| Admin et formateur | Accueil admin, lien de création formateur, fichier My Courses vide | Listes et administration selon le contrat, modules et ressources, suivi formateur |
| Apprenant | Accueil minimal et accès au catalogue | Inscriptions, mes cours, contenu et téléchargements, reprise, complétion, quiz qui verrouillent la suite |
| Infrastructure | Proxy Vite, Axios sur la liste publique, store et slice inachevés | Intercepteurs, Provider, Redux, QueryClient, Vitest et couverture |

Les appels GET de détail sont répétés au passage entre détail et édition. Les formulaires répètent les mêmes champs, les mutations de cours répètent l’envoi du Bearer et le traitement des erreurs, et les pages recopient les états serveur dans `useState`. L’audit historique rapporte des validations précédentes. Sur cette branche, le lint initial échoue sur deux paramètres inutilisés dans le reducer d’authentification. Le build initial réussit (165 modules transformés).

## États et refactorisation

- État local : champs de formulaire, sélection de ressource, affichage du chargement et erreurs manuels. Garder les champs et sélections locaux. Lire les états de requête dans TanStack Query.
- État global client : la session vit dans `App` et passe par des props. Déplacer session et profil dans `authSlice`, centraliser les notifications partagées dans `uiSlice`.
- État serveur : cours et listes actuellement chargés sans cache. Introduire Axios par domaine et TanStack Query avec clés partagées, invalidation et isolation par session.
- Vérifier les nouveaux écrans contre le contrat. L’API ne propose pas de suppression de cours, de module, de ressource ou d’utilisateur, ni de révocation de JWT au logout. La désactivation des utilisateurs et l’annulation des inscriptions sont disponibles.
- Vérifier les parcours critiques avec MSW : login, restauration et changement de compte, rôles et propriété, formulaires et publication, inscription, verrouillage, reprise et retour arrière d’une mutation optimiste.

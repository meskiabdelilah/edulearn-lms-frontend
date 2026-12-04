# Audit technique et fonctionnel — Brief 3

Date : 03/12/2026

## 1. État initial

- Branche frontend : `brief-3`
- Commit frontend : `e84d5c9`
- Branche backend : `fix/backend-security`
- Commit backend : `fc8eb94`
- API : port 3100

## 2. Fonctionnalités validées

- Démarrage du frontend et du backend.
- Catalogue public et détails des cours publiés.
- Login et Logout : Admin, Trainer et Learner.
- Gestion des erreurs de connexion.
- Création et modification des cours par un administrateur.
- Publication des cours.
- Exclusion des brouillons du catalogue public.
- Protection des routes pour les visiteurs.
- Refus de modification d'un cours par un formateur non propriétaire : HTTP 403.
- Contrôle de visibilité des actions selon les rôles.

## 3. Anomalies identifiées

| Anomalie | Phase de correction |
|---|---|
| Perte de session après actualisation | Phase 2 |
| Gestion des routes protégées non centralisée | Phase 2 |
| Absence du statut dans EditCoursePage | Phase 4 |
| Absence des actions Publish / Unpublish dans EditCoursePage | Phase 4 |
| Lecture des brouillons sans token dans le service | Phase 1 |
| Bouton Edit visible pour un formateur non propriétaire | Phase 6 |
| Accès au formulaire Edit pour un formateur non propriétaire | Phase 6 |
| Login incorrect retourne 403 au lieu de 401 | Backlog Backend |

## 4. Audit technique

- Appels HTTP réalisés avec Fetch.
- Gestion des erreurs HTTP dispersée.
- Session stockée dans useState.
- Transmission du token par props.
- Absence de persistance de session.
- Conditions d'autorisation répétées.
- Chargement des données avec useEffect.
- Absence de cache serveur centralisé.
- Absence de tests automatisés frontend.

## 5. Fonctionnalités restantes

- Gestion des utilisateurs et des cours côté Admin.
- Recherche, filtres et pagination.
- Inscriptions et progression des apprenants.
- Espace Trainer indépendant.
- Gestion des modules et des ressources.
- Suivi des apprenants.
- Tests automatisés et documentation.

## 6. Validation technique

- ESLint : réussi.
- Build Vite : réussi.
- Modules transformés : 105.
- Temps de build : 601 ms.
- Tests backend précédents : 119 réussis sur 14 suites, selon le rapport Codex.

## 7. Points restant à vérifier

- Dépublication effective d'un cours déjà publié.
- Vérification complète de la console navigateur.
- Construction et démarrage des conteneurs Docker.
- Sécurité de l'environnement ayant potentiellement exécuté les anciennes versions du backend.
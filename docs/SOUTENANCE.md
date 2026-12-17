# EduLearn LMS · Soutenance technique

## React Router

`BrowserRouter` interprète l’adresse du navigateur. `Routes` choisit une `Route` et `Link` change de page sans recharger l’application. `useParams()` lit un identifiant comme `id` dans `/courses/:id`. Le bouton Logout utilise `useNavigate()` pour revenir à `/login`. `Navigate` redirige depuis un garde ou la page de connexion.

```jsx
<Route element={<RoleGuard roles={["learner"]} />}>
  <Route path="learner/courses" element={<MyLearningPage />} />
  <Route path="learner/courses/:id" element={<LearningPage />} />
</Route>
```

`ProtectedRoute` ouvre un `Outlet` si un profil est chargé. Sinon, il envoie le visiteur vers `/login` avec sa destination. Après connexion, la page de login relit cette destination. `RoleGuard` ouvre un autre `Outlet` si le rôle est autorisé. `ManagedCourse` charge le cours et réserve ses écrans de gestion à l’admin et au formateur propriétaire. Express vérifie les droits pour chaque requête. Les routes `/403` et `/404` affichent les refus et les pages introuvables.

## Redux Toolkit

Le **store** rassemble les états Redux. `configureStore` installe les reducers et active Redux DevTools en développement. `Provider` rend le store accessible aux composants React.

Un **slice** regroupe l’état initial, les actions et les reducers d’une fonctionnalité. `authSlice` gère le token et le profil. `uiSlice` gère les notifications visibles dans le layout. L’action `signedOut()` décrit la déconnexion. Le reducer remet l’état de la session à zéro et incrémente sa version. Un **selector** sait lire une valeur du store.

```jsx
const user = useSelector(selectUser);
const dispatch = useDispatch();

dispatch(signedOut());
```

Le JWT est la seule valeur persistée. `SessionGate` relit le profil et appelle `sessionRestored(profile)` avant d’ouvrir les routes. Les mots de passe restent dans les formulaires, puis sont effacés après envoi. Le JWT est masqué dans Redux DevTools.

## Axios

`src/api/axiosInstance.js` configure l’URL de base et un délai de 10 secondes. L’intercepteur de requête ajoute `Authorization: Bearer …` à partir du store. L’intercepteur de réponse transforme les erreurs en messages pour l’interface. Un 401 portant sur le token de la session courante déclenche `signedOut()`. Un 403 affiche le refus et conserve la session.

```js
const { data } = await api.get(`/learner/courses/${id}/progress`, { signal });
return data.data;
```

Le `signal` permet à TanStack Query d’annuler la lecture. Au login, le service envoie d’abord les identifiants, puis utilise le JWT reçu pour lire `/auth/me`. Le profil obtenu détermine le rôle affiché.

## TanStack Query

Le `QueryClient` conserve le cache en mémoire. `QueryClientProvider` le rend disponible aux écrans. Une **query key** identifie les données qu’un écran demande. Le détail et l’éditeur partagent `courseKeys.detail(id)`. La liste inclut le rôle de la liste, les filtres et la page, ce qui permet de retrouver la bonne réponse. Le catalogue précharge le détail au survol ou au focus du lien.

```js
const progress = useQuery({
  queryKey: progressKey(courseId),
  queryFn: ({ signal }) => getProgress(courseId, signal),
});
```

`staleTime` vaut 30 secondes. Pendant ce délai, une réponse récente est considérée comme fraîche. `gcTime` vaut 5 minutes. Au terme de cette durée, une requête inactive est retirée du cache. Un bouton Retry appelle `refetch()` après une erreur. Un changement de session recrée le client et efface le cache précédent.

### Mutations et invalidation

`useMutation` envoie les écritures, par exemple `updateCourse(id, fields)` lors de l’enregistrement. Le bouton est désactivé pendant `isPending`. Après confirmation, le détail est mis à jour avec le résultat réel, et `invalidateQueries({ queryKey: courseKeys.lists })` demande le rafraîchissement des listes concernées.

### Mise à jour optimiste et rollback

Dans `LearningPage.jsx`, terminer une ressource lance les étapes suivantes.

1. `onMutate` annule une ancienne lecture de progression et prend un instantané du cache.
2. `markResourceComplete` coche la ressource et recalcule immédiatement le pourcentage affiché. Les modules restent soumis au verrouillage renvoyé par le serveur.
3. `onError` remet l’instantané précédent si le serveur refuse. Ce retour arrière est le rollback.
4. `onSettled` invalide la progression et les inscriptions pour relire la confirmation du backend, notamment les nouveaux modules accessibles.

## Les trois types d’état

| Type | Outil | Exemple |
| --- | --- | --- |
| Local au composant | `useState` | Titre saisi dans `CourseForm`, ressource ouverte |
| Global côté client | Redux Toolkit | Session courante et notification du layout |
| Données serveur | TanStack Query | Catalogue, modules, ressources, inscriptions et progression |

Une valeur calculée est dérivée au moment de l’affichage. Par exemple, `activeResource` est recherchée à partir de l’ID choisi et des modules accessibles, tous deux déjà disponibles.

## Tests

Vitest exécute les assertions. React Testing Library cherche les éléments tels qu’un utilisateur les voit, par rôle ou par label. User Event saisit et clique. MSW intercepte les appels HTTP au niveau du réseau de test et renvoie les réponses prévues par le scénario.

Dans `learning.test.jsx`, le test clique sur **Mark Complete**, observe le passage à **33.33%**, puis vérifie le retour à **0%** après un 403. Dans `auth.test.jsx`, un autre test change d’utilisateur après avoir ouvert un brouillon privé et vérifie que le deuxième compte ne peut pas le retrouver. `npm run test:coverage` produit le rapport de couverture dans `coverage/index.html`.

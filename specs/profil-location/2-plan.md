# Plan : le compte en bas du menu vertical

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md)
- **Exécution** : dans la conversation (5 tâches)

**Objectif** : déplacer le compte de l'utilisateur connecté en bas du menu vertical sous forme de carte, le garder dans
l'en-tête sur mobile, et y ajouter « Voir ma fiche ».

**Approche** : `Logged` (en-tête) devient un composant partagé, `AccountMenu`, utilisé par le `Sider` et par le
`Header` mobile, avec le même contenu au clic. Le `Sider` choisit entre squelette, « Se connecter » et carte selon
l'état de la session. On réutilise `Panel tone="forest"` pour les couleurs, `isAdmin`, `useLogout`, `useResetElo` et
`login` tels quels.

## Contraintes globales

- **Prérequis** : `node_modules` est absent de ce worktree ; lancer `make install` avant la tâche 1.
- **Textes imposés** : « Voir ma fiche », « Se connecter », « Se déconnecter », « Recalculer les ELOs », « Inviter »,
  « Admin », « Modérateur », « Utilisateur ». Messages du recalcul inchangés : « Recalcul de l'ELO effectué »,
  « Impossible de recalculer l'ELO ». Confirmation du recalcul : titre « Recalculer les ELOs ? », texte « Les ELOs et les
  succès de tous les joueurs seront réévalués. », boutons « Recalculer » et « Annuler ».
- **Seuil mobile** : `md` (768 px), lu par `useBreakpoint`.
- **Droits** : aucun changement. Les actions d'admin restent conditionnées par `isAdmin(user)`.
- **Style** : tout dans les `.style.tsx`, noms `<Composant><Rôle>`, tokens `var(--ant-*)`, aucune couleur en dur, aucun
  `style={{}}`, props de style filtrées par `shouldForwardProp`.
- **Tests** : logique pure testée dans la tâche qui la crée ; composants via `renderWithProviders`, imports explicites
  depuis `vitest`. Tout test qui charge `src/auth/client.ts` ou `src/auth/http.ts` simule `src/auth/config.ts`, comme
  `WithProtectionRoute.test.tsx` (la CI n'a pas de `.env`).
- **Preuves de chaque tâche** : `npm run lint` → 0 erreur, `npm run build` → exit 0, `npm test` → 0 échec.

## Décisions du plan

- **Un composant partagé `src/components/account-menu/`** remplace `header/components/logged/` ; le `Sider` et le
  `Header` l'utilisent tous les deux.
- **Même avatar encadré menu replié et sur mobile** (`isCompact`) ; un seul rendu réduit à maintenir.
- **La carte et l'avatar sont un `Button` antd** ; le clavier et le focus visible sont fournis, et `Button` prend les
  couleurs du `Panel`, ce qu'un `div` stylé ne ferait pas.
- **Avatar** : fond `--ant-color-border-secondary`, texte `--ant-color-text` ; lisible sur le menu forêt dans les deux
  thèmes, sans nouvelle couleur.
- **Le contenu du clic s'ouvre à droite de la carte** (`rightBottom`) sur grand écran, sous l'avatar (`bottom`) sur
  mobile ; le chevron de la carte pointe donc vers la droite. Sur grand écran, ce contenu prend les couleurs forêt,
  comme il le fait déjà sur mobile.
- **Pendant le chargement, l'en-tête** n'affiche rien à la place du compte sur grand écran, et un squelette d'avatar sur
  mobile ; la carte n'est que dans le menu.
- **Retour de connexion** : à l'arrivée sur `/?code=…`, le code actuel déclare le visiteur anonyme avant la fin de
  l'échange, donc « Se connecter » clignoterait. `UserContext` attend désormais la fin de cet échange. Il réutilise la
  promesse partagée de `handleCallback`, sans second appel.
- **Hook `useUser()`** ajouté à `UserContext.tsx` ; la convention demande un hook par contexte. Seuls les composants
  touchés ici l'utilisent, les autres restent en dette.
- **`capitalize` sort de `LinkPlayer`** vers `src/utils/` ; la règle « majuscule initiale » existe déjà, on la partage.
- **« Recalculer les ELOs » demande une confirmation** (Q7 du brief) ; `ui-feedback.md` l'impose. Le contenu du clic se
  ferme, puis la modale s'ouvre et porte le chargement. En cas d'échec, elle se ferme et le message d'erreur s'affiche.

## Points de vigilance

1. Retour de l'identity server sur `/?code=…` → squelette jusqu'à la carte, jamais « Se connecter » ; si l'échange
   échoue, « Se connecter » s'affiche (vérifié en tâche 2).
2. Renouvellement silencieux du jeton pendant l'utilisation → la carte reste affichée, sans repasser par le squelette
   (vérifié en tâche 2).
3. Menu admin complet dans une fenêtre basse, déplié ou replié → la liste défile sans barre horizontale, la flèche et la
   carte restent visibles (vérifié en tâche 4).
4. Utilisateur déjà sur la fiche d'un autre joueur → « Voir ma fiche » affiche la sienne et ferme le contenu (vérifié en
   tâche 3).
5. Focus clavier sur la carte → l'anneau de focus n'est pas coupé par l'`overflow: hidden` du menu (vérifié en
   tâche 4).

## Carte des fichiers

| Fichier                                                                   | Action    | Responsabilité                                            |
| ------------------------------------------------------------------------- | --------- | --------------------------------------------------------- |
| `src/utils/capitalize.ts` + `.test.ts`                                    | créer     | majuscule initiale                                        |
| `src/components/linkPlayer/LinkPlayer.tsx`                                | modifier  | importe `capitalize` au lieu de sa copie locale           |
| `src/components/account-menu/AccountMenu.utils.tsx` + `.utils.test.tsx`   | créer     | nom affiché, initiale, libellé du rôle                    |
| `src/context/UserContext.tsx`                                             | modifier  | `useUser()`, attente du retour de connexion               |
| `src/context/UserContext.test.tsx`                                        | créer     | états de session au démarrage                             |
| `src/components/account-menu/AccountMenu.tsx` + `.test.tsx`               | créer     | carte ou avatar, et contenu du clic (repris de `Logged`)  |
| `src/components/account-menu/AccountMenu.style.tsx`                       | créer     | style de la carte et de l'avatar                          |
| `src/components/account-menu/AccountMenu.skeleton.tsx`                    | créer     | squelette, déplié et réduit                               |
| `src/components/sider/components/sider-account/SiderAccount.tsx` + `.test.tsx` | créer | squelette, « Se connecter » ou carte dans le menu         |
| `src/components/sider/Sider.tsx`, `Sider.style.tsx`                       | modifier  | liste défilante, flèche puis compte en bas                |
| `src/components/header/Header.tsx`                                        | modifier  | compte sur mobile seulement, « Se connecter » si anonyme  |
| `src/components/header/Header.test.tsx`                                   | créer     | contenu de l'en-tête selon la session et la largeur       |
| `src/components/header/components/logged/Logged.tsx`, `Logged.style.tsx`  | supprimer | remplacés par `AccountMenu`                               |
| `docs/architecture/auth.md`, `docs/architecture/styling.md`, `docs/tech-debt.md` | modifier | emplacement du compte, session, dette                |

---

### Tâche 1 : nom, initiale et rôle affichés

**Fichiers** :

- Créer : `src/utils/capitalize.ts`, `src/components/account-menu/AccountMenu.utils.tsx`
- Modifier : `src/components/linkPlayer/LinkPlayer.tsx`
- Tester : `src/utils/capitalize.test.ts`, `src/components/account-menu/AccountMenu.utils.test.tsx`

**Interfaces** :

- Fournit : `capitalize(value?: string | null): string` ; `getAccountName(user: Pick<UserType, 'email' | 'player'>): string` ;
  `getAccountInitial(name: string): string` ; `getRoleLabel(role: UserRole): string`.

- [ ] **Étape 1** : déplacer `capitalize` de `LinkPlayer.tsx` vers `src/utils/capitalize.ts`, comportement inchangé
  (seule la première lettre change, valeur absente → `''`), et l'importer dans `LinkPlayer.tsx`.
- [ ] **Étape 2** : test `capitalize` : `'léo'` → `'Léo'`, `'Léo'` → `'Léo'`, `''`, `null` et `undefined` → `''`.
- [ ] **Étape 3** : écrire les trois fonctions de `AccountMenu.utils.tsx`. Le nom de famille est entier, pas réduit à
  son initiale. L'e-mail de repli est affiché tel quel, sans majuscule ajoutée.
- [ ] **Étape 4** : tests `getAccountName` : joueur `léo` / `gouchon` → `'Léo Gouchon'` ; joueur `léo` sans nom →
  `'Léo'`, sans espace final ; sans joueur → `'user@example.com'`.
- [ ] **Étape 5** : tests `getAccountInitial` : `'Léo Gouchon'` → `'L'`, `'user@example.com'` → `'U'`. Tests
  `getRoleLabel` : `ADMIN` → `'Admin'`, `MODERATOR` → `'Modérateur'`, `USER` → `'Utilisateur'`.
- [ ] **Étape 6** : vérifier : les trois commandes du profil passent.
- [ ] **Étape 7** : commit `feat(account): add account name, initial and role label helpers`.

### Tâche 2 : session connue avant d'afficher « Se connecter »

**Fichiers** :

- Modifier : `src/context/UserContext.tsx`, `docs/architecture/auth.md`, `docs/tech-debt.md`
- Tester : `src/context/UserContext.test.tsx`

**Interfaces** :

- Fournit : `useUser(): UserContextType`, exporté par `UserContext.tsx` (même `eslint-disable` commenté que
  `UserContext`) ; `authState` reste `'initializing'` pendant l'échange du code de connexion.

- [ ] **Étape 1** : ajouter `useUser` et passer `UserContextType` d'`interface` à `type`.
- [ ] **Étape 2** : dans `loadCurrentProfile`, si `getCurrentUser()` ne renvoie rien et que l'URL contient le paramètre
  `code`, prendre comme utilisateur OIDC le résultat de `handleCallback()` (`src/auth/client.ts`). Sans `code`, l'état
  passe à `anonymous` comme aujourd'hui. Un échec tombe dans le `catch` existant, donc `anonymous`. Ne jamais remettre
  `authState` à `'initializing'` après le premier chargement.
- [ ] **Étape 3** : tests de `UserProvider`, avec `src/auth/client.ts` et `src/utils/api.ts` simulés et un composant
  témoin qui affiche `authState` :
    - `becomes anonymous without a session` : pas d'utilisateur ni de `code` → `anonymous`, `handleCallback` non appelé ;
    - `stays initializing until the login callback settles` : URL `/?code=abc`, promesse en attente → `initializing`,
      puis résolue avec `/me` → `authenticated`, sans passer par `anonymous` ;
    - `becomes anonymous when the login callback fails` : promesse rejetée → `anonymous` ;
    - `becomes anonymous when the profile fails to load` : session présente, `/me` rejeté → `anonymous` ;
    - `stays authenticated while the token renews` : l'écouteur `addUserLoaded` est rappelé avec `/me` en attente →
      `authenticated` reste affiché.

  L'URL se pose avec `window.history.replaceState` et se remet à `/` après chaque test.
- [ ] **Étape 4** : `auth.md` : section « `UserContext` », consommation par `useUser()` et attente du retour de
  connexion. `tech-debt.md` : la ligne « pas de hook `useUser()` » devient « `useUser()` existe, les composants
  existants lisent encore `useContext(UserContext)` » ; retirer la ligne « `interface` pour les types de contexte ».
- [ ] **Étape 5** : vérifier : les trois commandes du profil passent.
- [ ] **Étape 6** : commit `fix(auth): keep the session initializing during the login callback`.

### Tâche 3 : `AccountMenu`, la carte et son contenu

**Fichiers** :

- Créer : `src/components/account-menu/AccountMenu.tsx`, `AccountMenu.style.tsx`, `AccountMenu.skeleton.tsx`
- Tester : `src/components/account-menu/AccountMenu.test.tsx`

**Interfaces** :

- Utilise : `getAccountName`, `getAccountInitial`, `getRoleLabel` (tâche 1).
- Fournit : `AccountMenu({ user, isCompact = false, placement }: AccountMenuProps)`, avec
  `type AccountMenuProps = { user: UserType; isCompact?: boolean; placement: PopoverProps['placement'] }` ;
  `AccountMenuSkeleton({ isCompact = false }: AccountMenuSkeletonProps)`.

- [ ] **Étape 1** : `AccountMenu.tsx` : reprendre de `Logged.tsx` la déconnexion sans changement, et le recalcul avec ses
  messages (étape 3). Le `Popover` (`trigger="click"`) est contrôlé par un état `isOpen`. Ordre du contenu : e-mail, « Voir ma
  fiche » (si `user.player`), « Recalculer les ELOs » et « Inviter » (si `isAdmin(user)`), « Se déconnecter ».
- [ ] **Étape 2** : « Voir ma fiche » ferme le contenu, puis navigue vers `` `${ROUTES.PLAYER}/${user.player.id}` ``.
- [ ] **Étape 3** : « Recalculer les ELOs » ferme le contenu, puis ouvre `modal.confirm` (`App.useApp()`) avec les textes
  imposés et `okButtonProps: { danger: true }`. `onOk` retourne la promesse de `mutateAsync` et traite l'échec
  lui-même : message d'erreur affiché, promesse résolue, donc modale fermée et aucun rejet non géré.
- [ ] **Étape 4** : déclencheur : un `Button` antd avec
  `aria-label` = `` `Compte de ${name}, ${roleLabel}` `` (déplié et réduit), `aria-haspopup="dialog"` et
  `aria-expanded={isOpen}`. Déplié : `Avatar shape="square"` avec l'initiale, nom, rôle dessous, `faChevronRight`.
  Réduit : l'avatar seul.
- [ ] **Étape 5** : `AccountMenu.style.tsx` : `AccountMenuCardButton` (pleine largeur, hauteur automatique, rayon
  `--ant-border-radius-lg`, bordure du bouton), `AccountMenuCompactButton` (carré, même cadre), `AccountMenuAvatar`,
  `AccountMenuIdentity` (colonne avec `min-width: 0`), `AccountMenuName` et `AccountMenuRole` (une ligne, points de
  suspension ; rôle en `--ant-color-text-secondary` et `--ant-font-size-sm`).
- [ ] **Étape 6** : `AccountMenu.skeleton.tsx` : `Skeleton.Avatar shape="square"`, plus deux lignes en version dépliée.
  Mêmes hauteur et cadre que la carte, pour éviter tout saut.
- [ ] **Étape 7** : tests, avec `src/utils/api.ts` simulé :
    - `shows the player name and role` : « Léo Gouchon » et « Modérateur » visibles, bouton nommé « Compte de Léo
      Gouchon, Modérateur » ;
    - `keeps its accessible name when compact` : même nom de bouton, « Léo Gouchon » absent du texte visible ;
    - `opens the linked player page and closes` : route de départ `/player/other`, clic sur « Voir ma fiche » →
      chemin `/player/player-1` (témoin `useLocation`), `aria-expanded` à `false` ;
    - `hides the player link without a linked player` : « Voir ma fiche » absent, e-mail présent ;
    - `shows admin actions to admins only` (`it.each` sur les trois rôles) : « Recalculer les ELOs » et « Inviter »
      présents pour `ADMIN`, absents pour `MODERATOR` et `USER` ; « Se déconnecter » présent partout ;
    - `recalculates the ELOs only once confirmed` : clic sur « Recalculer les ELOs » → modale visible, aucun appel ;
      « Annuler » → toujours aucun appel ; « Recalculer » → un `POST /kicker/matches/recalculate-elo` et « Recalcul de
      l'ELO effectué » ;
    - `reports a failed recalculation` : appel rejeté → « Impossible de recalculer l'ELO », modale fermée.
- [ ] **Étape 8** : vérifier : les trois commandes du profil passent.
- [ ] **Étape 9** : commit `feat(account): add the shared account menu`.

### Tâche 4 : le compte en bas du menu vertical

**Fichiers** :

- Créer : `src/components/sider/components/sider-account/SiderAccount.tsx`
- Modifier : `src/components/sider/Sider.tsx`, `src/components/sider/Sider.style.tsx`
- Tester : `src/components/sider/components/sider-account/SiderAccount.test.tsx`

**Interfaces** :

- Utilise : `useUser` (tâche 2), `AccountMenu` et `AccountMenuSkeleton` (tâche 3), `login` (`src/auth/client.ts`).
- Fournit : `SiderAccount({ isCollapsed }: SiderAccountProps)`.

- [ ] **Étape 1** : `SiderAccount.tsx` : `authState === 'initializing'` → `AccountMenuSkeleton` ; `user` présent →
  `AccountMenu` avec `placement="rightBottom"` ; sinon → « Se connecter ». `isCompact` suit `isCollapsed`.
- [ ] **Étape 2** : « Se connecter » : `Button block` avec l'icône `faRightToBracket`, qui appelle `login()` sans
  argument, comme l'en-tête. Replié : icône seule, `aria-label="Se connecter"` et `Tooltip` « Se connecter » à droite.
- [ ] **Étape 3** : `Sider.tsx` : ordre de haut en bas : liste, flèche, `SiderAccount`.
- [ ] **Étape 4** : `Sider.style.tsx` : `SiderContent` en colonne flex sur toute la hauteur ; `SiderMenuArea` prend la
  place restante (`flex: 1`, `min-height: 0`) et défile verticalement seule, avec une barre fine et sans défilement
  horizontal ; `SiderToggleArea` et un nouveau `SiderAccountArea` ne rétrécissent pas. `SiderAccountArea` a une marge
  intérieure de 8 px, qui laisse la place à l'anneau de focus. Le `padding-bottom: 32px` de `SiderContent` disparaît.
- [ ] **Étape 5** : tests, avec `login` simulé :
    - `shows neither the account nor the sign-in button while initializing` : aucun bouton ;
    - `lets an anonymous visitor sign in` (`it.each` déplié, replié) : clic sur le bouton « Se connecter » → `login`
      appelé une fois ;
    - `shows the account when authenticated` : bouton « Compte de … » présent, « Se connecter » absent.
- [ ] **Étape 6** : vérifier dans `make dev`, au-dessus de 768 px, menu déplié et replié, thèmes clair et sombre : carte
  sous la flèche ; fenêtre de 400 px de haut → seule la liste défile ; nom long (modifié dans les DevTools) → points de
  suspension, carte non élargie ; Tab puis Entrée → anneau entier, contenu ouvert.
- [ ] **Étape 7** : vérifier : les trois commandes du profil passent.
- [ ] **Étape 8** : commit `feat(sider): show the account at the bottom of the side menu`.

### Tâche 5 : l'en-tête ne garde le compte que sur mobile

**Fichiers** :

- Modifier : `src/components/header/Header.tsx`, `docs/architecture/auth.md`, `docs/architecture/styling.md`,
  `docs/tech-debt.md`
- Supprimer : `src/components/header/components/logged/Logged.tsx`, `Logged.style.tsx`
- Tester : `src/components/header/Header.test.tsx`

**Interfaces** :

- Utilise : `useUser` (tâche 2), `AccountMenu` et `AccountMenuSkeleton` (tâche 3).

- [ ] **Étape 1** : `Header.tsx`, à la place de `Logged` :

  | Session        | Mobile                                          | Grand écran               |
  | -------------- | ----------------------------------------------- | ------------------------- |
  | en chargement  | `AccountMenuSkeleton isCompact`                 | rien                      |
  | connecté       | `AccountMenu isCompact placement="bottom"`      | rien                      |
  | anonyme        | bouton « Se connecter » actuel                  | bouton « Se connecter » actuel |

  L'étiquette d'environnement, le sélecteur de thème et le tiroir ne changent pas.
- [ ] **Étape 2** : supprimer le dossier `header/components/logged/`.
- [ ] **Étape 3** : tests. Le rendu mobile est celui par défaut ; pour le grand écran, `window.matchMedia` renvoie
  `matches: true`, puis est restauré après le test :
    - `hides the sign-in button while initializing` (mobile et grand écran) ;
    - `shows the sign-in button to anonymous visitors` (mobile et grand écran) ;
    - `shows the account on mobile` : bouton « Compte de … » présent ;
    - `leaves the account to the side menu on large screens` : bouton « Compte de … » absent, « Se connecter » absent.
- [ ] **Étape 4** : doc :
    - `auth.md` : « Se connecter » est aussi dans le `Sider` ; les actions du popover sont dans `AccountMenu.tsx` ;
    - `styling.md`, section « Responsive » : le compte est en bas du `Sider`, et dans le `Header` sous `md` ;
    - `tech-debt.md` : remplacer `Logged.tsx` par `AccountMenu.tsx` dans les deux lignes qui le citent.
- [ ] **Étape 5** : vérifier : `grep -rn "Logged" src docs` ne renvoie plus de référence au composant ; les trois
  commandes du profil passent.
- [ ] **Étape 6** : vérifier dans `make dev` : sous 768 px, l'avatar carré ouvre le même contenu et le tiroir est
  inchangé ; au-dessus, l'en-tête n'a plus d'avatar ; connexion complète et rechargement → squelette puis carte, sans
  « Se connecter » entre les deux ; avec un compte lié, « Voir ma fiche » ouvre la bonne fiche.
- [ ] **Étape 7** : commit `feat(header): keep the account in the header on mobile only`.

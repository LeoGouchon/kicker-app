# Persona Sécurité : nouvelle identité visuelle

## Ce que je retiens

### Rôles et accès

La feature ne change aucun droit. Ce que chaque rôle voit, peut faire ou se voit refuser reste identique avant et après
le restyle :

- les actions réservées à l'administrateur (recalculer les ELO, inviter, actions sur une carte de match) restent
  masquées pour les autres rôles ;
- les entrées de menu et les routes réservées aux modérateurs et administrateurs gardent leur garde actuelle ;
- un restyle ne doit ni masquer un élément par CSS seulement (il resterait dans le DOM) ni rendre visible un élément
  jusque-là conditionné à un rôle. Le backend reste l'unique garant.

### Données et contrats

- Aucune donnée nouvelle lue, écrite ou affichée ; aucun nouvel endpoint.
- Les polices sont **auto-hébergées** : elles sont empaquetées avec l'application et servies par le même domaine. Aucune
  requête vers un CDN de polices (Google Fonts ou autre), donc pas de fuite d'adresse IP vers un tiers à ce titre.
  Cela vaut pour toute police retenue après le changement de direction néobrutaliste (Q26) : si les polices changent,
  elles restent auto-hébergées (décision Q10) et sous une licence libre compatible (OFL ou équivalente).
- **Police de symboles (Q50 a, Q55 a)** : un seul petit fichier de police auto-hébergé, qui contient les 7 symboles,
  extrait de Noto Sans Symbols 2 seule (licence OFL 1.1). Conditions de sécurité et de licence :
  - le fichier est servi par l'app comme les autres polices, sans aucun appel à un CDN ;
  - le texte de la licence OFL de Noto Sans Symbols 2 est versionné à côté du fichier extrait, avec la mention du
    copyright d'origine. La police source, sa version et son adresse officielle de téléchargement sont notées, ainsi
    que la commande d'extraction. On peut ainsi régénérer le fichier et vérifier qu'il correspond, puisqu'un binaire
    versionné ne se relit pas en revue ;
  - un sous-ensemble est une « version modifiée » au sens de l'OFL : s'il reprenait un nom de police réservé, il
    devrait porter un autre nom. À vérifier dans la licence de Noto Sans Symbols 2 au moment de l'extraction ;
  - `subset-font` est une dépendance de développement. On la lance à la main pour régénérer le fichier : elle ne
    tourne ni à l'installation, ni au build, ni dans le navigateur, et n'est pas embarquée dans l'app.
- Deux dépendances npm ajoutées, de la famille Fontsource, sous licence OFL 1.1 (compatible avec un usage et une
  redistribution dans l'application, sans obligation sur notre code).
- Les pages plein écran (retour de connexion, retour de déconnexion, invitation) n'utilisent plus d'image distante :
  la photo Unsplash est remplacée par un fond local, dans le style de la nouvelle identité (décision Q17). Plus
  aucune ressource n'est chargée depuis un tiers.
- Le bandeau d'environnement du header (« Dev mode » / « Current live! ») n'expose rien de sensible : il dépend
  d'une variable de build publique. Le restyle peut le garder, le restyler ou le retirer sans enjeu de sécurité.

### Critères d'acceptation (angle sécurité)

- [ ] Aucune requête réseau vers un domaine de polices tiers : prouvé par l'onglet Réseau du navigateur sur l'accueil,
  après build ; moyens : aucun.
- [ ] Les éléments réservés à l'administrateur restent absents pour un utilisateur non administrateur et non connecté :
  prouvé par une vérification en conditions réelles (popover de l'avatar, carte de match, menu) ; moyens : un compte
  administrateur et un compte joueur.
- [ ] Aucune requête vers `unsplash.com` (ni vers aucun autre domaine tiers) sur `/invite` et sur l'écran d'erreur
  de `/auth/callback` : prouvé par l'onglet Réseau en session locale ; moyens : un compte administrateur.
- [ ] Le fichier de symboles est servi par l'app (onglet Réseau : même origine) et accompagné de la licence OFL de
  Noto Sans Symbols 2 : prouvé par l'onglet Réseau et la relecture du dossier versionné ; moyens : aucun.
- [ ] `subset-font` figure dans les `devDependencies` et dans aucun script lancé à l'installation ou au build : prouvé
  par `package.json` ; moyens : aucun.
- [ ] Les deux nouvelles dépendances ont une licence OFL 1.1 et proviennent du registre npm public : prouvé par
  `package-lock.json` ; moyens : aucun.

## Faits trouvés

- Polices importées depuis les paquets npm, pas depuis un CDN (`src/main.tsx:1-2` dans la maquette).
- Les fichiers `.woff2` sont référencés en chemin relatif dans le CSS du paquet, donc embarqués par Vite
  (`node_modules/@fontsource-variable/unbounded/index.css:7`).
- `@fontsource-variable/jetbrains-mono` et `@fontsource-variable/unbounded` 5.3.1, licence `OFL-1.1`, dépôt
  `github.com/fontsource/font-files`, résolus depuis `registry.npmjs.org` avec hash d'intégrité (`package-lock.json`).
- `subset-font` 2.10.0 : licence BSD-3-Clause, dépôt `github.com/papandreou/subset-font`, mainteneur unique
  (papandreou), dernière publication 2026-12-01, donc maintenu. Dépendances : `harfbuzzjs` 1.6.4 (MIT AND Zlib, projet
  officiel HarfBuzz, en WebAssembly, sans binaire natif), `fontverter` 2.1.0 (BSD-3-Clause, même auteur),
  `wawoff2` 2.0.1 (MIT), `woff2sfnt-sfnt2woff` 1.0.0 (MIT), `p-limit` 3 (MIT), `pako` 1 (MIT), `argparse` 2
  (Python-2.0). **Aucun de ces paquets n'a de script `preinstall`, `install` ou `postinstall`** : rien ne s'exécute à
  l'installation (`npm view <paquet> scripts`, consulté le 2026-12-20). Paquet non encore installé dans le dépôt.
- `@fontsource/jetbrains-mono` et `@fontsource/noto-sans-symbols-2` 5.3.1 : licence `OFL-1.1` sur npm. Les paquets
  Fontsource sont déjà découpés par plage Unicode et peuvent ne pas contenir `◇◈◆❖✦▲▼` : la source de
  l'extraction est plutôt le fichier complet publié par le projet Noto (Q55 : Noto Sans Symbols 2 seule).
- Le dossier `dist/` local ne contient que des `.woff2` Fontsource : aucun fichier de police tiers n'y est ajouté à
  ce jour.
- Aucune CSP ni en-tête de sécurité : `vercel.json` ne contient qu'une réécriture SPA, `index.html` aucune balise
  `<meta http-equiv>`. Rien à adapter pour les polices ; une CSP future devra seulement autoriser `font-src 'self'`.
- Aucun `Referrer-Policy` défini : le navigateur applique `strict-origin-when-cross-origin`, donc une requête vers un
  tiers n'emporte que l'origine, pas le `?code=&state=` de `/auth/callback`.
- Image distante Unsplash (premium, en hotlink) chargée en fond (`src/components/fullscreenPage/FullscreenPage.style.tsx:19`),
  utilisée sur `/auth/callback`, `/auth/logout-callback` et `/invite`
  (`src/modules/auth/AuthCallbackPage.tsx:20`, `src/modules/auth/LogoutCallbackPage.tsx:19`, `src/modules/invite/Invite.tsx:40`).
  Chaque visite envoie l'IP du visiteur à Unsplash. Non listé dans `docs/tech-debt.md`. Remplacée par un fond local (Q17).
- Écart avec la note de l'utilisateur sur Q17 (« la page n'apparaît même plus grâce à l'identity server ») : c'est
  vrai en partie seulement. `/auth/callback` ne s'affiche qu'un instant (spinner) pendant l'échange du code, mais
  reste visible en cas d'erreur (`src/modules/auth/AuthCallbackPage.tsx:14-31`). Surtout, `/invite` est une page
  administrateur de l'app, toujours rendue dans `FullscreenPage` (`src/routes/index.tsx:73-78`,
  `src/modules/invite/Invite.tsx:40`). Le composant sert donc encore et la décision Q17 garde son objet.
- Bandeau d'environnement piloté par `VITE_MODE` (`src/utils/envChoice.ts:1`, `src/components/header/Header.tsx:28-29`).
- Éléments réservés à un rôle : popover avatar (`src/components/header/components/logged/Logged.tsx:44`), carte de
  match (`src/modules/history/components/MatchCard.tsx:152`), menu (`src/hooks/useMenuItems.tsx:18`), colonnes
  d'historique (`src/components/HistoryColumns.tsx:10`), routes (`src/routes/index.tsx:57,66,75`). Tous sont
  conditionnés en JSX (rendu absent), pas par CSS ; la maquette n'y touche pas.
- Thème lu depuis `localStorage.theme` sans validation (`src/context/ThemeProvider.tsx:31`) : une valeur inattendue
  retombe sur le comportement clair, sans risque d'injection.
- Liens du footer en `target="_blank"` sans `rel` (`src/components/footer/Footer.tsx:19-25`) : les navigateurs
  actuels appliquent `noopener` par défaut, risque négligeable ; hors périmètre.

## Questions ouvertes

- aucune (Q17 tranchée : fond local)

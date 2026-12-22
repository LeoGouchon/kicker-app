# Brief : nouvelle identité visuelle

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Branche** : `style/visual-identity`
- **Date** : 2026-12-20

## Besoin

Kicker-App a l'apparence par défaut d'antd : bleu antd, police système, cartes et tableaux génériques. On dirait un
back-office, pas une application de baby-foot. Le demandeur veut une identité propre, obtenue d'abord par les outils
d'antd (tokens, tokens de composant, styles sémantiques du `ConfigProvider`). Tous les joueurs, connectés ou non, la
voient sur tous les écrans.

## Solution retenue

Un **néobrutalisme moderne, esprit néobanque** : typographie forte, gros chiffres, beaucoup d'air, couleur rare et
porteuse de sens. Aucune URL, aucun parcours ni aucune donnée ne change.

- **Palette « forêt et lime »** : des neutres teintés remplacent le noir et le blanc purs (en sombre, un quasi-noir
  neutre : amendement du 21/12/2026, voir plus bas).

  | Rôle                       | Sombre (défaut)      | Clair                            |
  | -------------------------- | -------------------- | -------------------------------- |
  | Page                       | `#0d0e0e`            | `#eef3e8`                        |
  | Conteneur                  | `#161817`            | `#f9fbf5`                        |
  | Texte, encre               | `#eceeed`            | `#10291b`                        |
  | Texte secondaire           | `#a2a8a5`            | `#4a6352`                        |
  | Action (jaune)             | `#ffd83d`            | `#ffd83d` en aplat, encre `#10291b` en texte |
  | Accent (framboise)         | `#ec79ba`            | `#b82e7c`                        |
  | Positif (lime)             | `#b6f36a`            | `#b6f36a` en fond, `#2f6b12` en texte |
  | Défaite, perte (terracotta)| `#e2725b`            | `#a8482a`                        |
  | Sommet de succès (ambre)   | `#f2a93b`            | `#8f5400`                        |
  | Or du sommet (dégradé)     | `#ffd83d` → `#f2a93b`, icône `#0d0e0e` | idem                |
  | Échelle des niveaux (gris, sarcelle, bleu, violet, framboise) | `#6f7772` `#239a9a` `#619eea` `#bd9afb` `#faa5d5` | `#808884` `#248a8a` `#326eb7` `#6e4aa4` `#8e2269` |

- **Une couleur, un sens** :
    - **lime** = positif uniquement : victoire, gain d'ELO, haut de classement ;
    - **terracotta** = négatif uniquement : défaite, perte d'ELO, bas de classement ;
    - **ambre** = sommet d'un succès uniquement ;
    - **dans un succès** (amendement du 22/12/2026, demande de l'utilisateur) : le framboise termine la rampe des
      niveaux et le jaune ouvre le dégradé or du sommet. Ils n'y sont **jamais un aplat ni un texte** : seulement
      symbole, jauge, liseré, fond légèrement teinté ou dégradé. Une action reste un aplat jaune uni ou un texte ;
    - **jaune** = action : boutons primaires, liens, sélection, focus, item actif du menu latéral. En clair, le jaune
      n'est qu'un aplat (boutons primaires, segment choisi) ; liens, focus et contrôles cochés passent en encre ;
    - **framboise** = accent réservé à la saison en cours des courbes ELO.
- **Amendement du 21/12/2026** (demande de l'utilisateur pendant la revue navigateur) : l'interface était jugée trop
  monochrome et le sombre trop vert. Azur (207°) et magenta (327°) complètent la triade chromatique du lime (87°) ;
  le fond sombre devient un quasi-noir neutre ; le menu latéral reste forêt. Les résultats des derniers matchs
  s'écrivent « V » et « D » (pastilles lime et terracotta) au lieu de ▲ et ▼, jugés illisibles.
- **Amendement du 22/12/2026** : la triade du lime (azur, magenta) ne plaît pas. Les couleurs viennent désormais du
  carré du vert forêt du menu (146°) : jaune vif (56°) pour l'action, framboise (326°) pour l'accent. Choix fait sur
  une comparaison de quatre harmonies (complémentaire, analogue, triade, carré) puis de trois variantes avec du jaune.
- **Amendement du 22/12/2026 (cartes de l'accueil)** : la carte framboise tranchait trop. « Enregistrer un nouveau
  match » passe en vert forêt avec un titre jaune (action), sans icône ; « Comprendre les points » devient une carte
  neutre.
- **Formes** : trait de 1 px, rayon de 7 px, pas d'ombre dure. Espacements actuels conservés, sans effet de grille ni
  trame de points.
- **Typographie** : JetBrains Mono pour le texte, à 14 px partout (amendement du 21/12/2026 : 13 px jugé trop petit). Unbounded pour les titres (graisse 500 à 600) et les
  chiffres-clés (700, chiffres tabulaires). Étiquettes en petites capitales espacées sur les en-têtes de tableau et les
  titres de carte et de statistique. Les chiffres-clés passent par le `Statistic` d'antd, habillé une seule fois.
- **Thèmes** : clair et sombre. Un nouveau visiteur arrive en sombre ; un choix mémorisé est respecté. Le menu latéral et
  le tiroir mobile restent dans la teinte la plus sombre de la famille, quel que soit le thème. Sous `md`, où le menu
  latéral disparaît, la barre d'en-tête prend cette même teinte (amendement du 22/12/2026).
- **Podium** (classement, tableaux de duo), tout en encre, place toujours écrite :
    - 1re place : aplat inversé ;
    - 2e place : contour plein ;
    - 3e place : contour pointillé ;
    - place ordinaire : chiffre seul.
- **Haut et bas de classement** (duos) : contour lime ou terracotta, avec l'étiquette écrite et sans flèche.
- **Résultats** : petit aplat lime ▲ pour un gain, terracotta ▼ pour une perte ; pastille lime « V » pour une victoire,
  terracotta « D » pour une défaite.
  « = 0 » et « – » restent neutres.
- **Rareté des succès** : voir les règles métier. Elle se lit par la teinte, les crans de la jauge en segments et un
  symbole en losange.
- **Courbes ELO** : saison en cours en framboise, saison précédente en encre. Les suivantes varient en intensité et en type
  de trait (plein, tireté, pointillé).
- **Écrans** :
    - signature appliquée à l'habillage (menu, en-tête, fond), à l'accueil, au classement, à la fiche joueur et au
      nouveau match ;
    - les autres pages héritent seulement du thème, et leurs défauts flagrants sont corrigés ;
    - les pages plein écran (connexion, déconnexion, invitation) remplacent la photo Unsplash par un fond local.
- **Mobile** : les largeurs de colonnes s'adaptent au téléphone ; un tableau encore trop large peut défiler
  horizontalement.

## Rôles et accès

Aucun droit ne change. Chaque rôle voit le nouveau style sur les écrans auxquels il a déjà accès.

| Rôle       | Voit                                                                                 | Peut faire                       | Est refusé                    |
| ---------- | ------------------------------------------------------------------------------------ | -------------------------------- | ----------------------------- |
| Anonyme    | accueil, historique, classement, fiche joueur, duo, mathématiques, saisie publique, 404 | inchangé                         | inchangé                      |
| User       | idem, plus la saisie d'un match connecté                                             | inchangé                         | inchangé                      |
| Modérateur | idem, plus les écrans d'administration par URL                                       | inchangé                         | inchangé                      |
| Admin      | idem, plus le menu Admin, l'invitation, la suppression d'un match                    | inchangé                         | inchangé                      |

Un élément réservé reste conditionné dans le rendu, jamais masqué par CSS seulement.

## Scénarios

1. En tant que joueur, je veux une application à l'identité marquée, afin qu'elle ne ressemble plus à un back-office
   antd générique.
2. En tant que joueur, je veux lire d'un coup d'œil ce qui est bon ou mauvais (victoire, défaite, gain, perte, place
   sur le podium, rareté d'un succès), afin que le nouveau style ne brouille pas le sens des couleurs.
3. En tant que joueur, je veux voir où j'en suis dans chaque succès et quand j'approche de son dernier niveau, afin de
   savoir ce qu'il me reste à atteindre.
4. En tant que nouveau visiteur, j'arrive en thème sombre ; en tant qu'utilisateur existant, je retrouve mon thème.
5. En tant qu'utilisateur au clavier, je peux atteindre et activer les cartes de l'accueil, avec un focus visible.

## Données et contrats

- Aucun endpoint touché, aucune donnée nouvelle lue ou écrite. La rareté utilise des données déjà reçues : le niveau
  atteint et la liste des niveaux du succès.
- Nombre de niveaux par succès côté backend, aujourd'hui : 11 (sommet d'ELO), 9 (matchs joués), 7 (victoires), 6
  (partenaires différents), 5 (succès de podium). Le contrat ne fixe ni minimum ni maximum : le front doit marcher
  pour tout total.
- Nouvelles dépendances :
    - polices JetBrains Mono et Unbounded via Fontsource, en OFL 1.1, servies par l'app ;
    - un sous-ensemble de **Noto Sans Symbols 2**, version 2.008, OFL 1.1, sans nom de police réservé. Il ne contient
      que `◇ ◈ ◆ ❖ ✦ ▲ ▼` (quelques Ko) et est versionné avec sa licence, son copyright, sa source, sa version et la
      commande qui le régénère. Il prend un nom de famille CSS propre au projet ;
    - `subset-font` en dépendance de développement, lancé à la main, jamais à l'installation, au build ni dans l'app.
- Plus aucune ressource tierce : plus de CDN de police, plus d'image Unsplash.

## Règles métier et cas limites

- **Sens des couleurs** :
    - le sens ne repose jamais sur la couleur seule : ▲ / ▼, la place écrite et le texte du niveau le portent aussi ;
    - le lime ne sert jamais de décor ni d'action ;
    - le terracotta ne sert jamais à l'action.
- **Podium** :
    - la 1re place se voit au premier coup d'œil ;
    - les 2e et 3e se distinguent d'une place ordinaire, et l'ordre se perçoit sans la couleur ;
    - des ex æquo ont le même rendu.
- **Rareté relative au succès** (écart accepté à « style seul », voir Décisions). Pour un succès à N niveaux :
    - **dernier niveau (sommet)** : ambre, symbole `✦`, tous les crans ; ses surfaces (fond, pastilles) passent en
      dégradé or, du jaune à l'ambre ;
    - **avant-dernier niveau** : framboise, dernier repère de l'échelle, symbole `❖` ;
    - **niveaux 1 à N − 1** (amendement du 22/12/2026, échelle « rareté de jeu » choisie sur comparaison) : une teinte
      propre à chaque niveau sur l'échelle gris → sarcelle → bleu → violet → framboise, répartie régulièrement selon le
      total (le niveau 1 sur le gris, l'avant-dernier sur le framboise, mélange OKLCH entre deux repères). Sur 6
      niveaux, les niveaux 1 à 5 tombent chacun sur un repère. Le contraste monte avec le niveau dans les deux modes.
      Les niveaux 1 à N − 2 Ils sont groupés par symbole : on pose m = N − 2 ; le groupe bas `◈` compte round(2m/3)
      niveaux, et le groupe haut `◆` prend le reste.

      | Niveaux | Groupes (bas, haut, avant-dernier, sommet) |
      | ------- | ------------------------------------------ |
      | 1       | sommet seul                                |
      | 2       | avant-dernier, sommet                      |
      | 3       | 1, —, 2, 3                                 |
      | 4       | 1, 2, 3, 4                                 |
      | 5       | 1-2, 3, 4, 5                               |
      | 6       | 1-3, 4, 5, 6                               |
      | 7       | 1-3, 4-5, 6, 7                             |
      | 9       | 1-5, 6-7, 8, 9                             |
      | 11      | 1-6, 7-9, 10, 11                           |

    - **crans** : autant que le rang du niveau, sur un total de N ;
    - **rendu unique par niveau** : deux niveaux d'un même succès n'ont jamais le même rendu. Le symbole est partagé
      dans un groupe, mais la teinte et les crans changent à chaque niveau. Pour un succès long, les teintes voisines
      se distinguent à peine à l'œil : ce sont les crans qui rendent la progression visible ;
    - **intensité qui monte avec le rang** (ajout du 22/12/2026, retour de revue « pas assez de contraste ») : la
      part de la couleur de rareté dans le fond de la carte et du panneau de détail vaut 0 % au niveau 0, de 3 à
      10 % le long de la rampe, 14 % à l'avant-dernier et 18 % au sommet (plafond qui garde le texte secondaire
      au-dessus de 4,5:1). L'icône de fond suit la même intensité. Le sommet a en plus un liseré épais, une pastille
      d'icône en dégradé or (icône découpée en quasi-noir) et une pastille de niveau plus teintée, en dégradé or ;
    - **niveau 0** : éteint (`#3a5243` en sombre, `#c2cec5` en clair), symbole `◇`, aucun cran, « Non obtenu » écrit ;
    - **texte** : « Niveau n / total » ou « Non obtenu » reste écrit et lu par les lecteurs d'écran. Le symbole est
      décoratif ;
    - **pas de confusion** : un succès n'utilise ni le lime, ni le terracotta, ni l'aplat inversé de la 1re place.
- **Cas limites de la rareté** :
    - un succès à 1 niveau n'a pas d'avant-dernier ;
    - un niveau reçu supérieur au total prend le rendu du sommet, sans planter ;
    - une liste de niveaux vide ne fait pas planter le rendu ;
    - un succès ajouté par le backend avec un autre total marche sans changement du front ;
    - si un seuil est ajouté au-dessus du dernier niveau, le joueur perd le signe du sommet, conformément au glossaire
      (un succès suit le catalogue en vigueur).
- **Thème mémorisé** : une valeur inconnue ou corrompue retombe sur le sombre.
- **Graphique par saison** : 1 à 8 saisons lisibles. Au-delà, la suite de couleurs et de traits reboucle sans planter.

## États et erreurs

- **Succès** : les écrans s'affichent dans le nouveau style, en clair et en sombre.
- **Vide** : les états `Empty` restent lisibles avec la nouvelle palette.
- **Erreur** : notifications et `Result` restent lisibles dans les deux thèmes. L'écran d'erreur de `/auth/callback`
  utilise le fond local.
- **Chargement** : les squelettes restent lisibles, y compris celui de la carte de succès. La police de repli peut
  apparaître un instant au premier chargement, ce qui est toléré.
- Une carte de l'accueil désactivée reste distinguable d'une carte active.

## Tests

Selon la règle du profil, la logique pure créée ou modifiée a un test colocalisé :

- **configuration du thème** : mêmes clés dans les deux modes, algorithme, polices ;
- **contraste WCAG**, avec une fonction pure de ratio, testée elle aussi :
    - ≥ 4,5:1 pour le texte : texte principal et secondaire sur la page et sur le conteneur, texte sur l'aplat
      d'action, encre sur le lime, texte positif, terracotta, aplat inversé de la 1re place, menu latéral,
      « Non obtenu » ;
    - ≥ 3:1 pour les éléments graphiques : contours du podium, contours haut et bas, focus, bordures de champ et de
      bouton, courbes, chaque teinte de rareté de 1 à N ;
- **rendu de rareté** : une fonction pure (niveau, total) → teinte, crans, symbole. Elle est testée par une table de cas
  pour 1, 2, 3, 5, 6, 7, 9 et 11 niveaux, qui vérifie :
    - le sommet seul, l'avant-dernier seul ;
    - les groupes contigus ;
    - les crans égaux au niveau ;
    - une teinte unique par niveau et une rampe au contraste strictement croissant ;
    - l'unicité du rendu ;
    - le niveau 0 ;
    - un niveau supérieur au total et une liste vide.

  Les tests actuels de la couleur de rareté sont réécrits ;
- **couleurs des graphiques** (`chart.ts`) : la saison en cours en lime, la précédente en encre, chaque combinaison
  unique jusqu'à 8 saisons, ≥ 3:1, et le rebouclage au-delà ;
- **composants** :
    - les cartes de l'accueil sont focusables et activables avec Entrée et Espace ;
    - le composant « symbole » rend le bon glyphe et est masqué aux lecteurs d'écran ;
- **visuel** : vérification en conditions réelles, sans snapshot.

## Critères d'acceptation

- [ ] `npm run lint`, `npm run build` et `npm test` passent : prouvé par les commandes du profil ; moyens : aucun.
- [ ] Contrastes AA sur toutes les paires listées, dans les deux thèmes : prouvé par le test unitaire de contraste ;
  moyens : aucun.
- [ ] Un nouveau visiteur arrive en sombre, et un choix mémorisé est respecté : prouvé par un test unitaire et par une
  vérification en navigation privée ; moyens : aucun.
- [ ] Graphiques et tags sur les couleurs du thème (plus de `'green'`/`'red'` ni de `hsla` en dur) : prouvé par le
  test de `chart.ts` et la revue du diff ; moyens : aucun.
- [ ] Plus aucune couleur propre de médaille ni de rareté (or, argent, bronze, `--ant-green/blue/purple/magenta/red/gold`
  dans les succès) : prouvé par la revue du diff et une recherche dans `src/` ; moyens : aucun.
- [ ] Podium : 1re, 2e et 3e distinguables sans la couleur, ex æquo au même rendu : prouvé par une vérification en
  conditions réelles sur le classement (clair, sombre, 375 px) et une capture en niveaux de gris ; moyens : aucun.
- [ ] Rareté relative : prouvée par la table de cas unitaire, le test de composant, et la vérification d'une fiche
  joueur avec un succès au dernier niveau, un à l'avant-dernier et un à 0 (capture en niveaux de gris) ; moyens : un
  joueur qui couvre ces cas, sinon le test unitaire seul.
- [ ] Symboles `◇ ◈ ◆ ❖ ✦ ▲ ▼` rendus par le sous-ensemble auto-hébergé, jamais en emoji, chiffres alignés dans les
  colonnes avec ou sans symbole :
    - prouvé sous Windows dans Chrome : police réellement utilisée relevée, et position du premier chiffre identique à
      ± 0,5 px sur des lignes ▲, ▼ et « = 0 » ;
    - Android et iOS : checklist de l'utilisateur, sur ses appareils.
- [ ] Victoire, défaite, gain et perte lisibles sans la couleur : prouvé par une vérification en conditions réelles et
  une capture en niveaux de gris ; moyens : aucun.
- [ ] Cartes de l'accueil utilisables au clavier, avec un focus visible : prouvé par le test de composant et un essai au
  clavier dans le navigateur ; moyens : aucun.
- [ ] Plus rien d'antd par défaut sur chaque écran : pas de bleu `#1677ff`, pas de police système, pas d'ombre floue
  antd, pas de rayon d'origine ; titres et chiffres-clés en Unbounded, surfaces en neutres teintés, lime et terracotta
  seulement sur les petits éléments de sens. Prouvé par une vérification en conditions réelles, écran par écran ;
  moyens : aucun.
- [ ] Graphique par saison lisible avec 1, 2, 3 et 8 saisons : prouvé par le test de `chart.ts` et une fiche joueur
  qui a assez de saisons ; moyens : un joueur avec au moins 3 saisons éligibles, idéalement 8.
- [ ] Les 14 routes lisibles en clair, en sombre et à 375 px, sans contenu coupé : prouvé par une vérification en
  conditions réelles ; moyens : un compte admin pour les écrans admin, sinon checklist de l'utilisateur.
- [ ] États chargement, vide et erreur cohérents : prouvé par une vérification en conditions réelles, quand on peut les
  provoquer ; moyens : aucun.
- [ ] Aucune requête vers un domaine tiers (polices, Unsplash), y compris sur `/invite` et l'écran d'erreur de
  `/auth/callback` : prouvé par l'onglet Réseau en session locale ; moyens : un compte admin pour `/invite`.
- [ ] Le fichier de symboles est servi par l'app, avec sa licence OFL, sa source et sa commande versionnées : prouvé
  par l'onglet Réseau et la relecture du dossier ; moyens : aucun.
- [ ] `subset-font` figure en `devDependencies`, dans aucun script d'installation ni de build, et les dépendances de
  polices sont en OFL 1.1 depuis le registre npm public : prouvé par `package.json` et `package-lock.json` ; moyens :
  aucun.
- [ ] Les éléments réservés à l'admin restent absents pour un joueur et un anonyme : prouvé par une vérification en
  conditions réelles (popover de l'avatar, carte de match, menu) ; moyens : un compte admin et un compte joueur.
- [ ] Rendu validé par le demandeur :
    - captures PC (1440 px) et mobile (375 px) au minimum ;
    - une session locale (`make dev`, port 5173) laissée ouverte pour sa vérification manuelle ;
    - moyens : un navigateur pilotable pour les captures, sinon c'est le demandeur qui fait le parcours.

## Hors périmètre

- Toute modification de données, d'API, de droits ou de parcours, et tout réagencement de contenu.
- La rareté selon la part des joueurs, qui ne change pas.
- Les tailles proportionnelles à l'écran : les tailles restent fixes en px.
- Les lignes de grille prolongées hors des cartes et la trame de points.
- Les libellés déjà en dette (« Codes matchs », bandeau « Dev mode / Current live! »), et l'incohérence entre le menu
  admin et les routes ouvertes aux modérateurs.
- La migration de `src/modules/` vers `src/pages/`.
- Les 72 `style={{}}` existants, qui restent en dette, sauf dans les fichiers touchés.
- Une CSP et des en-têtes de sécurité.

## Décisions

Les numéros renvoient à `cadrage/tours.md`.

- **Périmètre** : thème global, plus une signature sur l'habillage, l'accueil, le classement, la fiche joueur et le
  nouveau match (Q1, Q18). Style seul, sans réagencement (Q5).
- **Thèmes** : clair et sombre, sombre par défaut pour un nouveau visiteur (Q2). Menu latéral sombre dans les deux
  thèmes (Q24).
- **Direction** : néobrutalisme modernisé, esprit néobanque, couleur rare (Q26, Q37, Q40). Palette « forêt et lime »
  en neutres teintés (Q41). Pas de grille, espacements actuels conservés (Q30). Tailles fixes, abandon du
  proportionnel (Q34 à Q39).
- **Couleurs de sens** :
    - une couche à part (Q29) ;
    - plus d'or, d'argent, de bronze ni de couleurs de rareté (révision de Q4 et Q29) ;
    - podium et rareté à l'encre (Q43) ;
    - terracotta pour la défaite (Q42, Q43), ambre pour le sommet (Q54).
- **Rareté** : relative au succès (Q48) ; sommet au dernier niveau (Q45) ; groupes de symboles relatifs (Q44, Q52) en
  losanges (Q53) ; rendu unique par niveau, porté par la teinte et les crans (Q51). **Écart accepté** à « style
  seul » (Q5) : c'est une nouvelle règle métier d'affichage, demandée explicitement par le demandeur.
- **Typographie** : JetBrains Mono et Unbounded (Q19, Q33), Unbounded aussi pour les titres et les chiffres-clés
  (Q20), texte à 13 px (Q23, relevé à 14 px par l'amendement du 21/12/2026), chiffres-clés sur `Statistic` (Q27).
- **Symboles** : Unicode autorisés, ▲ ▼ pleins (Q47), servis par un sous-ensemble auto-hébergé (Q50) de Noto Sans
  Symbols 2, dans un composant « symbole » de largeur fixe (Q55).
- **Polices** : auto-hébergées, sans CDN (Q10).
- **Technique** :
    - variables `--kicker-*` sur `:root` par un `<Global>` emotion, exception écrite à la règle du CSS global (Q7,
      convention) ;
    - zones recolorées par un `ConfigProvider` imbriqué dans un composant « panneau », sans `!important` (Q8,
      convention) ;
    - graphiques et tags sur les couleurs du thème (Q15, convention) ;
    - courbes par intensité et type de trait (Q31) ;
    - jauges en segments (Q21).
- **Dettes de la zone** : traitées dans la PR (tags en couleurs prédéfinies, `!important` des fichiers touchés,
  `antd.css`, `App.css`, thème emotion non lu). Les `style={{}}` restent en dette (Q9).
- **Accessibilité** : AA (Q22), test de contraste (Q14), cartes de l'accueil au clavier (Q25).
- **Mobile** : largeurs adaptées, défilement horizontal permis en dernier recours (Q16).
- **Fond local** à la place d'Unsplash (Q17).
- **Preuve de réussite** : checklist « plus d'antd par défaut », captures PC et mobile, session locale ouverte, toutes
  les routes en clair, en sombre et sous 768 px (Q6, Q12, Q13).
- **ADR** : [0009](../../docs/decisions/0009-identite-visuelle-par-configuration-antd.md), identité visuelle par la
  configuration d'antd (Q11). `conventions/styling.md` et `architecture/styling.md` sont mis à jour dans la PR.
- **Jauge des succès** (ajouté à la planification) : la jauge à crans (rang du niveau sur N, toujours visible, 0 cran
  au niveau 0, tous au sommet) s'ajoute à la barre fine de progression vers le prochain niveau, qui reste comme
  aujourd'hui. Aucune information n'est perdue.
- **Maquette existante** (`src/utils/theme.ts`, `ThemeProvider.tsx`, `main.tsx`, styles de l'habillage et de
  l'accueil) : elle porte l'ancienne direction « hardware rétro » (corail et vert). Ses mécanismes (module de thème,
  styles sémantiques, polices Fontsource) sont repris ; sa palette et ses `!important` sont remplacés.

## Glossaire

- **Rareté** (d'un niveau de succès) : nouvelle entrée. C'est la marque qui situe un niveau par rapport au dernier
  niveau de son succès ; elle dépend du numéro du niveau et du nombre de niveaux.
- **Part des joueurs** : son renvoi vers « rareté » est corrigé.
- « Palier » reste un mot à éviter : les groupes de niveaux qui partagent un symbole s'appellent « groupes de
  symboles », une notion de rendu absente du glossaire.

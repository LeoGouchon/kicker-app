# Persona UX : nouvelle identité visuelle

## Ce que je retiens

### Écrans et parcours

- Aucun écran, aucune URL et aucun parcours ne change. Le menu, le fil d'Ariane, les actions et leurs confirmations
  restent les mêmes. On change le style seul, sans réagencement (Q5 a) : aucune information n'est ajoutée, retirée ou
  déplacée.
- Tous les écrans héritent du thème global : polices, palette, rayons, étiquettes en capitales sur les en-têtes de
  tableau et les titres de carte et de statistique, titres en police display.
- Écrans qui portent la signature (Q1 a, Q18 a) :
    - l'habillage : menu latéral, en-tête, fond de page ;
    - l'accueil : carte « Enregistrer un nouveau match » en accent, carte « Comprendre les points » en panneau
      signature ;
    - le classement : podium et rang en chiffres display ;
    - la fiche joueur : bloc ELO en chiffres display, jauges des succès en segments ;
    - le nouveau match : score en chiffres display.

  Ces retouches restent du style (police, couleur, forme) appliqué aux éléments existants : elles sont compatibles
  avec Q5 a.
- L'historique, le duo et l'admin héritent seulement du thème.
- Les pages plein écran (connexion, déconnexion, invitation) perdent la photo Unsplash au profit d'un fond local dans
  l'esprit de la nouvelle identité (Q17 a).
- Deux thèmes. Le sombre devient le défaut des nouveaux visiteurs, et le choix déjà mémorisé est respecté (Q2 b).
- Le menu latéral reste sombre dans les deux thèmes (Q24 a). Le tiroir mobile suit le même parti.
- Police display Unbounded (Q19 a, confirmée par Q33 d) pour les titres et les chiffres-clés (Q20 a) : ELO,
  scores, rang, statistiques, en chiffres tabulaires.
- Jauges en segments sur la progression des succès (Q21 a), avec l'option native d'antd et les couleurs de rareté.
- Texte courant à 13 px partout (Q23 b, confirmé par Q39).
- Mobile (Q16) : on ajuste les largeurs pour le téléphone, et un défilement horizontal reste permis si un tableau est
  trop large.
- **Direction (Q26 autre)** : néobrutalisme en noir et blanc avec touches de couleur. Répartition : 70 % noir et
  blanc, 20 % couleur secondaire, 10 % couleur d'action. Le noir et le blanc bruts sont permis.
- **Couleurs de sens (Q29 a, révisé)** : victoire et défaite restent des petits éléments doublés de ▲ ou ▼. Médailles
  et rareté rejoignent les teintes du thème.
- **Pas de grille (Q30 autre)** : les espacements actuels entre composants sont conservés, sans lignes prolongées.
- **Palette (Q37 puis Q40 autre)** : base néobanque issue de Q40 a :
    - typo forte, gros chiffres, beaucoup d'air, trait de 1 px, rayon de 6 à 8 px, pas d'ombre dure ;
    - une seule couleur vive, au sens « positif », et l'action dans l'encre pleine.
- Le néon `#24f589` n'est plus imposé.
- Neutres teintés : le noir et le blanc purs cèdent la place à une famille de couleur :
    - en clair, l'encre (texte, traits, aplats, boutons pleins, menu latéral) devient une couleur très foncée ;
    - en sombre, le fond devient une version très sombre de la même couleur, et le texte une teinte très pâle de la
      même famille.
- **Famille (Q41 a)** : forêt et lime, première lecture.
    - Sombre : page `#0c1a12`, conteneur `#13251a`, texte `#e6f2e4`, secondaire `#9fb8a6`, accent lime `#b6f36a`.
    - Clair : page `#eef3e8`, conteneur `#f9fbf5`, encre `#10291b`, secondaire `#4a6352`. Le lime n'y apparaît qu'en
      fond, et le positif en texte est `#2f6b12`.
    - Le lime ne sert qu'au positif : victoire ▲, gain d'ELO, saison en cours des courbes. Il n'apparaît ni sur
      l'item actif du menu, ni sur les cartes de l'accueil, ni sur les boutons (contrainte Métier).
    - L'action est en aplat d'encre plein. L'item actif du menu est marqué en encre : barre latérale pâle et texte
      gras.
    - « = 0 » et « – » restent neutres. Si le terracotta porte la défaite, il ne sert jamais à l'action.
- **Couleurs spéciales retirées (révision de Q4 et Q29)** : médailles or, argent, bronze et échelle de rareté des
  succès passent dans les teintes forêt et lime.
- **Médailles, rareté et défaite (Q43 a, Q42 tranchée)** :
    - **Podium en encre** : la 1re place en aplat inversé, la 2e en contour plein, la 3e en contour pointillé, une
      place ordinaire sans badge. La place reste écrite, et des ex æquo ont le même rendu.
    - **Rareté** :
        - une rampe du gris-vert vers l'encre, doublée par le nombre de crans de la jauge ;
        - la rampe est relative au succès (Q48 b) : le dernier niveau de chaque succès est le sommet, les autres sont
          répartis selon leur rang ;
        - les symboles marquent des groupes de symboles, plus larges en bas, avec le dernier niveau seul (Q44 autre) ;
        - le signe du sommet va au dernier niveau de chaque succès (Q45 b). C'est une nouvelle règle métier,
          acceptée en écart à Q5 ;
        - l'avant-dernier niveau signale qu'on approche du sommet (ajout de Q45) ;
        - caractères Unicode autorisés (Q47 autre), ▲ ▼ pleins pour le gain et la perte d'ELO ;
        - **groupes de symboles en losanges (Q53 a)** :
            - `◇` pour non obtenu, `◈` pour le groupe bas, `◆` pour le groupe haut, `❖` pour l'avant-dernier,
              `✦` pour le sommet ;
            - règle de découpage, validée avec QA : pour un succès à N niveaux, on pose m = N − 2 ; le groupe bas
              compte round(2m/3) niveaux (2m/3 ne tombe jamais sur un demi, donc l'arrondi n'est jamais ambigu) ;
              le groupe haut prend le reste ; puis viennent l'avant-dernier et le sommet, chacun seul ;
            - exemples :
                - 1 niveau → sommet seul ;
                - 2 niveaux → avant-dernier | sommet ;
                - 3 niveaux → 1 | 2 | 3 (pas de groupe haut) ;
                - 4 niveaux → 1 | 2 | 3 | 4 ;
                - 5 niveaux → 1-2 | 3 | 4 | 5 ;
                - 6 niveaux → 1-3 | 4 | 5 | 6 ;
                - 7 niveaux → 1-3 | 4-5 | 6 | 7 ;
                - 9 niveaux → 1-5 | 6-7 | 8 | 9 ;
                - 11 niveaux → 1-6 | 7-9 | 10 | 11 ;
            - un symbole peut être partagé dans un groupe (Q51 a) ;
        - **symboles servis par un petit fichier de police auto-hébergé (Q50 a)** : un extrait de Noto Sans Symbols 2,
          seule police à contenir les 7 symboles `◇◈◆❖✦▲▼` (fait relevé par Tech). Ces glyphes sont environ deux fois
          plus larges que JetBrains Mono ; ils s'affichent dans un composant « symbole » à largeur fixe pour garder
          l'alignement ;
        - **rendu unique par niveau (Q51 a)**, porté par la teinte et les crans ;
        - **couleurs des derniers niveaux (Q54 a)** : le sommet est en ambre (`#f2a93b` en sombre, `#8f5400` en
          clair) et l'avant-dernier en ambre atténué (`#99742e` en sombre, `#aa7e3d` en clair). La défaite garde le
          terracotta ;
        - **rampe d'encre recalculée selon le total du succès** : les niveaux 1 à N − 2 sont répartis régulièrement
          du gris-vert à l'encre pleine. Ainsi, chaque niveau a sa propre teinte quel que soit le total ;
        - le niveau 0 est éteint et porte « Non obtenu ».
    - « Rareté » est reformulée dans le glossaire (Q46 a).
    - **Défaite et perte d'ELO** : terracotta ▼, qui ne sert jamais à l'action.
    - **Haut et bas de classement (duo)** : contour lime ou terracotta, avec une étiquette écrite et sans flèche.
- **Police display (Q33 d)** : Unbounded est gardée, pour les titres et les chiffres-clés.
- **Tailles fixes (Q39 Tech autre)** : la question des proportions est caduque (Q34 à Q39). Les tailles sont fixes en
  px, via les tokens antd, et Q23 (13 px partout) redevient la règle.
- **Courbes ELO (Q31 a + ajout)** : la saison récente est en couleur d'action, la précédente en secondaire. Les
  suivantes varient en intensité de teinte (pourcentage) et en type de trait (pointillé, tireté).
- Chiffres-clés des écrans visés sur `Statistic` d'antd, habillé globalement (Q27 a).
- Jauges en segments (Q21 a) : maintenues.
- Menu latéral sombre dans les deux thèmes (Q24 a), dans la teinte la plus foncée de la famille retenue.
- Trame de points : abandonnée, sans remplacement par une grille.
- Trait de 1 px, rayon de 6 à 8 px, pas d'ombre dure (base néobanque de Q40).

### États de l'interface

- Chargement, vide et erreur ne changent pas de logique. Ils doivent rester lisibles dans les deux thèmes avec la
  nouvelle palette : squelettes, `Result`, `Empty`, notifications.
- Une carte d'accueil désactivée doit rester distinguable d'une carte active.

### Accessibilité

- Cible WCAG AA (Q22 a), vérifiée par un test de contraste ≥ 4,5:1 sur la palette (Q14 a) :
    - texte : 4,5:1 ;
    - éléments graphiques (courbes, contours, jauges) : 3:1.
- Victoire et défaite :
    - deux teintes nettement distinctes l'une de l'autre et de l'accent (vert menthe et rose-rouge) ;
    - chacune ≥ 4,5:1 sur les fonds bleu ou violet.
- Le graphique ELO utilise une suite de 5 couleurs propre à chaque thème, chacune ≥ 3:1 sur le conteneur (Q15 a).
- La couleur d'action ne sert de couleur de texte que si elle passe 4,5:1. Sinon, les liens prennent une variante
  plus foncée (en clair) ou plus claire (en sombre).
- Les cartes de l'accueil deviennent atteignables au clavier et activables avec Entrée ou Espace (Q25 a).
- Le focus clavier est visible sur tous les fonds, y compris sur l'accent jaune et le panneau signature.
- Les capitales espacées sont un effet visuel : le texte source reste en casse normale, pour les lecteurs d'écran.

## Faits trouvés

- Contrastes de l'ancienne maquette (pour mémoire) :
    - le corail en lien en thème clair faisait 3,1:1 ;
    - le `success` clair faisait 3,7:1 ;
    - le `warning` clair faisait 2,7:1 ;
    - le texte tertiaire antd (45 %) est sous AA dans les deux thèmes : 2,8 en clair, 3,8 en sombre. Ce sont les
      placeholders, à garder en tête avec n'importe quelle palette.
- Bordures teintées des cartes dans les options de Q41 : 1,3 à 1,5:1 (décoratives). Les champs et les boutons prennent
  comme contour la couleur du texte secondaire (≥ 6:1).
- Menthe néon `#24f589` (calcul WCAG) :
    - 14,5 sur noir, 13,0 sur `#111111`, texte noir dessus 14,5 ;
    - **1,4 sur blanc** : illisible en texte en clair ;
    - variante foncée `#067a3e` : 5,4 sur blanc.
- Bordures « douces » (`#2a2a2a` sur `#111111`, `#e3e3e3` sur blanc) : 1,3:1. C'est acceptable pour des cartes
  décoratives, mais les champs et les boutons ont besoin d'un contour à 3:1 au moins (WCAG 1.4.11).
- Anciennes propositions (vert tapis et action complémentaire, écartées par Q37) :
    - blanc sur `#1e7a46` : 5,3 ; blanc sur `#145c34` : 8,0 ;
    - `#e04fd8` (magenta exact) contre le rouge de défaite `#ff5c5c` : 1,1 de différence de luminance, seule la
      teinte les sépare ;
    - `#c06bff` (violet-magenta) : 6,0 sur le conteneur sombre, texte noir dessus 6,4 ;
    - `#7e22ce` : texte blanc dessus 7,0.
- Les ratios des palettes néobrutalistes ont été calculés avec la formule WCAG 2.x (luminance relative). Les textes
  secondaires y sont donnés en couleur pleine, pas en alpha.
- Texte à 13 px et étiquettes en capitales à 11 px en `color-text-secondary` (`src/utils/theme.ts`, `fontSize`,
  `LABEL_STYLE`).
- L'échelle de rareté compte 7 entrées, et non 6 : le niveau 1 est en `color-text-tertiary`, puis viennent vert,
  bleu, violet, magenta, rouge et or ; au-delà du niveau 7, l'or est gardé. Les 6 couleurs « vraies » démarrent au
  niveau 2.
- La rareté a **7 niveaux**, pas 6 : `getRarityColor` indexe les niveaux 1 à 7, et au-delà du 7 on garde la
  dernière couleur. Le texte affiché est « Niveau n / total » ou « Non obtenu »
  (`AchievementSection.utils.tsx:110-121`, `:208`). La rampe est donc recalculée sur 7 pas, avec le niveau 7 = ◆ :
    - sombre, du niveau 1 au niveau 7 : `#5f7a67` (3,4), `#768e7c` (4,5), `#8ca291` (5,9), `#a3b6a6` (7,5), `#b9caba`
      (9,3), `#d0decf` (11,5), `#e6f2e4` (13,9) ;
    - clair, du niveau 1 au niveau 7 : `#7d9284` (3,2), `#6b8173` (4,0), `#596f61` (5,2), `#475e50` (6,7), `#344c3e`
      (9,0), `#223b2d` (11,6), `#10291b` (14,9).
- Nombre de niveaux par succès côté backend (relevé par QA) : 11 pour le pic d'ELO, 9 pour les matchs joués, 7 pour
  les victoires, 6 pour les partenaires différents, 5 pour les succès de podium. Aucun maximum n'est fixé.
- Règles de groupes de symboles calculées. Les N − 2 premiers niveaux sont répartis au prorata (arrondi), puis viennent
  l'avant-dernier et le dernier, seuls :
    - 4 groupes de symboles (2:1) : 5 → 1-2 | 3 | 4 | 5 ; 6 → 1-3 | 4 | 5 | 6 ; 7 → 1-3 | 4-5 | 6 | 7 ; 9 → 1-5 | 6-7 | 8 | 9 ;
      11 → 1-6 | 7-9 | 10 | 11 ;
    - 5 groupes de symboles (3:2:1) : 5 → 1-2 | 3 | — | 4 | 5 ; 6 → 1-2 | 3 | 4 | 5 | 6 ; 7 → 1-3 | 4-5 | — | 6 | 7 ;
      9 → 1-4 | 5-6 | 7 | 8 | 9 ; 11 → 1-5 | 6-8 | 9 | 10 | 11.
- Couleur du sommet et de l'avant-dernier. L'avant-dernier est atténué, c'est-à-dire mélangé vers le fond : un
  « plus clair » littéral serait plus contrasté que le sommet en thème sombre.
    - terracotta : sommet `#e2725b` (5,2) en sombre, `#a8482a` (5,6) en clair ; avant-dernier `#a45b48` (3,2) en
      sombre, `#c07e67` (3,1) en clair ;
    - ambre : sommet `#f2a93b` (8,0) en sombre, `#8f5400` (5,9) en clair ; avant-dernier `#99742e` (3,7) en sombre,
      `#aa7e3d` (3,5) en clair ;
    - framboise, si la défaite changeait de couleur : `#ff6b9a` (6,0) en sombre, `#b3204f` (6,2) en clair. Contre le
      terracotta, l'écart de luminance n'est que de 1,2 : seule la teinte les distingue.
- Symboles des séries de Q50 :
    - **Emoji** : aucun symbole retenu n'a de présentation emoji par défaut ; U+FE0E est inutile (confirmé par Tech).
    - **Couverture** : seule Noto Sans Symbols 2 contient les 7 symboles retenus (vérifié par Tech, ce qui corrige
      mon hypothèse d'un partage avec JetBrains Mono complète).
- La rampe fixe à 7 pas (niveau n → marche n) répétait des teintes pour les succès à 9 et 11 niveaux. La rampe
  relative au total corrige cela. Pour 11 niveaux, elle donne 9 teintes d'encre pour les niveaux 1 à 9 :
    - sombre : `#5f7a67` `#708977` `#819886` `#92a796` `#a3b6a6` `#b3c5b5` `#c4d4c5` `#d5e3d4` `#e6f2e4` ;
    - clair : `#7d9284` `#6f8577` `#62786a` `#546b5d` `#475e50` `#395042` `#2b4335` `#1e3628` `#10291b` ;
    - toutes les teintes sont ≥ 3:1 sur le conteneur. En revanche, deux teintes voisines n'ont qu'un rapport de
      luminance de 1,15 à 1,24 : elles sont distinctes en valeur, mais à peine perceptibles côte à côte. **La
      progression visible d'un niveau au suivant repose donc sur les crans**, la teinte donnant la tendance
      générale.
- **Rendu unique par niveau** (reco QA) : il est garanti par les crans, égaux au rang du niveau sur un total de N.
  Le symbole marque le groupe de symboles, la teinte suit la rampe relative.
- **Crans à 375 px pour un succès à 11 niveaux** : 11 crans et 10 espaces de 2 px tiennent dans une jauge de
  120 px, à environ 9 px par cran, et à environ 25 px sur toute la largeur d'une carte (~300 px).
- Glyphes de JetBrains Mono : les sous-ensembles Fontsource ne couvrent que les plages de leur `unicode-range`
  (`node_modules/@fontsource-variable/jetbrains-mono/unicode.json`). Le sous-ensemble latin couvre U+0000-00FF (dont
  `·`), U+2000-206F (dont `•`), ainsi que `↑` (U+2191), `↓` (U+2193) et `−` (U+2212). **Aucune forme géométrique
  (U+25A0-25FF) n'est couverte** : ◆ ○ ◔ ◑ ◕ ● ▲ ▼ ★ ▫ ▪ s'affichent dans une police système de repli, dont la largeur
  et le dessin varient selon l'OS. Les ▲▼ déjà décidés sont concernés aussi. Je n'ai pas pu vérifier le contenu des
  fichiers woff2 (décodeur brotli absent) : seule la plage déclarée est certaine.
- Rampe d'encre (gris-vert → encre) en 6 pas, première version, retenue pour la rareté à la place de la rampe vers le lime, à cause de la
  contrainte « lime = positif seul » :
    - sombre, du niveau 1 au niveau 6 : `#5f7a67` (3,4), `#7a9280` (4,8), `#95aa99` (6,5), `#b0c2b2` (8,6), `#cbdacb`
      (11,0), `#e6f2e4` (13,9) ;
    - clair, du niveau 1 au niveau 6 : `#7d9284` (3,2), `#677d6f` (4,3), `#51685a` (5,8), `#3c5345` (8,0), `#263e30`
      (11,1), `#10291b` (14,9) ;
    - niveau 0 éteint : `#3a5243` (1,9) en sombre, `#c2cec5` (1,6) en clair. Il est volontairement sous 3:1, comme un
      état inactif, et l'information est portée par le texte et par 0 cran.
- Rampe forêt → lime (écartée), calculée en interpolation linéaire, avec son contraste sur le conteneur :
    - sombre, du niveau 1 au niveau 6 : `#5f7a67` (3,4), `#709268` (4,6), `#82aa68` (6,0), `#93c369` (7,8), `#a5db69`
      (9,9), `#b6f36a` (12,3) ;
    - clair, du niveau 1 au niveau 6 : `#7d9284` (3,2), `#6a876c` (3,8), `#577c53` (4,6), `#45723b` (5,4), `#326722`
      (6,5), `#1f5c0a` (7,8) ;
    - deux niveaux voisins ne diffèrent que d'un facteur de luminance d'environ 1,3, ce qui est subtil seul.
- Terracotta : `#e2725b` 5,2:1 sur le conteneur sombre, `#a8482a` 5,6:1 sur le conteneur clair. Contre le lime :
  2,4:1.
- Rareté : couleurs prédéfinies antd `--ant-green`, `--ant-blue`, `--ant-purple`, `--ant-magenta`, `--ant-red`,
  `--ant-gold`
  (`src/modules/player/components/achievement-section/AchievementSection.utils.tsx:110-118`). `--ant-blue` (#1677ff)
  et `--ant-purple` (#722ed1) se fondraient dans un fond indigo ou violet foncé.
- Le tag « Nouveau » utilise `color="processing"`, c'est-à-dire le bleu info
  (`src/modules/mainStats/components/seasonStats/SeasonStats.tsx:179`).
- Les courbes ELO sont calculées par teinte HSL, sans lien avec le thème (`src/utils/chart.ts:3-21`). Le graphe
  global lit déjà les tokens (`GlobalElo.tsx:76-118`).
- Les cartes de l'accueil sont des `Card` avec `onClick`, sans rôle ni `tabIndex`
  (`src/modules/dashboard/Dashboard.tsx:32-66`). Seule la carte de succès a un focus visible
  (`AchievementCard.style.tsx:30`).
- Pages hors habillage : `/auth/callback`, `/auth/logout-callback`, `/invite` (`src/AppContent.tsx:66-76`).
- Le thème par défaut est aujourd'hui le clair (`localStorage.theme ?? 'light'`, `src/context/ThemeProvider.tsx`).

- `lineWidth: 2` en global épaissit aussi l'anneau de focus (6 px) et les lignes internes des tableaux : le trait épais
  se règle composant par composant (fait remonté par Tech).
- Une ombre dure noire est invisible en thème sombre : elle y prend la couleur secondaire de la palette.

## Inspirations (recherche du tour 5)

On n'en tire que des principes : aucune marque, aucun logo ni aucune palette exacte n'est repris.

- **Wise** : un vert forêt très foncé sert d'encre, avec un accent lime. Le texte posé sur le lime est en encre
  foncée, jamais en blanc. Sources :
    - <https://wise.com/ie/blog/a-brand-for-everywhere-wise-unveils-bold-new-look>
    - <https://styles.refero.design/style/367c0c6e-73a7-441c-a8ff-91d139ac60dc> (non officiel)
- **Monzo** : un trio marine profond, blanc teinté bleu et corail vif. Le corail mène, le marine et le blanc doux
  suivent. Sources :
    - <https://monzo.com/blog/weve-had-a-little-makeover>
    - <https://www.itsnicethat.com/news/ragged-edge-monzo-graphic-design-021122>
- **Linear** : les thèmes sont générés en LCH à partir de trois variables (base, accent, contraste). Les neutres sont
  légèrement teintés et les surfaces s'étagent par élévation. Sources :
    - <https://linear.app/now/how-we-redesigned-the-linear-ui>
    - <https://linear.app/changelog/2024-03-20-new-linear-ui>
- **Qonto** : un violet allégé pour un rendu plus moderne, et des secondaires rares (menthe, pêche, moutarde). Source :
  <https://medium.com/qonto-way/forging-a-new-identity-for-the-qonto-brand-762852d3ec41>
- **Raycast** : un fond quasi noir, avec un rouge de marque employé en ponctuation, jamais dominant. Source :
  <https://raycast.com/press>
- **Thèmes sombres** : pas de noir ni de blanc purs. On ajoute une légère chroma tirée vers la couleur de marque, et
  la profondeur vient de surfaces plus claires, pas d'ombres noires. Source :
  <https://blog.superhuman.com/how-to-design-delightful-dark-themes/>

## Questions ouvertes

- Aucune.

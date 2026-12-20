# Persona Métier : nouvelle identité visuelle

## Ce que je retiens

### Besoin

L'application a aujourd'hui l'apparence par défaut d'antd : bleu antd, typographie système, cartes et tableaux
génériques. Le demandeur veut une identité propre, et le changement passe d'abord par les mécanismes de thème d'antd.

**Direction (Q26)** : **néobrutalisme en noir et blanc avec des touches de couleur**. Elle remplace la direction
« hardware rétro » de la maquette, puis la piste bleu / violet / jaune (Q3).

- **Répartition des couleurs** : environ 70 % de noir et blanc, 20 % de couleur secondaire et 10 % de couleur d'action.
  Les deux couleurs vives sont choisies pour contraster entre elles.
- **Formes** : un rayon de bordure faible. Pas de rendu en grille : les espacements actuels sont gardés (Q30).
- **Tailles** : fixes, comme aujourd'hui ; le redimensionnement selon l'écran est abandonné (Q39).
- **Ton** : un néobrutalisme moderne, dans l'esprit de Revolut ou Trade Republic, avec des couleurs très
  parcimonieuses (Q37).
- **Palette « forêt et lime » (Q41)** :
    - des neutres teintés remplacent le noir et le blanc purs ;
    - l'accent lime est l'unique couleur « positive » (victoire ▲, gain d'ELO).
- **Terracotta (Q42, tranchée par Q43)** : il porte la défaite et la perte d'ELO (▼), et jamais l'action.
- **Fin des couleurs spéciales (révision de Q4 et Q29, puis Q43 a)** : l'or, l'argent, le bronze et les couleurs de
  rareté sont retirés au profit de rendus « à l'encre » :
    - **podium** : la 1re place en aplat d'encre inversé, la 2e en contour plein, la 3e en contour pointillé, et la
      place toujours écrite ;
    - **duos** : le haut en contour lime, le bas en contour terracotta, avec l'étiquette écrite ;
    - **rareté** : une rampe d'encre du gris-vert à l'encre pleine, **relative au succès** (Q48). Elle est doublée
      par des crans (le rang du niveau sur le total) et par des symboles en losanges, regroupés relativement au succès
      (Q52, Q53). Le dernier niveau de chaque succès est le sommet, en ambre, et l'avant-dernier est en ambre atténué
      (Q45, Q54) ;
    - **niveau 0** : éteint, avec « Non obtenu » écrit ;
    - **un succès** n'utilise ni le lime ni l'aplat inversé de la 1re place.
- **Typographie** : JetBrains Mono en texte courant, Unbounded pour les titres et les chiffres-clés (Q19, Q20). Les
  chiffres-clés utilisent le `Statistic` d'antd (Q27).
- **Palettes** : UX en propose plusieurs, et le PO en tire des maquettes rapides (Q28). Police display : Unbounded (Q33).

Il ne s'agit pas d'une évolution fonctionnelle : aucune donnée, aucun droit et aucun parcours ne changent. Le style
change seul, sans ajout, retrait ni déplacement d'information (Q5).

**Écart accepté à Q5 (Q45, Q48)** : la rareté d'un niveau de succès change de règle. Elle ne dépend plus du seul numéro
du niveau, mais aussi du nombre de niveaux du succès, et le dernier niveau de chaque succès est mis en évidence. C'est
une nouvelle règle métier, acceptée explicitement par le demandeur.

**Gain et perte d'ELO** : triangles pleins ▲ ▼ (Q47).

### Périmètre retenu

Les réponses Q1 et Q18 sont lues ensemble ainsi :

- **retouches dédiées** :
    - l'habillage (menu, en-tête) et l'accueil ;
    - les écrans phares : le classement (podium, place), la fiche joueur (bloc ELO, succès, jauges en segments) et le
      nouveau match (score) ;
- **thème seul, défauts flagrants corrigés** : toutes les autres pages (historique, duo, mathématiques, saisie
  publique, admin, 404, écrans plein écran) héritent seulement du thème. Les graphiques et les tags passent sur les
  tokens (Q15).
- **toutes les retouches restent du style** : les écrans phares ne gagnent ni ne perdent d'information (Q5).

### Thèmes

- Les deux thèmes, clair et sombre, sont conservés.
- Un nouveau visiteur arrive en sombre ; un choix déjà mémorisé est respecté (Q2).
- Le menu latéral est sombre dans les deux thèmes (Q24).

### Scénarios

- En tant que joueur, anonyme ou connecté, je veux une application à l'identité visuelle marquée, afin qu'elle ne
  ressemble plus à un back-office antd générique.
- En tant que joueur, je veux lire d'un coup d'œil ce qui est bon ou mauvais, afin que le nouveau style ne brouille pas
  le sens des couleurs. Cela vaut pour la victoire ou la défaite, le gain ou la perte d'ELO, la place sur le podium et
  la rareté d'un succès.
- En tant que nouveau visiteur, j'arrive en thème sombre ; en tant qu'utilisateur existant, je retrouve le thème que
  j'avais choisi.

### Rôles

Le style est global : chaque rôle voit le nouveau style sur les écrans auxquels il a déjà accès. Les droits ne changent
pas.

- **Anonyme** :
    - accueil, historique, classement, fiche joueur, duo, mathématiques ;
    - saisie publique de match (avec un code d'accès) ;
    - 404, pages de retour de connexion et de déconnexion.
- **User** : en plus, la saisie d'un match en étant connecté.
- **Modérateur** : accède par URL aux écrans d'administration, sans les voir dans le menu.
- **Admin** : en plus :
    - le menu Admin (codes d'accès, création de joueur) ;
    - l'invitation ;
    - la suppression d'un match dans l'historique.

Les écrans réservés n'ont pas de règle de style propre : ils héritent du thème. Leur vérification passe dans la
checklist de l'utilisateur s'il faut un compte admin (Q13).

### Règles métier (sens à conserver)

Les familles de couleur des médailles et de la rareté sont retirées ; leur **sens** doit survivre. Ces contraintes
valent quelle que soit la solution d'UX : teinte, intensité, trait, aplat ou plein.

1. **Résultats** :
    - la victoire et le gain d'ELO (lime, ▲) se distinguent nettement de la défaite et de la perte d'ELO
      (terracotta, ▼) ;
    - le sens ne repose jamais sur la seule couleur : les ▲ / ▼ existent déjà et restent ;
    - un gain nul (« = 0 ») et une valeur absente (« – ») restent neutres.
2. **Lime réservé au positif** : le lime ne sert pas de décor ni de mise en avant neutre (menu actif, carte d'accueil,
   bouton). Sinon, tout élément lime se lirait comme un bon résultat. L'action principale prend une autre teinte, ou
   un neutre plein.
3. **Action ≠ défaite** : le terracotta porte la défaite et ne sert jamais à l'action principale.
4. **Podium** :
    - la 1re place se distingue au premier coup d'œil des 2e et 3e ;
    - les 2e et 3e restent distinctes d'une place ordinaire ;
    - l'ordre 1er > 2e > 3e se perçoit ;
    - des ex æquo partagent le même rendu ;
    - la place reste écrite en toutes lettres (« 1er », « 2e »…), comme aujourd'hui.
5. **Haut / bas de classement** :
    - les étiquettes « haut » et « bas » des tableaux de duo restent distinctes l'une de l'autre et des places du
      podium ;
    - le haut se lit comme positif et le bas comme négatif, sans pour autant se confondre avec une victoire ou une
      défaite de match.
6. **Rareté des succès** (Q44, Q45, Q48, Q51 à Q54) :
    - **relative au succès** : la rareté situe un niveau obtenu par rapport au dernier niveau de son succès
      (définition du glossaire). L'intensité d'encre et les crans montent avec le rang du niveau dans son succès ;
    - **rendu unique par niveau** (Q51) : dans un même succès, deux niveaux n'ont jamais le même rendu complet. Le
      symbole est partagé dans un groupe ; c'est la teinte (et les crans) qui change à chaque niveau ;
    - **symboles** (Q53) :

      | Symbole | Niveaux |
      |---|---|
      | `◇` | non obtenu |
      | `◈` | groupe bas |
      | `◆` | groupe haut |
      | `❖` | avant-dernier niveau |
      | `✦` | dernier niveau (sommet) |

    - **découpage des groupes** : les N − 2 premiers niveaux sont répartis 2:1, plus larges en bas :
        - 5 niveaux : 1-2 | 3 | 4 | 5 ;
        - 7 niveaux : 1-3 | 4-5 | 6 | 7 ;
        - 9 niveaux : 1-5 | 6-7 | 8 | 9 ;
        - 11 niveaux : 1-6 | 7-9 | 10 | 11 ;
    - **sommet** : le dernier niveau est en ambre, l'avant-dernier en ambre atténué (Q54). L'ambre ne sert qu'au
      sommet : la défaite garde le terracotta, et le positif garde le lime ;
    - **ordre** : l'ordre se perçoit du premier niveau au dernier. Le texte « Niveau n / total » reste écrit et lu ; le
      symbole est décoratif ;
    - **niveau 0** : éteint, avec « Non obtenu » écrit et le symbole `◇` ;
    - **pas de confusion** : un succès ne se confond ni avec une victoire (lime), ni avec une défaite (terracotta), ni
      avec la 1re place du podium (aplat inversé).
7. **Deux thèmes** : clair et sombre portent les mêmes sens. Le texte atteint au moins le contraste AA (Q14, Q22).

### Cas limites

- Un niveau de succès à 0 affiche « Non obtenu », sans rareté.
- Un gain d'ELO nul (« = 0 ») et une valeur absente (« – ») restent neutres.
- Des joueurs ex æquo partagent le même rendu de podium.
- **Succès à un seul niveau** : ce niveau est le sommet (`✦`, ambre) ; il n'y a pas d'avant-dernier.
- **Succès à deux niveaux** : `❖` puis `✦`. Le niveau 1 est mis en évidence dès qu'il est obtenu.
- **Succès à trois ou quatre niveaux** : aucun n'existe aujourd'hui (le plus court en compte 5), mais le contrat ne
  fixe pas de minimum. La règle 2:1 s'applique aux N − 2 premiers niveaux ; UX et QA fixent le cas exact dans la
  table de tests (QA teste 1, 2, 5, 6, 7, 9 et 11 niveaux).
- **Succès à beaucoup de niveaux** (11 pour le sommet d'ELO, et aucun maximum fixé par le contrat) : la rampe reste
  bornée, et des niveaux voisins partagent un cran.
- **Changement du catalogue au déploiement** : si un seuil est ajouté au-dessus du dernier niveau, un joueur qui
  avait le signe du sommet le perd, puisque son niveau n'est plus le dernier. Ce comportement est cohérent avec le
  glossaire : un succès suit le catalogue en vigueur.

### Critère de réussite (Q6, Q12)

- Les critères vérifiables sont tous remplis :
    - plus de bleu antd visible ;
    - les polices sont appliquées partout ;
    - le sens des couleurs de résultat est intact ;
    - rien de cassé ni d'illisible, dans les deux thèmes et en mobile.
- Des captures en format mobile et PC, au minimum.
- Une session locale (`make dev`) reste ouverte, pour que le demandeur vérifie le rendu lui-même.
- Le verdict final appartient au demandeur.

### Hors périmètre

- Toute modification de données, d'API, de droits ou de parcours, et tout réagencement de contenu.
- Les libellés et le vocabulaire de l'interface, déjà en dette : « Codes matchs » au lieu de « Codes d'accès », le
  bandeau « Dev mode / Current live! » en anglais.
- L'incohérence existante entre le menu admin et les routes ouvertes aux admins et aux modérateurs.
- La migration de `src/modules/` vers `src/pages/`.
- Les 72 `style={{}}` existants, qui restent en dette (Q9).

### Vocabulaire

- Aucun terme métier n'est nouveau : « panneau », « étiquette » et « accent » relèvent de l'interface, pas du
  glossaire.
- Les termes métier que le style touche gardent leur sens du glossaire : ELO, gain d'ELO, classement, podium de saison,
  succès, niveau de succès.
- **« Rareté »** : le sens change (Q46, Q48). Le PO a écrit cette définition dans le glossaire et corrigé l'entrée
  « Part des joueurs » :

  > **Rareté** (d'un niveau de succès) :
  > La marque qui situe un niveau de succès obtenu par rapport au dernier niveau de ce succès : plus il en est proche,
  > plus elle est marquée, et le dernier niveau se distingue de tous les autres. Elle dépend du numéro du niveau et
  > du nombre de niveaux du succès, et non de la part des joueurs qui l'ont obtenu.
  > _À éviter_ : couleur de rareté ; rareté pour parler de la part des joueurs.

  Dans l'entrée « Part des joueurs », la mention « rareté (réservée à la couleur de rareté des cartes, qui dépend du
  numéro du niveau) » devient « rareté (la marque d'un niveau par rapport au dernier niveau de son succès) ».
- **« Palier »** : le demandeur parle de « paliers » pour les groupes de niveaux qui partagent un symbole (Q44). Le
  glossaire range « palier » parmi les mots à éviter, comme synonyme de niveau de succès. Ces groupes sont une notion
  de rendu, pas une notion métier : on ne les nomme pas « paliers » dans l'interface ni dans le glossaire. Dans le
  brief, ils s'appellent « groupes de symboles ».
- « Rang » (Q18) veut dire ici **place au classement** ; le glossaire déconseille « rang », donc l'interface dit
  « classement » ou « place ».

## Faits trouvés

- **Routes et droits** :
    - les routes sont déclarées dans `src/routes/index.tsx:29-87` ;
    - `WithProtectionRoute` laisse passer modérateur et admin
      (`src/components/withProtectionRoute/WithProtectionRoute.tsx:41`) ;
    - le menu Admin ne s'affiche qu'aux admins (`src/hooks/useMenuItems.tsx:80`).
- **Écrans hors shell** : retour de connexion, retour de déconnexion et invitation passent par `FullscreenPage`
  (`src/modules/auth/AuthCallbackPage.tsx:20`, `src/modules/auth/LogoutCallbackPage.tsx:19`,
  `src/modules/invite/Invite.tsx:40`).
- **Thème par défaut** : aujourd'hui le clair (`src/context/ThemeProvider.tsx:31`), avec le choix mémorisé dans
  `localStorage.theme`.
- **Gain / perte d'ELO** : couleurs `success` / `danger` d'antd
  (`src/components/delta-indicator/DeltaIndicator.tsx:19-23`).
- **Tonalités de place au classement** : `gold`, `silver`, `bronze`, `top`, `bottom`
  (`src/modules/duo/components/enhancedTable/EnhancedTable.utils.tsx:12`,
  `src/modules/duo/components/enhancedTable/EnhancedTable.style.tsx:17`), avec les variables `--kicker-tag-*`.
- **Échelle de rareté** : niveaux 2 à 7 et plus, en vert, bleu, violet, magenta, rouge puis or (`var(--ant-gold)`).
  Elle est posée en badge sur un mélange de 15 % avec le fond du conteneur
  (`src/modules/player/components/achievement-section/AchievementSection.utils.tsx:112-117`,
  `src/components/rarity-badge/RarityBadge.style.tsx`). Avec un fond bleu ou violet, les niveaux bleu et violet sont
  les plus exposés à se fondre dans le fond.
- **Indicateur de gain d'ELO** : il affiche déjà ▲ / ▼ (`faCaretUp` / `faCaretDown`), « = 0 » et « – »
  (`src/components/delta-indicator/DeltaIndicator.tsx`). La forme porte donc le sens en plus de la couleur.
- **Tags de place (tableaux de duo)** : le texte est toujours la place en ordinal français. Le rendu est or, argent ou
  bronze pour les places 1 à 3, puis `top` / `bottom` selon des seuils filtrés
  (`src/modules/duo/components/enhancedTable/EnhancedTable.utils.tsx:11-15,135-165`).
- **Échelle de rareté** : elle compte **7 marches**, une par niveau de 1 à 7, et tout niveau au-delà de 7 garde la
  dernière. Le niveau 1 est gris (`--ant-color-text-tertiary`), les niveaux 2 à 6 sont vert, bleu, violet, magenta et
  rouge, et le niveau 7 et plus est or. Le niveau 0 n'a pas de couleur et affiche « Non obtenu »
  (`src/modules/player/components/achievement-section/AchievementSection.utils.tsx:109-121,208` ; tests
  `AchievementSection.utils.test.tsx:382-390`, qui vérifient le niveau 1 en gris et les niveaux 7 et 9 en or).
    - **Écart avec Q43** : la proposition d'UX compte « niveau 0 et niveaux 1 à 6 » et 1 à 6 crans, soit une marche de
      moins que le code.
    - **Rareté liée au numéro** : aujourd'hui, la rareté dépend du seul numéro du niveau. L'information « dernier
      niveau » existe déjà à part (`isMaxLevel`, `AchievementSection.utils.tsx:214`), ce qui permet la règle relative
      de Q45 et Q48.
    - **Nombre de niveaux par succès (QA, Q48)** : 11 pour le sommet d'ELO, 9 pour les matchs joués, 7 pour les
      victoires, 6 pour les partenaires différents, 5 pour les succès de podium. Le contrat ne fixe aucun maximum.
- **Glossaire** : il réserve « rareté » à « la couleur de rareté des cartes, qui dépend du numéro du niveau »
  (`docs/glossary.md:155`). Sans couleur de rareté, cette définition devient fausse.
- **Tag « Nouveau »** : couleur `processing`, c'est-à-dire bleu info
  (`src/modules/mainStats/components/seasonStats/SeasonStats.tsx:179`).
- **Couleurs en dur** : celles qui existent déjà (`StatHelper.style.tsx`, `SeasonStats`, tags `green` / `red` de
  `StatHelper`) sont listées en dette (`docs/tech-debt.md:50`).

## Questions ouvertes

Aucune.

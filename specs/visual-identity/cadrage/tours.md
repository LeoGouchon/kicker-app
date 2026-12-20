# Tours de questions : nouvelle identité visuelle

## Demande

> En te basant notamment sur cette vidéo : https://www.instagram.com/reel/DdZMx18NM6z/
> Tu pourrais revoir le style d'antd pour le pimper et qu'il ressemble moins, visuellement, à du antd.

Précisions données ensuite par l'utilisateur :

- La vidéo n'étant pas lisible sans connexion, l'utilisateur a fourni trois captures : un petit appareil au boîtier
  vert d'eau et à l'écran anthracite. On y voit des panneaux vert profond, un panneau d'accent corail (« CLAUDE · TAP
  TO OPEN »), de petites étiquettes en capitales espacées (« TIME · IDLE », « SYSTEM », « WEATHER »), une horloge
  « 00:25 » en grands chiffres dans une police large, des jauges en segments orange et une trame de points.
- « Je voudrais également changer la typo, pour avoir potentiellement du JetBrains Mono en typo de paragraphe, et
  trouver une belle typo type display pour les titres qui aille bien avec. »
- « Passe surtout par les outils proposés par antd pour override le style de antd. »

Une maquette non commitée existe sur la branche (palette et tokens antd, polices JetBrains Mono + Unbounded, styles
sémantiques du `ConfigProvider`, shell et cartes de l'accueil). Elle sert d'entrée au cadrage, à valider ou remettre en
cause.

## Personas

- **Métier** : besoin, scénarios, rôles, hors périmètre, vocabulaire.
- **Tech** : existant réutilisable, conventions (dont la contrainte « outils antd d'abord »), décision structurante.
- **QA** : états et erreurs, cas limites, tests, critères d'acceptation et leurs preuves.
- **Sécurité** : exposition, dépendances tierces (polices), entrées non fiables.
- **UX** : écrans et parcours, états d'interface (chargement, vide, erreur), accessibilité et contrastes, branches
  « Écran et parcours » et « États de l'interface » du profil.
- La branche « Rôles » du profil revient à **Métier**.

## Tour 1

> **[Métier] - Q1 · Périmètre et découpage**
> Jusqu'où va cette feature ? La maquette ne refait que le socle (tokens, polices, styles sémantiques antd), le shell (header, sider) et l'accueil. Les autres pages (historique, classement, page joueur, duo, mathématiques, saisie de match, admin) récupèrent les tokens mais gardent leurs styles propres.
>
> - **a. Socle + shell + accueil, toutes les pages vérifiées mais pas retouchées** : livrable court. Chaque page hérite automatiquement de la palette et des polices. Seuls les défauts flagrants (contraste, couleur qui jure) sont corrigés. Les retouches page par page (gros chiffres sur la page joueur, trame de points…) deviennent des features suivantes.
> - **b. Socle + toutes les pages retouchées dans cette feature** : identité aboutie d'un coup, mais PR très large, longue à relire et à vérifier dans les deux thèmes, sur tous les rôles et en mobile.
> - **c. Socle + shell seulement, sans l'accueil** : plus petit encore, mais l'accueil, première page vue, garderait des cartes au style antd.
>
> 👉 **Reco : a**, on livre vite une base cohérente partout, et chaque page est retravaillée ensuite à son rythme.

✅ a

> **[Métier] - Q2 · Thèmes clair et sombre**
> Le style « hardware rétro » est pensé autour d'un boîtier anthracite. Aujourd'hui, le thème par défaut est le clair et le choix de l'utilisateur est mémorisé.
>
> - **a. Garder les deux thèmes, le clair reste par défaut** : rien ne change pour les utilisateurs actuels. Le thème clair reçoit une version « crème + panneaux verts » (celle de la maquette).
> - **b. Garder les deux thèmes, le sombre devient le défaut pour les nouveaux visiteurs** : la première impression colle à l'inspiration. Le choix déjà mémorisé est respecté.
> - **c. Supprimer le thème clair** : identité la plus fidèle, une seule palette à maintenir, mais on retire un choix existant aux utilisateurs.
>
> 👉 **Reco : b**, on montre l'identité dans sa meilleure version sans rien retirer à personne.

✅ b

> **[Métier] - Q3 · Sens des couleurs : corail, rouge et vert**
> Dans la maquette, l'accent corail (action principale, menu actif) est proche du rouge « erreur », qui sert aussi aux défaites et aux pertes d'ELO. Le vert des panneaux décoratifs côtoie le vert des victoires et des gains d'ELO.
>
> - **a. Le corail ne sert qu'aux actions et à la sélection, et les couleurs de résultat sont nettement séparées** : rouge franc pour défaite et perte, vert vif pour victoire et gain, panneaux en vert profond désaturé. Un joueur ne doit jamais prendre une carte corail pour une défaite.
> - **b. Accepter la proximité corail / rouge** : palette plus harmonieuse, mais une perte d'ELO peut se lire comme un simple accent.
> - **c. Coder les résultats autrement que par la couleur** (flèches, signes +/−) et laisser la palette libre : plus robuste, mais cela touche à l'affichage des résultats, au-delà du style.
>
> 👉 **Reco : a**, le sens victoire/défaite est l'information métier la plus lue de l'app, il ne doit pas dépendre de la nuance d'un accent.

✅ Autre : « propose-moi d'autres tonalités de couleurs (bleu / violets avec une note de jaune ?). Je veux quelque chose d'assez franc en couleur de fond également, pas de crème, noir ou blanc brut quasiment. Quelque chose de très contrasté. » → la palette corail / vert / anthracite / crème de la maquette est remise en cause ; nouvelles propositions à faire.

> **[Métier] - Q4 · Rareté des succès et médailles du podium**
> Les médailles or/argent/bronze et les étiquettes haut/bas de classement sont conservées et réaccordées par la maquette. L'échelle de rareté des succès (vert → bleu → violet → magenta → rouge → or selon le niveau) garde les couleurs antd brutes, que la maquette ne touche pas.
>
> - **a. Garder les ordres et les teintes reconnaissables, mais les réaccorder à la palette** (mêmes familles de couleur, saturation et luminosité adaptées aux deux thèmes) : le joueur retrouve ses repères, et l'ensemble reste cohérent.
> - **b. Ne rien toucher** : zéro risque sur le sens, mais ces couleurs antd vives trancheront avec la nouvelle identité.
> - **c. Refaire l'échelle de rareté dans les couleurs de la palette** (corail, vert, etc.) : très intégré, mais l'ordre de rareté appris par les joueurs change, et le corail se confondrait avec l'accent.
>
> 👉 **Reco : a**, on garde le sens et l'ordre, seul le rendu change.

✅ a

> **[Métier] - Q5 · Style seul ou réagencement léger**
> Les « gros chiffres en police large » de l'inspiration peuvent s'appliquer de deux façons.
>
> - **a. Style seul** : les valeurs déjà mises en avant par antd (statistiques, titres) passent dans la police display. Aucune information n'est ajoutée, retirée ou déplacée.
> - **b. Réagencements légers autorisés** : par exemple, l'ELO ou le classement du joueur affiché en grand afficheur sur l'accueil ou la page joueur. C'est plus fidèle à l'inspiration, mais on entre dans le contenu des pages.
>
> 👉 **Reco : a**, cohérent avec un périmètre « socle ». Les afficheurs viendront avec les retouches page par page.

✅ a

> **[Métier] - Q6 · Comment on sait que c'est réussi**
>
> - **a. Critères vérifiables + validation sur captures** : plus de bleu antd visible, polices appliquées partout (titres, textes, chiffres, graphiques), sens des couleurs de résultat intact, rien de cassé ni d'illisible dans les deux thèmes et en mobile. Ensuite, tu valides des captures de chaque écran.
> - **b. Validation sur captures uniquement** : plus rapide, mais rien d'objectif à recocher aux revues suivantes.
>
> 👉 **Reco : a**, le goût reste ton verdict, mais les critères évitent les régressions de sens.

✅ a, avec en plus : « tu ouvres une session locale que je puisse accéder au site également pour vérifier manuellement le rendu. Les captures : format mobile et PC minimum. »

> **[Tech] - Q7 · Variables `--kicker-*` dans les modales et tiroirs** [convention]
> La maquette pose les variables `--kicker-*` sur `.ant-app` et sur chaque `Tag`. Or les modales, tiroirs, popovers et listes de `Select` s'affichent dans `body`, hors de `.ant-app`. Là, `var(--kicker-*)` vaut « indéfini ». Les `--ant-*`, eux, marchent partout. Aujourd'hui aucune `--kicker-*` n'est lue dans ces fenêtres, mais la nouvelle identité en ajoute (panneau, accent, afficheur).
>
> - **a. Les poser sur `:root` avec un `<Global>` emotion dans `ThemeProvider`** : elles existent partout, y compris dans les fenêtres. Cela crée une exception écrite à la règle « pas de CSS global hors `index.css` », limitée aux variables du thème.
> - **b. Les poser sur `document.documentElement` depuis `ThemeProvider` (effet)** : même portée et pas de CSS global, mais c'est impératif, hors du rendu React.
> - **c. Garder `app.style` + `tag.style`** : rien à changer, mais une `--kicker-*` lue dans une modale ou un tiroir restera vide sans prévenir.
>
> 👉 **Reco : a**, une seule source réactive au thème, visible partout, et l'exception tient en une ligne dans la convention.

✅ a. `:root` via `<Global>` emotion dans `ThemeProvider` (exception écrite à la règle du CSS global, limitée aux variables du thème).

> **[Tech] - Q8 · Recolorer un panneau sans `!important`** [convention]
> Les styles sémantiques du `ConfigProvider` (étiquette des titres de carte, police des titres) s'écrivent en `style` inline. Ils passent donc devant toute surcharge emotion `&&`. C'est pour ça que la maquette garde `* { color: … !important }` sur les cartes « panneau vert » et « accent corail » de l'accueil, alors que la convention interdit `!important`.
>
> - **a. Un `ConfigProvider` imbriqué autour de chaque carte panneau ou accent** : il redéfinit `colorText`, `colorTextSecondary` et `colorBgContainer` pour ce sous-arbre. C'est l'outil antd prévu pour recolorer une zone, sans `!important` ni sélecteur `*`. Un composant partagé « panneau » l'encapsule.
> - **b. Passer des `classNames` sémantiques au lieu de `styles`** : ce sont des classes, donc surchargeables. Mais il faut un moyen de générer ces classes : `@emotion/css`, une nouvelle dépendance, ou du CSS global, qui est interdit.
> - **c. Garder `!important` dans ces deux cartes** : écart accepté et noté en dette.
>
> 👉 **Reco : a**, c'est la voie la plus « antd d'abord » et elle supprime les deux `!important` ajoutés par la maquette.

✅ a. `ConfigProvider` imbriqué, encapsulé dans un composant partagé « panneau ».

> **[Tech] - Q9 · Périmètre des dettes de la zone**
> Plusieurs dettes listées touchent le style : tags en couleurs prédéfinies antd (`green`/`red`/`blue`/`geekblue`/`purple`/`magenta`, 5 fichiers), qui ne suivront pas la palette ; couleurs `hsla` générées dans `SeasonedElo` et couleurs en dur dans `StatHelper` ; 7 `!important` ; 72 `style={{}}` dans 27 fichiers ; `src/antd.css` et `src/App.css` inutiles ; thème emotion jamais lu.
>
> - **a. Corriger ce que l'identité rend visible** : surcharger les couleurs prédéfinies antd dans le thème (ou passer ces tags en `success`/`error`), aligner les graphiques sur la palette, retirer les `!important` des fichiers touchés, supprimer `antd.css`, `App.css` et le thème emotion. Les 72 `style={{}}` restent en dette.
> - **b. Tout corriger, `style={{}}` compris** : la PR devient très large et touche presque tous les écrans, donc la relecture est longue.
> - **c. Thème seulement** : PR courte, mais des tags bleu/violet antd et des graphiques aux couleurs d'origine jureront avec la nouvelle palette.
>
> 👉 **Reco : a**, on traite tout ce qui casserait la cohérence visuelle, sans transformer la PR en migration générale.

✅ a

> **[Tech] - Q10 · Polices : auto-hébergées ou CDN**
> La maquette ajoute `@fontsource-variable/jetbrains-mono` et `@fontsource-variable/unbounded` (licence OFL-1.1). Les fichiers woff2 sont servis par Vercel avec l'app, environ 92 Ko en latin, et le navigateur ne charge que les sous-ensembles utilisés.
>
> - **a. Auto-hébergées via Fontsource (maquette)** : aucun tiers à l'exécution, version figée par `package-lock`, mise à jour par Dependabot comme le reste.
> - **b. Google Fonts par CDN** : pas de dépendance npm, mais une requête vers un tiers à chaque visite (RGPD, disponibilité) et des versions non figées.
>
> 👉 **Reco : a**, déjà en place, sans tiers et versionné.

✅ a

> **[Tech] - Q11 · ADR et convention de style** [ADR]
> La feature fixe trois choses difficiles à défaire : (1) une palette unique en hexadécimal dans le module de thème, seule source de couleurs en dur ; (2) un nouvel ordre pour surcharger antd : prop, puis token global, puis token de composant, puis styles sémantiques du `ConfigProvider`, puis `ConfigProvider` imbriqué, puis emotion `&&`, puis `.ant-*` ; (3) deux polices auto-hébergées. L'ADR 0004 ne couvre ni les polices, ni la palette, ni la configuration sémantique, et la convention `styling.md` ne cite pas les leviers 2 à 5.
>
> - **a. Nouvel ADR 0009 (« Identité visuelle par la configuration antd »), qui complète 0004** : on met aussi à jour `conventions/styling.md` (ordre de surcharge, palette autorisée seulement dans le module de thème) et `architecture/styling.md`.
> - **b. Mettre à jour seulement la convention et l'architecture, sans ADR** : moins de documents, mais le « pourquoi » du choix (antd d'abord plutôt que du CSS maison) se perd.
> - **c. Amender l'ADR 0004** : tout reste au même endroit, mais on réécrit une décision déjà acceptée au lieu d'en tracer l'évolution.
>
> 👉 **Reco : a**, c'est une décision structurante qui complète 0004 sans la contredire, et la doc doit changer dans la même PR.

✅ a

> **[QA] - Q12 · Prouver « ressemble moins à antd »**
> Ce critère est subjectif : aucun test ni aucune commande ne peut le prouver. Comment le valider ?
>
> - **a. Checklist objective + captures validées par toi** : une liste de signes « antd par défaut » à faire disparaître (bleu `#1677ff`, police système, ombres, coins et en-têtes de tableau d'origine, cartes blanches unies), vérifiée écran par écran. On y ajoute des captures avant/après en clair, en sombre et en mobile, que tu valides dans la phase Vérifier. Si aucun navigateur pilotable n'est disponible, c'est toi qui fais le parcours, avec la checklist.
> - **b. Captures seules, validées par toi** : moins de travail, mais pas de critère reproductible pour une relecture future.
> - **c. Checklist objective seule** : prouvable sans toi, mais ne garantit pas que le résultat te plaise.
>
> 👉 **Reco : a**, la checklist rend le critère vérifiable, et ta validation tranche ce qu'elle ne peut pas mesurer.

✅ comme Q6 : a, avec session locale ouverte pour la vérification manuelle et captures au minimum en mobile et PC.

> **[QA] - Q13 · Écrans à vérifier**
> Le thème est global, donc les 14 routes changent. Les écrans admin (codes matchs, créer joueur, invitation) et le nouveau match connecté demandent un compte qui a le bon rôle.
>
> - **a. Toutes les routes, chacune en clair, en sombre et sous 768 px** : les écrans publics et connectés sont vérifiés avec ta session. Les écrans admin vont dans ta checklist si la session n'est pas admin.
> - **b. Échantillon** (accueil, classement, joueur avec graphiques, historique, un formulaire) : plus rapide, mais un écran rarement ouvert peut garder une régression.
>
> 👉 **Reco : a**, le thème touche tous les écrans, et une régression sur un écran admin ne se verrait sinon qu'en production.

✅ a

> **[QA] - Q14 · Contrastes**
> Plusieurs couleurs de la maquette sont nouvelles : texte sombre sur le corail, texte clair sur le vert profond, fonds beige en clair. Aujourd'hui, aucun test ne vérifie leur contraste.
>
> - **a. Test unitaire de contraste sur la palette** : une petite fonction pure calcule le ratio WCAG. Le test exige au moins 4,5:1 pour le texte sur chaque fond (conteneur, mise en page, corail, panneau vert), dans les deux thèmes. Une régression future de la palette fait alors échouer `npm test`.
> - **b. Contrôle visuel seulement** : pas de code en plus, mais rien n'empêche une dérive.
>
> 👉 **Reco : a**, c'est la seule partie de « lisible » qu'on peut prouver automatiquement, et elle coûte peu.

✅ a

> **[QA] - Q15 · Couleurs hors palette (graphiques, tags)** [convention]
> Les courbes ELO tirent leurs couleurs d'une teinte calculée (`hsla`) et ignorent la palette. Plusieurs tags utilisent les couleurs prédéfinies `'green'`/`'red'` d'antd (historique, classement de saison, codes matchs, mathématiques). Il reste aussi des couleurs en dur, déjà listées dans la dette. Le profil demande « aucune couleur en dur qui jure ».
>
> - **a. Dans le périmètre** : graphiques et tags passent sur les tokens (success, error, primary…). Les fonctions de couleur de `chart.ts`, qui ne sont pas testées aujourd'hui, reçoivent un test, et la ligne de dette est fermée.
> - **b. Hors périmètre, écart accepté** : on vérifie seulement que rien n'est illisible. Le reste est noté dans la dette, et le critère « aucune couleur qui jure » est assoupli.
>
> 👉 **Reco : a**, sinon les écrans les plus consultés (classement, joueur) garderont le look antd, et le critère ne pourra pas être validé.

✅ a. Dans le périmètre.

> **[QA] - Q16 · Tableaux étroits en mono sur mobile**
> JetBrains Mono est plus large que la police actuelle. Le tableau de classement de saison n'a pas de défilement horizontal et a des colonnes fixes de 30 à 60 px. La maquette abaisse aussi le texte à 13 px.
>
> - **a. Critère explicite** : sous 768 px (vérifié à 375 px) et sur ordinateur, aucun chiffre ni nom n'est coupé ou ne passe à la ligne de façon illisible dans les classements et les statistiques, et les chiffres sont alignés (chiffres tabulaires). Les largeurs ou la taille sont ajustées si besoin.
> - **b. Défilement horizontal accepté** : on ajoute un `scroll` au tableau de saison comme aux autres, et ses colonnes peuvent défiler.
>
> 👉 **Reco : a**, le classement est l'écran central sur téléphone, et le faire défiler à l'horizontale dégraderait la lecture.

✅ Autre : « on adapte les largeurs pour mieux gérer sur téléphone, mais on autorise le scroll au besoin si c'est trop large. »

> **[Sécurité] - Q17 · Image Unsplash des pages plein écran**
> Les pages `/auth/callback`, `/auth/logout-callback` et `/invite` affichent en fond une photo Unsplash « premium », chargée directement depuis les serveurs d'Unsplash (hotlink). À chaque visite, l'adresse IP du visiteur part donc chez un tiers. Le choix des polices auto-hébergées évite justement ça. Le `?code=` de l'OIDC, lui, ne fuit pas : le navigateur n'envoie que l'origine. L'image tranchera aussi avec la nouvelle identité « hardware rétro ».
>
> - **a. La remplacer pendant le restyle par un fond local** (motif CSS dans l'esprit de la trame de points, ou image servie par l'app) : plus aucune requête vers un tiers dans l'app, ces trois pages s'alignent sur la nouvelle identité, et le risque de licence d'une photo premium en hotlink disparaît. Cela ajoute un écran au périmètre.
> - **b. La laisser telle quelle, hors périmètre, et l'inscrire dans `docs/tech-debt.md`** : le périmètre reste au plus juste. La requête vers un tiers et le décalage visuel restent sur ces trois pages.
>
> 👉 **Reco : a**, car c'est la seule ressource tierce qui reste dans l'app et le restyle passe déjà par ce composant.

✅ a (« normalement la page n'apparaît même plus grâce à l'identity server »).

> **[UX] - Q18 · Quels écrans portent la signature**
> Le thème global (polices, palette, rayons, étiquettes en capitales, titres en police display) s'applique déjà à toutes les pages. Faut-il aussi retoucher certains écrans un par un ?
>
> - **a. Habillage + accueil + écrans phares** : le menu, l'en-tête, la trame et l'accueil, comme dans la maquette, plus des retouches sur le classement (podium, rang), la fiche joueur (bloc ELO, succès) et le nouveau match (score). L'historique, le duo et l'admin héritent seulement du thème. La signature se voit là où les gens vont le plus souvent, avec un périmètre qui reste limité.
> - **b. Habillage + accueil seulement (la maquette)** : c'est le plus rapide. Les autres pages gardent une mise en page antd sous les nouvelles couleurs, ce qui peut donner un rendu hybride.
> - **c. Toutes les pages, une par une** : le rendu est le plus homogène, mais c'est une grosse PR, difficile à relire.
>
> 👉 **Reco : a**, c'est le meilleur rapport entre l'effet visible et la taille de la PR.

✅ a

> **[UX] - Q19 · Police display**
> Unbounded est proposée pour les titres. Garde-t-on ce choix ?
>
> - **a. Unbounded** : police variable, large et arrondie, avec plusieurs graisses. Elle est proche de l'horloge des captures et va bien avec JetBrains Mono. Elle est déjà dans la maquette.
> - **b. Krona One / Michroma** : encore plus proches de l'esthétique des captures (police large, « instrument »). Elles n'ont qu'une graisse, ce qui ne permet pas de hiérarchie entre les titres h1 et h5, et elles sont très larges sur mobile.
> - **c. Space Grotesk** : plus sobre et très lisible, mais elle n'a presque rien de « hardware rétro ».
> - **d. Orbitron** : très science-fiction, elle vieillit vite et ses chiffres sont peu lisibles.
>
> 👉 **Reco : a**, c'est la seule qui donne le côté large des captures tout en offrant plusieurs graisses.

✅ a

> **[UX] - Q20 · Où utiliser la police display**
> La maquette l'applique aux titres, aux titres de modale et de tiroir, et aux valeurs des `Statistic`. Doit-on l'étendre ?
>
> - **a. Titres + chiffres-clés** : ELO, scores des matchs, rang au classement, statistiques, avec des chiffres à largeur fixe pour que les colonnes restent alignées. C'est l'équivalent de l'horloge « 00:25 » des captures. Il faudra vérifier qu'un ELO à 4 chiffres et un score tiennent sur mobile.
> - **b. Titres seulement** : c'est plus sobre, mais les chiffres, qui sont le cœur de l'app, restent en mono standard.
>
> 👉 **Reco : a**, les gros chiffres sont l'élément le plus reconnaissable des captures.

✅ a

> **[UX] - Q21 · Jauges en segments**
> Les captures montrent des jauges en segments orange. Dans l'app, la seule jauge est la progression des succès (fiche joueur).
>
> - **a. Oui, sur les succès** : on passe ces jauges en segments avec l'option native d'antd. Les couleurs de rareté sont conservées. Il n'y a pas de nouveau composant.
> - **b. Non** : les jauges restent continues, et l'élément est noté pour plus tard.
>
> 👉 **Reco : a**, c'est un élément signature peu coûteux et natif antd.

✅ a

> **[UX] - Q22 · Contrastes AA en thème clair**
> Vérifié sur la maquette : en thème clair, le corail utilisé comme couleur de lien fait 3,1:1 sur les cartes et 2,7:1 sur le fond. Le vert « succès » fait 3,7:1 (scores gagnants) et l'orange « avertissement » 2,7:1. Le minimum AA pour du texte de 13 px est 4,5:1. Le thème sombre passe partout.
>
> - **a. Viser AA et foncer les teintes en texte** : le corail vif reste pour les fonds (bouton, carte, item actif avec texte foncé : 5,4:1). Les liens et les textes vert et orange prennent une teinte plus foncée en thème clair. On ajoute AA aux critères d'acceptation.
> - **b. Garder les couleurs de la maquette** : le rendu est plus vif, mais les liens et les scores sont peu lisibles en thème clair.
>
> 👉 **Reco : a**, le texte est en petite mono, donc le contraste compte encore plus.

✅ a

> **[UX] - Q23 · Taille du texte courant**
> La maquette passe le corps de 14 à 13 px en JetBrains Mono. Une mono est environ 15 % plus large qu'une police classique, et ses petites tailles fatiguent vite sur mobile.
>
> - **a. 14 px partout, 13 px dans les tableaux** : le texte reste lisible, et les tableaux (classement, historique) gardent de la place sur mobile.
> - **b. 13 px partout (maquette)** : c'est plus dense et plus « écran d'appareil », mais à la limite de la lisibilité sur mobile.
> - **c. 14 px partout** : c'est le plus lisible, mais les tableaux risquent de déborder sous 768 px.
>
> 👉 **Reco : a**, c'est le bon compromis entre lisibilité et largeur des tableaux.

✅ b (13 px partout)

> **[UX] - Q24 · Menu latéral en thème clair**
> La maquette garde le menu latéral sombre en thème clair aussi. Il ne s'affiche que sur desktop : le mobile a un tiroir.
>
> - **a. Sombre dans les deux thèmes** : il rappelle le boîtier anthracite des captures et donne un repère fixe. Ses contrastes passent (7,7:1, item actif 5,4:1). Le tiroir mobile doit suivre le même parti pour rester cohérent.
> - **b. Clair en thème clair** : c'est plus classique, mais on perd l'effet « appareil » et ça ressemble davantage à antd.
>
> 👉 **Reco : a**, c'est l'élément qui porte le mieux l'identité en thème clair.

✅ a

> **[UX] - Q25 · Clavier sur les cartes de l'accueil**
> Les cartes « Enregistrer un nouveau match » et « Comprendre les points » sont cliquables à la souris seulement : on ne peut pas les atteindre au clavier. Ce n'est pas listé dans la dette. Sur fond corail ou vert, un anneau de focus corail ne se verrait pas non plus.
>
> - **a. Corriger dans cette feature** : les cartes deviennent atteignables au clavier et activables avec Entrée ou Espace, avec un focus visible (contour contrasté) sur tous les fonds. La carte des succès fait déjà ainsi. Comme on refait ces cartes, ça coûte peu.
> - **b. Hors périmètre** : on l'ajoute à `docs/tech-debt.md`.
>
> 👉 **Reco : a**, on touche déjà ces cartes, et le focus doit être pensé avec les nouveaux fonds.

✅ a

## Tour 2

> **[Métier] - Q26 · Rôle du jaune dans la nouvelle palette**
> Tu veux du bleu et du violet avec « une note de jaune ». Le jaune appartient à la même famille que l'or, qui porte déjà deux sens métier : la 1re place du podium et le plus haut niveau de rareté des succès. Si le jaune sert aussi à l'action principale (boutons, menu actif, carte mise en avant), un joueur peut confondre « champion » ou « succès légendaire » avec un simple bouton.
>
> - **a. Le jaune sert à l'action principale et à la sélection ; l'or du podium et de la rareté maximale tire vers un or chaud et métallique** (ambre ou orangé, nettement à part de l'accent) : l'accent jaune donne la « note » voulue sur chaque écran. Le sens de l'or reste porté par sa teinte et par ce qui l'accompagne (place affichée, badge de succès).
> - **b. Le jaune est réservé aux médailles et à la rareté ; l'action principale prend un bleu ou un violet vif** : aucun risque de confusion. En revanche, le jaune n'apparaît qu'en touches rares (classement, succès) et l'accueil peut sembler monochrome.
> - **c. Le jaune sert aux deux, sans distinction** : palette la plus simple, mais la 1re place et le niveau de succès maximal se lisent comme des éléments cliquables.
>
> 👉 **Reco : a**, la note de jaune se voit partout, et l'or garde son sens grâce à une teinte distincte.

✅ Autre : « en fait je préfèrerais du néobrutalisme en noir et blanc avec des touches de couleur (70 % blanc/noir, 20 % couleur secondaire et 10 % couleur d'action), avec les 2 couleurs vives pour contraster. Avoir un border radius plutôt faible. Et limite avoir les lignes extérieures des tableaux et cartes qui se prolongent autour, pour avoir un style un peu plus allongé et plus « grille » que juste des cartes posées. » → la direction « hardware rétro » et les palettes bleu/violet/jaune sont abandonnées ; cette réponse remplace aussi la consigne de Q3 « pas de noir ou blanc brut ».

> **[Tech] - Q27 · Composant des chiffres-clés**
> Q20 demande d'afficher les chiffres-clés en police display (Unbounded). Or le composant `Statistic` d'antd n'est utilisé nulle part dans `src/`. Aujourd'hui, les chiffres de l'accueil, du classement et de la fiche joueur sont du `Typography` ou du texte brut, avec des styles qui varient selon l'écran. Le réglage `statistic` de la maquette n'a donc aucun effet.
>
> - **a. Passer les chiffres-clés des écrans visés sur `Statistic` d'antd** : un seul réglage global dans le `ConfigProvider` (petite étiquette en capitales au-dessus, valeur en display, chiffres alignés) les habille tous, ce qui suit la règle « outils antd d'abord ». Il faut remplacer le balisage de ces chiffres dans les écrans visés, sans changer leurs données.
> - **b. Créer un composant partagé « chiffre-clé » qui habille `Typography`** : on garde la main sur le rendu exact, mais c'est un style maison de plus, à côté de la config antd.
> - **c. N'habiller que les titres et laisser les chiffres tels quels** : moins de changements, mais l'effet « gros chiffres d'afficheur » des captures disparaît.
>
> 👉 **Reco : a**, c'est le composant antd fait pour ça, et un seul réglage global habille tous les chiffres-clés.

✅ a

> **[UX] - Q28 · Palette bleu / violet / jaune**
> Trois palettes, toutes à fonds francs et colorés (ni crème, ni noir, ni blanc brut), très contrastées. Règles communes : le jaune sert à l'action et à la sélection, toujours en fond avec un texte foncé, jamais en couleur de texte en clair ; l'or des médailles et de la rareté maximale devient un ambre métallique (`#f0a30a` sombre, `#8a5a00` clair, ≥ 4,7:1) ; menu latéral sombre dans la teinte la plus profonde ; rareté bleue en azur et violette en lilas (≥ 5:1) ; tag « Nouveau » cyan en sombre, bleu pétrole en clair (≥ 5,5:1). Ratios WCAG ; « conteneur » = fond des cartes, « page » = fond derrière ; courbes ≥ 3:1 sur le conteneur.
>
> - **a. Indigo signal** : indigo nuit franc, panneaux violet électrique, jaune seul point chaud. Sombre : page `#1c1f5e`, conteneur `#252a75`, panneau `#6a3df0` + texte `#ffffff` (5,9), accent `#ffd23f` + texte `#1c1f5e` (10,3), texte `#f3f1ff` (11,3 / 13,4), secondaire `#c3c3ee` (7,4), victoire `#4ff0a4` (8,6), défaite `#ff7a96` (5,1), courbes `#ffd23f` `#4fd8ff` `#ff8ad8` `#9dff6b` `#ffa24f`. Clair : page pervenche `#b9bdf5`, conteneur lavande `#eceaff`, panneau `#4b22c9` + `#ffffff` (8,9), accent `#ffd23f` + `#1c1f5e` (10,3), liens `#4b22c9` (7,5), texte `#14164a` (14,3 / 9,4), secondaire `#454880` (7,1), victoire `#08703f` (5,2), défaite `#c4183f` (5,0), courbes `#4b22c9` `#8a6200` `#0b7fa8` `#c2187a` `#2f7d1f`.
> - **b. Cobalt et lilas** : bleu cobalt saturé, panneaux lilas clair à texte foncé ; la plus franche et pop, la plus vive à l'usage prolongé. Sombre : page `#0f2a8a`, conteneur `#163aa8`, panneau `#b9a6ff` + `#1a0f4a` (8,2), accent `#ffe14d` + `#0f1e5c` (11,9), texte `#ffffff` (9,5 / 12,2), secondaire `#cdd8ff` (6,7), victoire `#6af5b8` (7,0), défaite `#ffa0b0` (4,9), courbes `#ffe14d` `#6af5ff` `#ffa0e6` `#b6ff7a` `#ffb86b`. Clair : page `#8fb0ff`, conteneur `#e2eaff`, panneau `#2a3fd6` + `#ffffff` (7,6), accent `#ffd84a` + `#0b1550` (12,3), liens `#1d2fc2` (7,8), texte `#0b1550` (14,1 / 7,9), secondaire `#33407a` (8,1), victoire `#076b40` (5,5), défaite `#c2183a` (5,0), courbes `#1d2fc2` `#8a5a00` `#b0177a` `#0a7d8c` `#5b2bc4`. Rareté bleue et tag info au plus près du fond (≥ 5:1 mais faible écart de teinte).
> - **c. Prune électrique** : fond violet prune, panneaux bleu électrique, jaune doré ; plus chaude, « synthwave ». Sombre : page `#3a1257`, conteneur `#4a1a6e`, panneau `#2f5bff` + `#ffffff` (5,2), accent `#ffc928` + `#2a0c40` (11,1), texte `#fbf3ff` (11,6 / 13,8), secondaire `#d6c2ea` (7,7), victoire `#52e8a0` (8,1), défaite `#ff8a93` (5,6), courbes `#ffc928` `#5fd0ff` `#ff8ad0` `#8cf07a` `#a7b4ff`. Clair : page `#d6b8f5`, conteneur `#f3e8ff`, panneau `#2341d8` + `#ffffff` (7,4), accent `#ffc928` + `#24093d` (11,5), liens `#6a1fb5` (7,2), texte `#24093d` (15,1 / 10,2), secondaire `#563d70` (7,7), victoire `#087346` (5,0), défaite `#b5162f` (5,7), courbes `#6a1fb5` `#2341d8` `#8a5a00` `#b0176f` `#0a7a8a`. Le jaune doré est le plus proche de l'ambre : l'or devra être poussé plus vers l'orange.
>
> 👉 **Reco : a**, traduction la plus directe de la demande ; l'indigo laisse au jaune, à la victoire et à la défaite le plus d'écart de teinte, et tout passe l'AA dans les deux thèmes. Dans les trois, le conteneur clair reste pâle (lavande ou bleu glacier) : il peut être foncé d'un cran en restant ≥ 4,5:1.

✅ Autre : « revois selon 26, fais des maquettes rapides. »

## Tour 3

Maquettes HTML rapides fournies à l'utilisateur (hors dépôt) : les trois palettes de Q32 en sombre et en clair, la grille à traits prolongés (Q30 a), les ombres dures (Q34 a), les couleurs de sens en aplats (Q29 a) et les courbes ELO (Q31 a), avec un sélecteur de police display (Q33) et une bascule de largeur mobile.

> **[Métier] - Q29 · Couleurs de sens et règle 70/20/10**
> Le néobrutalisme ne donne que deux couleurs vives : la secondaire (20 %) et l'action (10 %). Or l'app affiche déjà des couleurs porteuses de sens métier : victoire / défaite et gain / perte d'ELO (2 couleurs) ; or / argent / bronze et haut / bas de classement (5 tonalités) ; la rareté des succès (6 niveaux : vert → bleu → violet → magenta → rouge → or), dont tu as gardé les familles en Q4.
>
> - **a. Les couleurs de sens forment une couche à part, hors du 70/20/10, dessinée dans le même style** : aplats francs, bordure noire, pas de dégradé, et uniquement sur les petits éléments qui portent ce sens (delta d'ELO, tags de place, badges de rareté, jauges). Le 70/20/10 régit les surfaces, l'habillage et les actions. Contrainte pour UX : ni la secondaire ni l'action ne doit être un vert ou un rouge, sinon on lirait une victoire ou une défaite.
> - **b. Tout se plie aux deux couleurs vives** : la victoire et le gain prennent la couleur d'action, la défaite et la perte du noir ou du barré. Les médailles et la rareté passent en niveaux de gris avec un numéro ou un nombre de segments. La palette devient très pure, mais on revient sur Q4, les joueurs perdent leurs repères, et une victoire se confond avec un bouton.
> - **c. Mélange** : victoire et défaite gardent le vert et le rouge (couche à part), mais les médailles et la rareté se plient au noir et blanc plus les deux couleurs vives. C'est moins de couleurs, mais la rareté à 6 niveaux devient difficile à distinguer avec si peu de teintes.
>
> 👉 **Reco : a**, c'est ce que fait le néobrutalisme d'habitude : peu de couleur sur les surfaces, mais une couleur franche là où elle porte une information. Et Q4 reste respecté.

✅ a

> **[Tech, UX] - Q30 · Lignes de grille prolongées** [convention]
> Tu veux que les bordures des cartes et tableaux se prolongent autour d'eux, pour l'effet « grille ». Aucun outil antd (token, token de composant, style sémantique) ne sait dessiner en dehors d'un composant. `Card.Grid` trace bien des lignes partagées, mais seulement à l'intérieur d'une même carte. Il faut donc un peu de CSS maison, et la question est où le mettre.
>
> - **a. Un composant de mise en page partagé « grille », en emotion** : ses cases partagent leurs bordures, et des pseudo-éléments prolongent les lignes jusqu'aux bords de la page. Cartes et tableaux posés dedans perdent leur propre bordure : c'est la grille qui trace les lignes. La convention notera que c'est le seul style maison de l'identité, parce qu'antd ne le permet pas. Chaque écran visé (accueil, classement, fiche joueur, nouveau match) doit être replacé dans cette grille. (Précision UX : sur mobile, les cases s'empilent avec un trait entre chacune.)
> - **b. Un fond quadrillé sur toute l'app** : aucun écran n'est touché, mais les lignes ne tombent pas sur les bords des cartes, donc l'effet est décoratif plutôt que structurel.
> - **c. `Card.Grid` d'antd seulement** : c'est 100 % antd, mais l'effet reste à l'intérieur d'une carte et ne marche pas pour les tableaux ni pour la mise en page des écrans.
>
> 👉 **Reco : a**, c'est la seule option qui aligne vraiment les lignes sur les bords des cartes et tableaux, et elle concentre le CSS maison en un seul endroit documenté.

✅ Autre : « oublie le côté grille pour le moment et garde les espaces actuels entre les composants. » → pas de grille ni de lignes prolongées dans cette feature (hors périmètre) ; les espacements actuels sont conservés ; aucun CSS maison de grille.

> **[QA] - Q31 · Distinguer les saisons du graphique ELO**
> Sur la fiche joueur, le graphique par saison trace une courbe par saison sélectionnée, sans limite de nombre. Aujourd'hui, chaque saison reçoit une teinte calculée. Avec seulement deux couleurs vives en plus du noir et blanc, on ne peut plus distinguer chaque saison ni le prouver par un test (« chaque saison se distingue des autres »).
>
> - **a. Couleur + style de trait** : la saison la plus récente prend la couleur d'action, la précédente la couleur secondaire. Les suivantes sont en noir ou blanc (selon le thème), en traits pleins, tiretés ou pointillés. La légende affiche le style de chaque saison. Un test unitaire vérifie que les N premières saisons (N = 8 par exemple) ont toutes un couple couleur/trait différent et un contraste ≥ 3:1 sur le fond. Cela reste fidèle au 70/20/10.
> - **b. Palette de graphique à part** : 5 à 8 couleurs réservées aux courbes, hors de la règle 70/20/10. Les saisons sont plus faciles à distinguer, mais c'est une exception à la direction, et la page joueur devient la plus colorée de l'app.
> - **c. Limiter la sélection à 2 saisons** : la règle des couleurs est respectée sans compromis, mais on perd une fonction actuelle (comparer plusieurs saisons) alors que Q5 limite la feature au style.
>
> 👉 **Reco : a**, c'est la seule option qui garde la direction et la fonction actuelle, et elle se prouve par un test.

✅ a, avec en plus : « tu peux ajouter des % de teinte des couleurs principales ou modifier le type de trait ? (dot) » → au-delà des deux premières saisons, varier aussi l'intensité (pourcentage de teinte) des couleurs principales et le type de trait (pointillé…).

> **[UX] - Q32 · Palette néobrutaliste**
> Base commune (70 % noir et blanc) — sombre : page `#0a0a0a`, conteneur `#141414`, traits et texte `#f2f2f2` (16,5 / 17,7), secondaire de texte `#a3a3a3` (7,3) ; clair : page `#f2f2ee`, conteneur `#ffffff`, traits et texte `#0a0a0a` (19,8 / 17,6), secondaire de texte `#555555` (7,5). Couleurs de sens communes : victoire `#3ddc84` sombre (10,3) / `#0a7a3e` clair (5,4) ; défaite `#ff5c5c` (6,1) / `#c8102e` (5,9) ; or ambre `#f0a30a` (8,7) / `#8a5a00` (5,9). Aucune secondaire ni action n'est verte ou rouge. Ombre dure : de la couleur secondaire en sombre, noire `#0a0a0a` en clair. Courbes : selon Q31 (suites de 5 couleurs en repli).
>
> - **a. Jaune citron + bleu électrique** : néobrutalisme classique, affiche Bauhaus, le duo le plus contrasté. Sombre : secondaire `#ffe600` + texte noir (15,6), action `#2f5bff` + texte blanc (5,2), liens `#8fa8ff` (8,1). Clair : secondaire `#ffe600` (15,6), action `#2a50e8` + blanc (6,2), liens `#2a50e8` (6,2). Bouton principal, menu actif, carte « Enregistrer un nouveau match » : bleu ; en-têtes (bandeau), survols, carte « Comprendre les points » : jaune. Attention : jaune citron voisin de l'ambre des médailles (écart par la teinte orangée et la bordure noire).
> - **b. Lilas + jaune** : plus ludique et doux, « outil créatif ». Sombre : secondaire `#b69cff` + noir (8,7), action `#ffd400` + noir (13,8), liens `#ffd400` (12,9). Clair : secondaire `#b69cff` (8,7), action `#ffd400` + noir (13,8), liens `#5b2bd1` (7,7). Action (bouton, menu actif, carte match) : jaune ; en-têtes, survols, carte « Comprendre les points » : lilas. Attention : jaune voisin de l'ambre.
> - **c. Rose bonbon + violet électrique** : la plus pop et singulière, sans jaune (l'or reste seul dans sa famille). Sombre : secondaire `#ff9ad5` + noir (10,2), action `#7c3aed` + blanc (5,7), liens `#b794ff` (7,6). Clair : secondaire `#ff9ad5` (10,2), action `#7c3aed` + blanc (5,7), liens `#7c3aed` (5,7). Action : violet ; en-têtes, survols, carte « Comprendre les points » : rose. Attention : rose le plus proche du rouge de défaite (distinct par la teinte, jamais en texte).
>
> 👉 **Reco : a**, jaune et bleu sont les deux couleurs vives les plus opposées, aucune n'évoque une victoire ou une défaite, et tous les couples passent l'AA dans les deux thèmes.

✅ a, avec en plus : « peut-être mettre du vert en principal / barre sur le côté pour rappeler la couleur du baby-foot ? Trouver la teinte complémentaire pour la couleur d'action. » → piste : un vert « baby-foot » comme couleur principale (au moins le menu latéral), et une couleur d'action complémentaire de ce vert. Entre en conflit avec la contrainte de Q29 (ni secondaire ni action en vert ou rouge) : à trancher.

> **[UX] - Q33 · Police display avec le néobrutalisme**
> Unbounded est ronde et large : elle collait au « hardware rétro », moins aux angles vifs et aux traits épais du néobrutalisme. JetBrains Mono reste le texte courant. La police display sert aux titres et aux chiffres-clés (Q20).
>
> - **a. Space Grotesk** : grotesque géométrique, variable de 300 à 700, avec des chiffres tabulaires. Elle est issue de Space Mono, donc très cohérente avec une mono.
> - **b. Archivo** : variable, jusqu'au 900 (l'équivalent d'Archivo Black), avec des largeurs variables. C'est la plus « coup de poing » pour les gros chiffres, mais elle est plus banale dans les petits titres.
> - **c. Bricolage Grotesque** : variable, avec beaucoup de caractère. Elle est la plus singulière, mais ses chiffres sont moins réguliers pour un ELO ou un score.
> - **d. Garder Unbounded** : rien ne change côté polices, mais le mélange d'arrondis et de néobrutalisme est moins net.
>
> 👉 **Reco : a**, son accord avec JetBrains Mono est le plus naturel, et ses chiffres tabulaires restent nets en grand.

✅ d (garder Unbounded)

> **[UX] - Q34 · Rayon, trait et ombres**
> Le néobrutalisme repose sur des traits épais et souvent sur des ombres dures décalées. Il reste à fixer le rayon (« plutôt faible »), l'épaisseur du trait et les ombres. Le trait épais se règle composant par composant : en global, il épaissirait aussi l'anneau de focus et les lignes internes des tableaux.
>
> - **a. Rayon de 4 px (2 px sur les petits éléments), trait de 2 px sur les cartes, boutons, champs et cases de la grille, et ombre dure de 4 px seulement sur les éléments cliquables** (boutons, cartes de l'accueil) : l'ombre est noire en clair et prend la couleur secondaire de la palette en sombre ; au clic, l'ombre disparaît et l'élément « s'enfonce » ; les cases de la grille n'ont pas d'ombre, puisqu'elles partagent leurs traits ; l'ombre sert aussi d'indice « cliquable ».
> - **b. Même rayon et même trait, sans aucune ombre** : c'est plus sobre, mais moins typé néobrutalisme, et rien ne distingue au premier coup d'œil une carte cliquable.
> - **c. Rayon de 0 et ombres partout** : c'est du néobrutalisme pur, mais c'est contraire à « plutôt faible », et les ombres se chevauchent dans une grille aux traits partagés.
>
> 👉 **Reco : a**, l'ombre dure devient un signal d'interaction plutôt qu'une décoration, et elle n'entre pas en conflit avec la grille.

✅ Autre : « ne fais peut-être pas en pixels : changer la taille d'écran changera la taille et la visualisation du composant. Il faut que ce soit proportionnel pour toujours garder le même style visuellement, peu importe la taille de l'écran. » → rayon, trait et ombres (et sans doute tailles) en unités proportionnelles ; option de base (rayon faible, trait épais, ombre dure sur les éléments cliquables) non tranchée en pixels.

## Tour 4

Maquette HTML rapide fournie (hors dépôt) : les trois options de Q37, sans grille, en Unbounded + JetBrains Mono.

Note du PO : Tech, QA et UX posent chacun une question sur les proportions (Q35, Q36, Q38), avec des options différentes et un désaccord de fait. Tech constate qu'antd n'accepte que des nombres (convertis en `px`) pour ses tailles : une taille qui varie en continu avec l'écran n'est pas faisable par les seuls tokens (il faudrait recalculer le thème en JS). UX écrit « Tech confirme la faisabilité ». Les trois sont posées ensemble, avec cette note.

> **[Tech] - Q35 · Proportions selon la taille d'écran** [convention]
> Tu veux que rayon, trait et ombres gardent le même rendu quelle que soit la taille d'écran. Deux constats : antd n'accepte que des nombres pour ses tailles (taille de texte, épaisseur de trait, hauteur des contrôles) ; il les convertit en `px` et en calcule d'autres valeurs (tailles de titres, focus `3 × trait`) : des valeurs fluides (`rem`, `clamp()`) dans ces tokens cassent ces calculs. Une taille qui varie en continu avec l'écran n'est donc pas possible avec les outils antd. Le `px` du CSS n'est pas un pixel physique : le navigateur l'ajuste à la densité de l'écran. Un bouton de 32 px avec un rayon de 3 px a le même rapport rayon/bouton sur téléphone et sur grand écran ; ce qui change, c'est la place du composant dans la page, pas son aspect.
>
> - **a. Des rapports fixes, en `px`, dérivés d'une seule base** : dans le thème, rayon, trait et décalage d'ombre sont calculés comme des fractions de la taille de texte et de la hauteur des contrôles. Chaque composant garde le même aspect partout. On reste à 13 px de texte partout (Q23) et à 100 % sur les outils antd. Les proportions sont faciles à tester.
> - **b. Une échelle par breakpoint** : mêmes rapports qu'en (a), mais toutes les tailles sont multipliées par un facteur selon le breakpoint antd (par exemple 0,9 sur mobile, 1,1 sur très grand écran), éventuellement avec l'algorithme compact d'antd sous `md`. Le thème est recalculé seulement quand on change de breakpoint. Ça remet en cause Q23, et le texte peut descendre sous 12 px sur mobile.
> - **c. Une mise à l'échelle fluide de toute l'interface (`zoom` CSS sur la racine)** : tout devient proportionnel à la largeur, mais c'est du CSS global hors des outils antd. Ça perturbe les graphiques (canvas), le positionnement des popovers et tiroirs, la lisibilité sur mobile et le zoom du navigateur.
>
> 👉 **Reco : a**, ça répond à « garder le même style visuel partout » sans sortir d'antd ni toucher à la lisibilité. On garde (b) en réserve si tu veux aussi que les tailles grossissent sur grand écran.

✅ a

> **[QA] - Q36 · Ce qui devient proportionnel, et dans quelles bornes** [convention]
> En proportionnel pur, un trait de 2 px pensé pour un ordinateur à 1440 px tombe à 0,5 px sur un téléphone à 375 px (flou ou invisible) ; sur un écran de 2560 px, il devient trop épais. Q23 a fixé le texte à 13 px partout, et Q30 garde les espacements actuels.
>
> - **a. Rayon, trait et ombre dure proportionnels, avec un minimum et un maximum** : ces valeurs suivent la largeur entre 360 et 1920 px, puis restent fixes au-delà. Le trait ne descend jamais sous 1 px. Le texte reste à 13 px (Q23) et les espacements ne changent pas (Q30). Preuve : un test unitaire sur les bornes, puis des valeurs relevées dans le navigateur à 360, 375, 768, 1024, 1440 et 1920 px, avec des captures.
> - **b. Tout proportionnel, texte et espacements compris, avec les mêmes bornes** : la page entière est mise à l'échelle comme une image. Cela revient sur Q23 et Q30. Le texte descend sous 13 px sur téléphone, sauf minimum, et la preuve doit couvrir la lisibilité à chaque largeur.
> - **c. Proportionnel à la taille du composant, pas de l'écran** : un gros bouton a un trait plus épais qu'un petit, mais la largeur de l'écran ne change rien. Même rendu partout, sans trait sous 1 px, mais cela ne suit pas la taille de l'écran.
>
> 👉 **Reco : a**, c'est ce qui garde le même aspect à toutes les largeurs sans trait invisible sur téléphone, et sans revenir sur Q23 et Q30.

✅ a

> **[UX] - Q37 · Vert baby-foot, action complémentaire et couleurs victoire/défaite**
> Tu veux un vert « tapis de baby-foot » en couleur principale (au moins le menu latéral) et une couleur d'action complémentaire. Q29 a fixé que ni la secondaire ni l'action ne serait verte ou rouge. Or la complémentaire d'un vert est un magenta, qui a la même luminosité que le rouge de défaite (1,1:1) : seule la teinte les distingue. Le jaune et le bleu de Q32 a laissent leur place au vert et à sa complémentaire. Base commune : 70 % noir et blanc, l'or en ambre seul dans sa famille, ombres dures vertes en sombre.
>
> - **a. Vert en grandes surfaces seulement, action décalée vers le violet-magenta, victoire et défaite inchangées avec ▲▼** : vert tapis — menu latéral `#145c34` dans les deux thèmes (texte blanc 8,0:1), panneaux et bandeaux `#1e7a46` (texte blanc 5,3:1), jamais sur un petit élément, aucune victoire ni défaite posée sur du vert ; action `#c06bff` + texte noir 6,4:1 en sombre (6,0:1 sur le conteneur), `#7e22ce` + texte blanc 7,0:1 en clair ; victoire `#3ddc84` / `#0a7a3e` et défaite `#ff5c5c` / `#c8102e` (≥ 5,4:1) en petits aplats à bordure noire, toujours avec ▲ ou ▼ ; bouton principal, item actif, carte « Enregistrer un nouveau match » : violet ; en-têtes et carte « Comprendre les points » : vert ; survols : violet clair ; courbes sombre `#c06bff` plein, `#3fb874` plein, `#dcaeff` pointillé, `#95d8b3` tireté, blanc mixte (7,3 à 16,5:1) ; clair `#7e22ce`, `#1e7a46`, `#984ed8` pointillé, `#4b956b` tireté, noir mixte (3,6 à 19,8:1).
> - **b. Victoire et défaite recolorées hors vert et rouge, avec ▲▼, et action en magenta exact** : victoire bleu ciel `#38bdf8` / `#0369a1`, défaite orange `#fb923c` / `#c2410c` (≥ 5,2:1) ; action magenta `#e04fd8` (texte noir 5,9:1) / `#a3199b` (texte blanc 6,6:1) ; vert et magenta libres partout, mais on perd le réflexe « vert = gagné, rouge = perdu ».
> - **c. Magenta exact, victoire et défaite inchangées avec ▲▼** : la vraie complémentaire du vert ; mais sur un écran peu saturé ou pour un daltonien, rien ne distingue un bouton magenta d'une défaite rouge.
>
> 👉 **Reco : a**, le vert tapis porte l'identité du baby-foot, et en le décalant légèrement vers le violet, l'action reste complémentaire sans jamais pouvoir passer pour une défaite. Le doublage ▲▼ couvre aussi le daltonisme rouge-vert.

✅ Autre : « c'est possible de rendre le néobrutalisme plus moderne, un peu à la vibe Revolut / Trade Republic, mais en ajoutant les couleurs vraiment avec parcimonie ? Les couleurs choisies font vieilles, `#24F589` serait peut-être mieux dans l'idée. » → les trois options sont écartées ; néobrutalisme modernisé (esprit néobanque : sobre, très contrasté, couleur rare), couleur vive autour de `#24F589`.

> **[UX] - Q38 · Tailles proportionnelles**
> Tu veux que rayon, trait et ombres, et sans doute le texte, restent visuellement les mêmes quelle que soit la taille d'écran.
>
> - **a. Tout relatif à la taille du texte, avec un texte fluide borné** : texte d'environ 13 px sur téléphone à environ 15 px sur grand écran, progressif entre les deux ; rayon, trait et ombre en fractions de cette taille (rayon ≈ 0,3 × texte, trait ≈ 0,15 × texte, ombre ≈ 0,3 × texte), donc proportions identiques ; respecte le zoom et la taille de police du navigateur (WCAG 1.4.4) ; Q23 devient « 13 px au minimum ».
> - **b. Relatif à la taille du texte, avec un texte fixe à 13 px** : proportions constantes entre le texte et les éléments, zoom respecté ; mais rien ne grandit sur grand écran.
> - **c. Proportionnel à la largeur d'écran, sans borne** : fidèle à la lettre de la demande, mais texte illisible sur téléphone (< 10 px) et énorme en 4K ; zoom du navigateur ignoré.
>
> 👉 **Reco : a**, la seule qui garde le même style à toutes les tailles tout en bornant la lisibilité. Tech confirme la faisabilité avec les tokens antd, qui sont en pixels.

✅ a

Lecture du PO des réponses Q35 a, Q36 a et Q38 a, à confirmer par les personas : une seule base, la taille du texte, fluide entre environ 13 px (360 px de large) et environ 15 px (1920 px), fixe au-delà (Q38 a, Q36 a pour les bornes). Rayon, trait et ombre sont des fractions fixes de cette base (Q35 a), avec un trait jamais sous 1 px (Q36 a). Q23 devient « 13 px au minimum ». Point ouvert pour Tech : comment rendre cette base fluide avec antd (recalcul du thème en JS au redimensionnement, ou par paliers de breakpoint).

## Tour 5

Maquette HTML rapide fournie (hors dépôt) : les trois options de Q40, en sombre et en clair, bascule mobile.

> **[Tech] - Q39 · Comment faire varier la taille du texte selon l'écran** [convention]
> Une correction d'abord : ma reco Q35 (a) gardait une taille fixe partout, alors que UX (Q38) proposait un texte qui grandit avec l'écran. Ta lecture retient le texte qui grandit, avec rayon, trait et ombre en fractions fixes de sa taille ; les deux se combinent, il reste à choisir la mise en œuvre. Un texte qui grandit en continu n'est pas possible : antd n'accepte que des nombres pour ses tailles, et une taille avec décimales rend flou (un trait de 1,95 px par exemple). La règle 13 → 15 px entre 360 et 1920 px, arrondie au pixel, donne donc trois paliers : 13 px jusqu'à ≈ 1 140 px, 14 px jusqu'à ≈ 1 700 px, 15 px au-delà. Avec les fractions retenues, le trait vaut 2 px à toutes les tailles et le rayon environ 4 px.
>
> - **a. Des paliers calés sur les largeurs repères d'antd** (`useBreakpoint`, déjà utilisé dans l'app) : jusqu'à 1 199 px : 13 px ; 1 200 à 1 599 px : 14 px ; 1 600 px et plus : 15 px. Le thème n'est recalculé qu'en changeant de palier (antd ne met alors à jour que ses variables CSS). Pas d'écouteur de redimensionnement à écrire ; la règle tient dans une fonction pure testable. Le passage à 14 px se fait à 1 200 px au lieu de ≈ 1 140 px.
> - **b. Recalculer à chaque redimensionnement, avec un délai** : suit exactement la formule 360 → 1920, mais le résultat arrondi est le même (trois paliers). Il faut écrire et tester un écouteur de redimensionnement, et le thème est recalculé pendant que la fenêtre change de taille.
> - **c. Remplacer les variables CSS d'antd par des tailles fluides (`clamp()`) sur `:root`** : vraiment continu, mais antd a déjà calculé ses tailles dérivées (titres, hauteurs, focus) dans des dizaines d'autres variables ; il faudrait toutes les remplacer à la main, fragile à chaque mise à jour d'antd et hors des outils antd.
>
> 👉 **Reco : a**, même rendu que la formule, au pixel près, sans code de redimensionnement, et avec les outils antd.

✅ Autre : « oublie cette question et la précédente de redimensionnement maintenant qu'on est plus sur un style néobanque. » → plus de tailles proportionnelles à l'écran : Q34 (demande « proportionnel »), Q35, Q36, Q38 et Q39 sont caduques. Tailles fixes en `px` via les tokens antd ; Q23 (13 px partout) redevient la règle. Rayon, trait et ombres sont fixés par Q40.

> **[UX] - Q40 · Néobrutalisme moderne**
> Base commune : surfaces presque noir et blanc pur — sombre : page `#000000`, conteneur `#111111` (à peine distinct), texte `#ffffff` (18,9:1), secondaire `#a1a1a1` (7,3:1) ; clair : page `#f4f4f4`, conteneur `#ffffff`, texte `#000000` (21:1), secondaire `#5c5c5c` (6,7:1). Bordures fines de cartes `#2a2a2a` / `#e3e3e3` (décoratives) ; champs et boutons ≥ 3:1 en trait blanc ou noir plein. Défaite rose-rouge néon `#ff4d6a` (5,9:1) / `#d1123f` (5,4:1), toujours avec ▼. Or ambre `#f0a30a` / `#8a5a00`. Menu latéral noir dans les deux thèmes. Menthe néon `#24f589` : 13:1 sur le conteneur sombre, texte noir dessus 14,5:1 ; en clair, illisible en texte (1,4:1) : seulement en fond avec texte noir, texte vert en `#067a3e` (5,4:1). Reste néobrutaliste : typo forte, gros chiffres Unbounded, aplats nets, noir et blanc francs. Se modernise : trait de 1 px (≈ 0,07 × la base), beaucoup d'air, conteneur à peine distinct de la page. Unbounded tient, en 500-600 pour les titres et 700 pour les gros chiffres.
>
> - **a. Néon = « positif » unique, action monochrome** : ~92 % noir/blanc/gris, ~6 % néon, ~2 % rouge. Bouton principal en aplat blanc + texte noir en sombre (18,9:1), noir + blanc en clair (21:1) ; le néon n'est jamais une action. Néon : victoire, gain d'ELO (▲), saison en cours, item actif du menu (fine barre néon + texte blanc), jauges des succès. Carte « Enregistrer un nouveau match » en aplat blanc ou noir. Survols gris `#1f1f1f` / `#ececec`. Rayon ≈ 0,5 × la base (~7 px), aucune ombre. Courbes sombre : néon plein, blanc plein, néon 60 % `#1c9a59` pointillé, gris `#949494` tireté, blanc mixte (5,2 à 18,9:1) ; clair : `#067a3e` plein, noir plein, vert 75 % `#449b6e` pointillé, gris `#737373` tireté (3,4 à 21:1). Le plus « néobanque » : le vert veut toujours dire « bon pour toi », jamais de conflit avec la victoire, couleur très rare.
> - **b. Néon = action, victoire en noir ou blanc avec ▲** : ~90 % / ~8 % néon / ~2 % rouge. Néon : bouton principal (texte noir 14,5:1, contour noir en clair), item actif, carte « Enregistrer un nouveau match », liens (`#067a3e` en clair). Victoire et gain en blanc ou noir avec ▲, défaite en rouge avec ▼. Rayon ≈ 0,4 × la base (~6 px) ; ombre dure réduite (≈ 0,15 × la base, ~2 px) sur le seul bouton d'action (néon en sombre, noir en clair). Courbes comme a. Plus punchy, mais la victoire perd sa couleur et l'asymétrie défaite rouge / victoire neutre peut paraître négative.
> - **c. Néon pour l'action et la victoire, avec une seconde touche lilas `#b4a0ff`** : ~88 % / ~8 % néon / ~3 % lilas / ~1 % rouge. Néon : action et victoire (▲). Lilas (texte noir 9,4:1 en sombre ; `#5b3df5` 6,1:1 en clair) pour l'information neutre : tag « Nouveau », saison précédente des courbes, survols. Rayon ≈ 0,5 × la base, aucune ombre. Plus riche, mais rouvre le conflit de Q29 (bouton et victoire de même couleur).
>
> 👉 **Reco : a**, la seule où le néon garde un seul sens (« positif ») sans conflit avec Q29 ; l'action en noir ou blanc plein donne justement l'allure « néobanque » moderne, et la couleur y est la plus parcimonieuse.

✅ Autre : « je ne suis pas certain pour la couleur du néon, peut-être trouver une autre combinaison de couleurs ailleurs, fais des recherches. Et si on remplaçait le noir par une couleur en mode clair, et le blanc par la couleur mais plus sombre en mode sombre ? Cherche des inspirations. » → ni le néon `#24f589` ni le noir et blanc pur ne sont acquis ; recherche d'inspirations et de combinaisons à faire, avec des neutres teintés d'une couleur à la place du noir (clair) et du blanc (sombre).

## Tour 6

Maquette HTML rapide fournie (hors dépôt) : les trois options de Q41, en sombre et en clair, bascule mobile. Sources d'inspiration d'UX dans `cadrage/ux.md` (Wise, Monzo, Linear, Qonto, Raycast, Superhuman ; principes seulement, aucune palette de marque reprise).

> **[UX] - Q41 · Neutres teintés et accent**
> Ta proposition, telle que je la comprends : le noir et le blanc purs sont remplacés par une seule famille de couleur. En clair, l'encre (texte, traits, boutons pleins, menu latéral) devient cette couleur en très foncé et le fond une teinte très pâle de la même famille ; en sombre, le fond devient la même couleur en très sombre et le texte une teinte très pâle de cette famille. Autre lecture possible (« lecture 2 ») : seuls les grands aplats (boutons pleins, menu latéral, titres) prennent la couleur à un ton moyen, le texte reste quasi noir ou quasi blanc.
> Base commune : trait 1 px, rayon 7 px, pas d'ombre dure ; action en aplat d'encre plein ; or ambre `#f0a30a` / `#8a5a00` (≥ 5,7:1) ; défaite corail-rouge ▼ `#ff7a6b` / `#c42b1c` (≥ 5,4:1) ; menu latéral dans la teinte la plus foncée de la famille ; bordures de cartes teintées (décoratives), champs et boutons au contour secondaire (≥ 6:1). Courbes (Q31) : saison en cours en accent, précédente en encre, puis accent atténué en pointillé et encre atténuée en tireté, ≥ 3:1.
>
> - **a. Forêt et lime** (inspiration « néobanque verte ») : frais, naturel, rappelle le tapis de baby-foot sans le vert terne. Sombre : page `#0c1a12`, conteneur `#13251a`, texte `#e6f2e4` (13,9:1), secondaire `#9fb8a6` (7,6:1), accent lime `#b6f36a` + texte `#0c1a12` (13,7:1), action en aplat `#e6f2e4` + `#0c1a12` (15,5:1). Clair : page `#eef3e8`, conteneur `#f9fbf5`, encre `#10291b` (14,9:1), secondaire `#4a6352` (6,3:1), lime seulement en fond avec texte d'encre (11,8:1), positif en texte `#2f6b12` (6,2:1), action en aplat `#10291b` + `#f9fbf5`. Accent = positif unique (victoire ▲, gain d'ELO, item actif, jauges, saison en cours), sans conflit avec Q29. Courbes sombre `#b6f36a`, `#e6f2e4`, `#75a14a` pointillé, `#879689` tireté (5,2 à 13,9:1) ; clair `#2f6b12`, `#10291b`, `#628f4b`, `#79887d` (3,6 à 14,9:1). Attention : le niveau vert de la rareté se rapproche du fond (passer au lime ou à un vert plus clair).
> - **b. Marine et aqua** (inspiration « néobanque marine », aqua au lieu du corail trop proche de la défaite) : sérieux, nocturne, très lisible. Sombre : page `#0a1424`, conteneur `#111e33`, texte `#e8eef8` (14,3:1), secondaire `#9fb0c8` (7,6:1), accent `#3ee6c1` + `#0a1424` (11,7:1), action `#e8eef8` + `#0a1424` (15,8:1). Clair : page `#e9eef6`, conteneur `#f8fafd`, encre `#0c1a33` (16,6:1), secondaire `#4a5a75` (6,7:1), aqua en fond seulement (11,0:1), positif en texte `#0a7560` (5,4:1). Accent = positif unique, moins évident que le vert (le ▲ fait le lien). Courbes sombre `#3ee6c1`, `#e8eef8`, `#2c9688`, `#87909f` (4,6 à 14,3:1) ; clair `#0a7560`, `#0c1a33`, `#469687`, `#767f8e` (3,4 à 16,6:1). Attention : rareté bleue et tag « Nouveau » proches du fond marine (azur clair en sombre).
> - **c. Violet profond et lilas, accent d'action** (inspiration « violet allégé », neutres teintés générés) : le plus « app moderne », doux et un peu tech. Sombre : page `#120d1f`, conteneur `#1a142b`, texte `#efeaf8` (15,1:1), secondaire `#b0a6c6` (7,7:1), accent `#a594ff` + `#120d1f` (7,5:1). Clair : page `#f0edf7`, conteneur `#faf9fd`, encre `#1c1233` (16,9:1), secondaire `#5a5073` (7,1:1), lilas en fond (7,0:1), en texte `#5b3fd6` (6,4:1). Un lilas ne peut pas dire « positif » : il sert à l'action et à la sélection ; victoire verte `#4fe09a` (10,6:1) / `#0a7a3e` (5,2:1) avec ▲, défaite rouge ▼ (couche à part, Q29). Courbes sombre `#a594ff`, `#4fe09a`, `#6d61aa`, `#8f8a9c` (3,3 à 10,6:1) ; clair `#5b3fd6`, `#0a7a3e`, `#836ee0`, `#807a8e` (3,8 à 6,4:1). Attention : le niveau violet de la rareté se fond dans le fond (magenta ou fortement éclairci).
>
> Unbounded tient avec les trois.
>
> 👉 **Reco : a**, la seule où l'accent porte naturellement le sens « positif », couleur rare avec un seul sens ; le vert forêt rappelle le baby-foot sans faire vieillot, et tous les couples passent l'AA dans les deux thèmes.

✅ a (forêt et lime), avec une question : « j'aurais ajouté du terracotta peut-être, mais ça ne correspondra pas au mood d'une app de classement de baby-foot. En termes de compréhension des couleurs, qu'est-ce qui collerait mieux ? » → réponse du PO et question Q42 ci-dessous.

## Tour 7

> **[PO] - Q42 · Place d'un terracotta dans « forêt et lime »**
> Dans une app de classement, chaque couleur vive est lue comme un sens. Le lime dit déjà « positif ». Un terracotta est chaud, entre l'orange et le rouge : à côté du lime, l'œil le lit comme son contraire, « négatif » ou « attention ». Il est aussi voisin du bronze des médailles et de l'ambre de l'or. Forêt, lime et terracotta forment par ailleurs un trio naturel harmonieux.
>
> - **a. Le terracotta remplace le rouge de la défaite et de la perte d'ELO** : sombre `#e2725b` (5,2:1 sur le conteneur), clair `#a8482a` (5,6:1), toujours avec ▼. Le couple lime ▲ / terracotta ▼ devient le seul code de sens de l'app, cohérent avec la palette et moins agressif qu'un rouge vif. Le bronze passe en cuivre plus brun et reste distinct par sa forme de médaille et le chiffre 3.
> - **b. Le terracotta en seconde couleur décorative** (tag « Nouveau », survols, en-têtes) : plus de chaleur, mais il sera lu comme un avertissement ou une perte sur un écran de classement, et rouvre le conflit de Q29.
> - **c. Pas de terracotta** : forêt et lime seuls, défaite en corail-rouge `#ff7a6b` / `#c42b1c` comme proposé. Le plus sobre, mais la défaite reste une couleur qui ne vient pas de la palette.
>
> 👉 **Reco : a**, le terracotta prend le seul rôle où sa lecture spontanée (« négatif ») est la bonne, et la palette gagne en harmonie sans couleur de plus.

✅ Pas de réponse directe à Q42. L'utilisateur révise Q4 et Q29 : « et sinon, on change la réponse précédente en retirant les couleurs spéciales des classements et des succès, le or / argent / bronze et les couleurs des succès, pour mieux les gérer dans les teintes du thème. » → les médailles or/argent/bronze et l'échelle de rareté des succès ne gardent plus leurs familles de couleur propres (révision de Q4 et de la couche de sens de Q29 pour ces éléments) ; elles sont exprimées dans les teintes du thème forêt et lime. Le rôle du terracotta (Q42) reste à trancher avec cette révision.

Maquette HTML rapide fournie (hors dépôt) : forêt et lime avec les trois options de Q43 (podium, duos haut/bas, historique, succès niveaux 0 à 6), sombre et clair, bascule mobile.

> **[UX] - Q43 · Médailles, rareté et défaite dans les teintes forêt et lime** (tranche aussi Q42)
> Le lime ne marque plus que le positif : victoire ▲, gain d'ELO, saison en cours dans les courbes ; ni médailles, ni rareté, ni boutons, ni menu. Item actif du menu : barre latérale pâle (`#e6f2e4` sur le menu sombre) et texte gras ; boutons et cartes d'accueil : aplat d'encre plein ; « = 0 » et « – » en gris secondaire, neutres.
> Base commune : podium tout en encre, place toujours écrite (« 1er », « 2e », « 3e »), ex æquo au même rendu — 1re : aplat d'encre inversé (fond `#e6f2e4` + texte `#0c1a12` en sombre ; fond `#10291b` + `#f9fbf5` en clair ; 15,5:1 / 14,9:1) ; 2e : contour d'encre plein (13,9:1 / 14,9:1) ; 3e : contour d'encre en pointillé ; place ordinaire : chiffre seul. Victoire d'un match : petit aplat lime ▲ ; défaite selon l'option. Haut et bas de classement (duos) : contour seul avec étiquette écrite (« Haut », « Bas »), sans flèche ; haut en contour lime (12,3:1 en sombre, `#2f6b12` 6,2:1 en clair), bas en contour de la couleur de défaite. Le code compte 7 entrées de rareté (niveau 0 « non obtenu » et niveaux 1 à 6).
>
> - **a. Rareté en rampe d'encre + crans + marque du plus rare, défaite en terracotta** : rampe du gris-vert vers l'encre, doublée par le nombre de crans de la jauge (1 à 6) — sombre `#5f7a67` (3,4:1), `#7a9280` (4,8), `#95aa99` (6,5), `#b0c2b2` (8,6), `#cbdacb` (11,0), `#e6f2e4` (13,9) ; clair `#7d9284` (3,2:1), `#677d6f` (4,3), `#51685a` (5,8), `#3c5345` (8,0), `#263e30` (11,1), `#10291b` (14,9). Le niveau le plus rare prend en plus ◆. Niveau 0 éteint : contour tireté `#3a5243` / `#c2cec5`, 0 cran, « Non obtenu » écrit (volontairement < 3:1, état inactif). Un succès n'utilise ni le lime ni l'aplat inversé de la 1re place. Défaite et perte en terracotta ▼ `#e2725b` (5,2:1) / `#a8482a` (5,6:1), jamais pour l'action ; bas de classement en contour terracotta. On perd le code coloré « loot » ; on gagne une règle unique (« plus c'est rare, plus c'est contrasté, plus il y a de crans, ◆ au sommet »), lisible sans couleur ; lime et terracotta gardent chacun un seul sens.
> - **b. Rareté en crans seuls, défaite en terracotta** : rareté en une seule couleur (encre pleine), seul le nombre de crans change, ◆ au plus rare ; podium et défaite comme en a. Plus sobre, mais deux niveaux voisins ne se distinguent qu'en comptant.
> - **c. Comme a, mais défaite en encre ▼ sans terracotta** : défaite en gris secondaire ▼, bas de classement en contour pointillé gris. Le lime reste la seule couleur, mais défaite et bas de classement deviennent peu visibles face à une victoire, ce qui fragilise « haut = positif / bas = négatif ».
>
> 👉 **Reco : a**, la seule qui répond à toutes les contraintes de Métier (1re place visible d'un coup d'œil, rareté ordonnée et niveaux voisins distinguables, plus rare reconnaissable seul, AA dans les deux thèmes), et elle donne au terracotta un sens précis plutôt que décoratif.

✅ a (« j'adore la A »), avec un ajout : « on peut associer un élément ASCII à chaque niveau en plus des crans afin de mieux reconnaître les niveaux. » → chaque niveau de rareté reçoit aussi son propre caractère (glyphe) ; le ◆ du niveau le plus rare s'inscrit dans cette série. Q42 tranchée par la même réponse : terracotta = défaite et perte.

## Tour 8

Note du PO : Q44, Q45 et Q48 portent toutes sur l'échelle de rareté (nombre de marches, niveau du sommet, niveaux au-delà) ; Q47 et Q49 sur les caractères. QA (Q48) part d'une rampe à 6 marches, alors que le code en compte 7 (fait relevé par Métier, rampe recalculée sur 7 par UX) : avec Q44 a, son plafond passe à 7.

> **[Métier] - Q44 · Nombre de marches de la rareté**
> Dans le code, l'échelle de rareté compte 7 marches, une par niveau de 1 à 7 (gris, vert, bleu, violet, magenta, rouge, or). Un niveau au-delà de 7 garde la dernière marche, et le niveau 0 est « Non obtenu », sans couleur. Les tests vérifient le niveau 1 en gris et les niveaux 7 et 9 en or. La proposition de Q43 ne compte que 6 marches.
>
> - **a. 7 marches** : 7 teintes d'encre, 7 crans, 7 caractères, et le signe du sommet à la 7e. Chaque niveau garde sa marche propre, comme aujourd'hui. UX a recalculé la rampe sur 7 teintes : sombre `#5f7a67` (3,4), `#768e7c` (4,5), `#8ca291` (5,9), `#a3b6a6` (7,5), `#b9caba` (9,3), `#d0decf` (11,5), `#e6f2e4` (13,9) ; clair `#7d9284` (3,2), `#6b8173` (4,0), `#596f61` (5,2), `#475e50` (6,7), `#344c3e` (9,0), `#223b2d` (11,6), `#10291b` (14,9).
> - **b. 6 marches, les niveaux 6 et 7 et plus fusionnés** : la rampe de Q43 ne bouge pas, mais un joueur au niveau 7 ne se distingue plus d'un joueur au niveau 6 : régression.
> - **c. 6 marches, les niveaux 1 et 2 fusionnés** : le haut de l'échelle est préservé, mais les deux premiers niveaux, les plus courants, se confondent.
>
> 👉 **Reco : a**, aucun niveau ne perd la distinction qu'il a aujourd'hui, et un cran de plus reste lisible.

✅ Autre : « peut-être regrouper les symboles par niveau au début : 1-3, 4-5, 6, 7, 8… Le nombre de paliers peut différer selon les succès. » → les symboles marquent des paliers (groupes de niveaux, plus larges en bas de l'échelle) et non un symbole par niveau ; le nombre de paliers varie selon le succès.

> **[Métier] - Q45 · Quel niveau reçoit le signe du sommet**
> Aujourd'hui, la rareté dépend du numéro du niveau : l'or ne s'obtient qu'à partir du niveau 7, quel que soit le succès. Un succès qui n'a que 4 niveaux n'atteint jamais la marche la plus rare, même terminé. Le code sait par ailleurs si un niveau est le dernier de son succès.
>
> - **a. Au niveau 7 et plus, par numéro** : on garde la règle actuelle ; le signe veut dire « très rare » partout, et deux signes se valent d'un succès à l'autre.
> - **b. Au dernier niveau de chaque succès** : le signe veut dire « succès terminé ». Il apparaît plus souvent, mais un sommet sur un succès à 3 niveaux ne vaut pas un sommet sur un succès à 7 niveaux. Nouvelle règle métier, au-delà du style (Q5).
>
> 👉 **Reco : a**, la feature reste du style, et la rareté garde la définition du glossaire.

✅ b (le signe du sommet au dernier niveau de chaque succès), avec : « le niveau max peut être en terracotta pour bien le démarquer du reste, et l'avant-dernier en terracotta plus clair pour montrer qu'on approche du max. » → nouvelle règle métier acceptée explicitement (écart à Q5 « style seul ») ; terracotta proposé pour le dernier niveau, terracotta clair pour l'avant-dernier : entre en conflit avec le terracotta réservé à la défaite (Q42/Q43), à trancher.

> **[Métier] - Q46 · Définition de « rareté »** [glossaire]
> Le glossaire réserve « rareté » à « la couleur de rareté des cartes, qui dépend du numéro du niveau ». Les couleurs de rareté disparaissent ; la marque devient une teinte d'encre, des crans et un caractère.
>
> - **a. Reformuler en « rendu de rareté »** : « la marque de rareté d'un niveau de succès (intensité d'encre, crans, caractère, signe au plus rare), qui dépend du numéro du niveau ». Le terme reste, seule sa forme change.
> - **b. Ne pas toucher au glossaire** : la définition décrirait un rendu qui n'existe plus.
>
> 👉 **Reco : a**, le glossaire est la source de vérité, partagée avec hubscore.

✅ a

> **[Tech] - Q47 · Quels caractères pour les niveaux de rareté et les flèches**
> Tu as demandé un caractère « ASCII » par niveau, et la maquette utilise déjà ▲ (victoire), ▼ (défaite) et ◆ (plus rare). Ce ne sont pas de l'ASCII mais des formes géométriques. JetBrains Mono les contient, mais les fichiers installés (Fontsource, Q10) ne les incluent pas : ils ne couvrent que le latin et quelques symboles, dont ↑ ↓ et −. Ces caractères s'affichent donc dans une police de secours du système, qui change selon l'appareil (largeur, alignement, épaisseur), ce qui casse l'alignement en chasse fixe.
>
> - **a. Uniquement des caractères couverts par la police** : ASCII pur pour les niveaux (choix final par UX, Q49), ↑ / ↓ pour victoire et défaite, un caractère ASCII au sommet à la place de ◆. Rendu identique partout, aucun fichier en plus, série testée dans une fonction pure.
> - **b. Garder ▲ ▼ ◆ en ajoutant la police complète** : fichier complet de JetBrains Mono embarqué en plus, déclaré dans `index.css`. Fidèle à la maquette, mais fichier non fourni par Fontsource, à mettre à jour à la main, et page plus lourde.
> - **c. Garder ▲ ▼ ◆ avec la police de secours du système** : rien à faire, mais rendu variable d'un appareil à l'autre, symboles décalés ou plus gros que le texte.
>
> 👉 **Reco : a**, fidèle à ta demande « ASCII » et à l'esprit terminal de JetBrains Mono, rendu identique partout, sans dépendance de plus.

✅ Autre : « j'aurais cherché des symboles d'une typo que tout le monde possède. Mais j'aurais pris de l'Unicode sinon, on a beaucoup plus de choix. Pour les flèches, on parle des gains d'ELO ? Si oui, on part sur les triangles pleins. » → caractères Unicode autorisés (idéalement servis par une police disponible partout) ; ▲ ▼ pleins pour gain/perte d'ELO.

> **[QA] - Q48 · Succès à plus de niveaux que la rampe** [glossaire]
> Côté backend, le nombre de niveaux varie selon le succès : 11 pour le pic d'ELO, 9 pour les matchs joués, 7 pour les victoires, 6 pour les partenaires différents, 5 pour les succès de podium ; le contrat ne fixe aucun maximum. Aujourd'hui, l'app garde la dernière couleur au-delà du niveau 7. Il faut savoir quoi afficher au-delà du sommet de la rampe pour écrire le test des niveaux distincts. (QA raisonnait sur 6 marches ; avec Q44 a, lire 7.)
>
> - **a. Rampe sur le numéro du niveau, plafonnée au sommet** : les niveaux au-delà ont le même rendu (encre pleine, crans pleins, signe du sommet), le texte « Niveau 9 / 11 » donne le niveau exact. Glossaire inchangé, test des niveaux 0 au sommet plus le plafond. Au pic d'ELO, les niveaux hauts se ressemblent, et le signe veut dire « niveau du sommet ou plus ».
> - **b. Rampe relative au succès** : le dernier niveau de chaque succès prend le signe et tous les crans, les autres sont répartis selon leur rang. Le signe veut toujours dire « niveau maximal atteint ». Mais deux niveaux voisins d'un succès à 11 niveaux peuvent partager un cran, le glossaire change, et le test devient une table de cas.
> - **c. Rampe étendue au plus grand nombre de niveaux (11)** : chaque niveau a son rendu, mais 11 teintes d'encre se distinguent mal et 11 crans tiennent mal à 375 px.
>
> 👉 **Reco : a**, des niveaux nettement distincts et le glossaire tel quel ; le texte « Niveau n / total » couvre le détail au-delà.

✅ b (rampe relative au succès)

> **[UX] - Q49 · Caractères des niveaux de rareté**
> Il faut 8 caractères : « Non obtenu », puis les niveaux 1 à 7. Le caractère est décoratif et masqué aux lecteurs d'écran ; « Niveau n / total » ou « Non obtenu » reste écrit et lu ; le caractère prend la couleur de la rampe de son niveau. Couverture vérifiée : la police installée ne contient que le latin et quelques signes (`·`, `•`, `↑`, `↓`, `−`), aucune forme géométrique.
>
> - **a'. ASCII pur, sommet en `¤`** : `_` (non obtenu) `.` `:` `=` `*` `#` `@` `¤` (niveau 7). ✅ Les 8 caractères sont dans les fichiers installés : chasse fixe parfaite, rendu identique partout ; densité progressive, `¤` (forme rare et fermée) au sommet. Écartés : `-` (« – » neutre), `+` (gain d'ELO), `%` (progression). Aucun conflit avec ↑/↓ ni le podium. (`§` possible aussi au sommet.)
> - **a. ASCII avec ◆ au sommet** : `_` `.` `:` `=` `*` `#` `@` `◆`. ⚠ Le ◆ passe par la police de secours : alignement possiblement décalé sur la ligne du niveau 7, dessin variable ; mais il se reconnaît mieux comme « le plus rare ».
> - **b. Remplissage géométrique** : `·` `○` `◔` `◑` `◕` `●` `◉` `◆`. ❌ 7 sur 8 hors des fichiers installés (largeur irrégulière, `◔` `◕` absents de certains Android) ; `●` et `◉` proches de l'aplat de la 1re place ; demanderait d'ajouter la plage géométrique à la police.
>
> 👉 **Reco : a'**, la seule série rendue à l'identique sur tous les appareils, en accord avec la reco de Tech.

✅ Autre : « on doit pouvoir trouver mieux. » → nouvelles séries à proposer, en Unicode, par paliers (Q44), relatives au succès (Q48).

## Tour 9

Note du PO : Q52 (Métier), Q51 (QA) et Q53 (UX) se tiennent : UX a construit ses séries pour la reco de Métier (groupes relatifs) et celle de QA (rendu unique par niveau). Maquette HTML rapide fournie (hors dépôt) : séries de symboles pour des succès à 5, 7, 9 et 11 niveaux, et couleurs du sommet, en sombre et en clair.

> **[Métier] - Q52 · Base des groupes de symboles de rareté**
> Tu as proposé de regrouper les symboles « par niveau au début : 1-3, 4-5, 6, 7, 8… ». Ces chiffres sont des numéros absolus de niveau. Or la rampe d'encre et les crans sont désormais relatifs au succès (Q48), et le sommet va au dernier niveau de chaque succès (Q45). Selon les succès, il y a 5 à 11 niveaux, et le contrat ne fixe aucun maximum.
>
> - **a. Groupes relatifs au succès, comme la rampe** : le dernier niveau prend le signe du sommet et l'avant-dernier son propre symbole. Les niveaux du dessous sont répartis en groupes plus larges en bas. Symbole, encre et crans disent la même chose (« où j'en suis dans ce succès »). Série courte (5 symboles environ, plus « Non obtenu »), quel que soit le nombre de niveaux.
> - **b. Groupes par numéro absolu (1-3, 4-5, 6, 7, 8…), sommet sur le dernier niveau** : un même numéro donne le même symbole d'un succès à l'autre. Mais symbole et encre peuvent se contredire (un niveau 5 sur 5 a l'encre et le signe du sommet, mais le symbole du groupe 4-5), et il faut un symbole par niveau à partir du 6 : la série s'allonge à chaque succès plus long.
>
> 👉 **Reco : a**, une seule règle lisible (« plus je suis près du max, plus c'est marqué ») et une série bornée ; le texte « Niveau n / total » garde le numéro exact.

✅ a

> **[Tech] - Q50 · Comment afficher les symboles Unicode partout de la même façon**
> ▲ ▼ et les futurs symboles de rareté ne sont pas dans les fichiers de police installés (Fontsource, Q10). Aucune police de symboles n'existe sur tous les appareils : Segoe UI Symbol n'est que sous Windows, Apple Symbols que sous Mac et iPhone, Noto Sans Symbols 2 surtout sous Android et Linux. Certains symboles (♦ ★ ✔…) s'affichent en emoji sur mobile si on ne force pas leur version texte.
>
> - **a. Un petit fichier de police auto-hébergé qui ne contient que nos symboles** : extrait par une commande npm (`subset-font`) d'une police libre (JetBrains Mono complète, sinon Noto Sans Symbols 2). Quelques Ko, versionné avec sa licence, branché dans les polices du thème juste après JetBrains Mono. Rendu identique partout, auto-hébergé comme Q10. Commande à relancer quand on ajoute un symbole.
> - **b. Le paquet Fontsource `noto-sans-symbols-2`** : mis à jour par Dependabot, rien à régénérer. Mais 382 Ko téléchargés dès qu'un symbole s'affiche, et pas la largeur fixe de JetBrains Mono (boîte de taille fixe nécessaire).
> - **c. Les polices du système, par ordre de préférence** : 0 Ko, rien à maintenir, mais forme, taille et alignement variables, et risque d'emoji sur mobile.
>
> 👉 **Reco : a**, rendu fiable partout pour quelques Ko, dans la logique « auto-hébergé » de Q10.

✅ a, « mais à voir la pertinence avec le groupe de symboles choisi » → Tech vérifie que la série Q53 a (`◇◈◆` dans JetBrains Mono complète, `❖✦` dans Noto Sans Symbols 2) se sert bien par un sous-ensemble auto-hébergé.

> **[QA] - Q51 · Deux niveaux d'un même succès peuvent-ils avoir le même rendu ?**
> La rareté est relative au succès (Q48 b) et a trois indices : une teinte, des crans et un symbole par groupe (plusieurs niveaux par groupe en bas, Q44). Pour un succès à 11 niveaux, deux niveaux voisins peuvent avoir la même teinte, les mêmes crans et le même symbole. Le test doit savoir s'il vérifie que chaque niveau a un rendu à lui.
>
> - **a. Le rendu complet est unique par niveau** : dans un succès, deux niveaux ne partagent jamais à la fois teinte, crans et symbole, quel que soit le total (testé pour 1, 2, 5, 6, 7, 9 et 11 niveaux), par exemple avec des crans égaux au rang jusqu'au total. Un joueur voit toujours qu'il a progressé.
> - **b. Des niveaux voisins peuvent avoir le même rendu** : seuls comptent l'ordre, le sommet, l'avant-dernier et le niveau 0 ; « Niveau n / total » donne le détail. Plus léger sur mobile, mais passer du niveau 3 au 4 d'un succès à 11 niveaux peut ne rien changer à l'écran.
>
> 👉 **Reco : a**, aujourd'hui chaque niveau de 1 à 7 a sa couleur propre ; a se prouve par une seule assertion dans la table de cas.

✅ a, « la couleur change déjà à chaque niveau, le symbole peut donc rester le même » → rendu unique par niveau ; le symbole est partagé dans un groupe, l'unicité est portée par la teinte (et les crans).

> **[UX] - Q53 · Groupes de symboles de la rareté**
> Règle commune : dans chaque succès, le dernier niveau est le sommet, l'avant-dernier a son propre symbole, les niveaux du dessous sont répartis en groupes plus larges en bas, « Non obtenu » a son symbole éteint. Rendu unique par niveau : les crans valent le rang du niveau sur le total (11 crans ≈ 9 px chacun dans une jauge de 120 px à 375 px). Symbole décoratif, « Niveau n / total » lu. Aucun symbole proposé ne s'affiche en emoji ; sélecteur texte U+FE0E ajouté par prudence. Couverture des polices à confirmer par Tech à l'extraction.
>
> - **a. 4 groupes, losanges** : `◇` non obtenu · `◈` groupe bas · `◆` groupe haut · `❖` avant-dernier · `✦` sommet. Découpage (les N − 2 premiers niveaux répartis 2:1) : 5 niv. 1-2 | 3 | 4 | 5 ; 7 niv. 1-3 | 4-5 | 6 | 7 (ton exemple) ; 9 niv. 1-5 | 6-7 | 8 | 9 ; 11 niv. 1-6 | 7-9 | 10 | 11. `◇◈◆` dans JetBrains Mono complète, `❖✦` dans Noto Sans Symbols 2. Formes distinctes à 13 px, remplissage qui monte.
> - **b. 5 groupes, étoiles** : `·` non obtenu · `✧` bas · `✦` milieu · `✶` haut · `❖` avant-dernier · `✹` sommet. Découpage 3:2:1 : 5 niv. 1-2 | 3 | — | 4 | 5 ; 7 niv. 1-3 | 4-5 | — | 6 | 7 ; 9 niv. 1-4 | 5-6 | 7 | 8 | 9 ; 11 niv. 1-5 | 6-8 | 9 | 10 | 11. Tout dans Noto Sans Symbols 2. Plus fin pour les longs succès, mais `✶` et `✹` se distinguent mal à 13 px sans la couleur.
> - **c. 4 groupes, blocs « égaliseur »** : `▁` non obtenu · `▂` bas · `▄` haut · `▆` avant-dernier · `█` sommet. Découpage comme a. Tout dans JetBrains Mono complète, chasse fixe parfaite, ordre évident ; mais redit les crans, et le sommet n'a pas de signe propre.
>
> 👉 **Reco : a**, la plus lisible à 13 px (formes nettement différentes, sommet `✦` propre), dans les deux polices prévues par Tech.

✅ a

> **[UX] - Q54 · Couleur du sommet face au terracotta de la défaite**
> Tu veux le dernier niveau en terracotta et l'avant-dernier en terracotta plus clair. Or le terracotta porte déjà la défaite et la perte d'ELO. Un « plus clair » littéral serait plus voyant que le sommet en thème sombre : l'avant-dernier doit être une version atténuée, fondue vers le fond. La fiche joueur affiche à la fois succès et variations d'ELO : les deux sens s'y croiseraient.
>
> - **a. Sommet en ambre chaud, la défaite garde le terracotta** : sommet `#f2a93b` sombre (8,0:1), `#8f5400` clair (5,9:1) ; avant-dernier atténué `#99742e` (3,7:1) / `#aa7e3d` (3,5:1). Chaque couleur garde un seul sens ; mais ce n'est pas le terracotta demandé, et l'ambre rappelle un peu l'ancien or.
> - **b. Sommet en terracotta, la défaite passe en framboise ▼** : sommet `#e2725b` (5,2:1) / `#a8482a` (5,6:1) ; avant-dernier `#a45b48` (3,2:1) / `#c07e67` (3,1:1) ; défaite `#ff6b9a` (6,0:1) / `#b3204f` (6,2:1). Suit ton souhait, mais trois couleurs, et terracotta et framboise ont la même luminosité (1,2:1) : problème pour les daltoniens.
> - **c. Sommet et défaite en terracotta, partage assumé** : sommet comme b, défaite terracotta ▼. Le plus simple et le plus fidèle, mais une même couleur dit « le meilleur » et « perdu » sur le même écran.
>
> 👉 **Reco : a**, une couleur pour un seul sens. Si tu tiens au terracotta pour le sommet, préfère c à b.

✅ a

## Tour 10

Note du PO : Métier, QA, UX et Sécurité répondent « Aucune question. ». UX a rendu la rampe relative au total de niveaux (une teinte par niveau, crans = rang) et validé la règle de découpage des groupes (m = N − 2, groupe bas = round(2m/3), groupe haut = le reste, puis avant-dernier et sommet).

> **[Tech] - Q55 · De quelle police extraire les symboles**
> Vérifié dans les fichiers de police officiels : JetBrains Mono a `◇ ◈ ◆ ▲ ▼` à la largeur du texte, mais pas `❖` ni `✦`. Noto Sans Symbols 2 a les 7 symboles, environ deux fois plus larges qu'un caractère de JetBrains Mono. `U+FE0E` n'est utile pour aucun des 7 (aucun emoji par défaut). Le fichier extrait pèse 1 à 3 Ko dans tous les cas.
>
> - **a. Un seul fichier, tiré de Noto Sans Symbols 2, pour les 7 symboles** : un fichier, une licence, une commande, un dessin homogène. Les symboles, plus larges, vont dans une petite boîte de largeur fixe (composant partagé « symbole ») pour garder les colonnes alignées.
> - **b. Deux fichiers : `◇ ◈ ◆ ▲ ▼` de JetBrains Mono, `❖ ✦` de Noto** : les symboles déjà dans la police du texte en gardent dessin et largeur, mais deux fichiers et deux licences, et la série mélange deux dessins (`◆` et `❖` côte à côte n'ont pas le même trait).
> - **c. Tout dans JetBrains Mono, en remplaçant `❖ ✦`** (par exemple `◉` avant-dernier, `✶` sommet) : une source, à la largeur du texte, sans boîte ; mais la série validée en Q53 change, et `◉` sort de la famille des losanges.
>
> 👉 **Reco : a**, garde exactement la série Q53 avec un seul fichier et un dessin homogène ; le composant « symbole » règle l'écart de largeur.

✅ a

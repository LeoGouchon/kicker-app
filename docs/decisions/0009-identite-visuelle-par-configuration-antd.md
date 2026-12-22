# 0009. Identité visuelle par la configuration d'antd

- **Statut** : Accepté
- **Date** : 2026-12-20 (complète [0004](0004-antd-emotion-style.md))

## Contexte

L'application avait l'apparence par défaut d'antd : bleu `#1677ff`, police système, ombres floues et rayons d'origine.
La feature `visual-identity` lui donne une identité propre : neutres teintés « forêt et lime », JetBrains Mono pour le
texte, Unbounded pour les titres et les chiffres-clés, symboles Unicode pour la rareté des succès. Elle doit rester
compatible avec les deux thèmes, les mises à jour d'antd et la règle « pas de couleur en dur ».

Trois problèmes rendent une règle commune nécessaire :

- les styles sémantiques du `ConfigProvider` sont posés en `style` inline et battent les surcharges emotion `&&`. La
  tentation est alors le `!important` ;
- les modales, tiroirs et popovers sont rendus dans `body`, hors de `.ant-app` : une variable CSS posée sur
  `.ant-app` ne les atteint pas ;
- les polices de texte installées par Fontsource ne contiennent pas les formes géométriques (`◇ ◈ ◆ ❖ ✦ ▲ ▼`). La police
  de repli du système change selon l'appareil.

## Options envisagées

1. **CSS global qui surcharge les classes `.ant-*`** : rapide, mais fragile aux mises à jour d'antd. Il contourne les
   tokens et oblige à recopier chaque couleur pour le thème sombre.
2. **Surcharges emotion composant par composant** : localisées, mais en concurrence avec les styles inline d'antd, d'où
   des `!important`. La palette se disperse dans les fichiers `.style.tsx`.
3. **Configuration d'antd d'abord, emotion en dernier recours** : la palette n'est définie qu'à un seul endroit, puis
   déclinée en tokens. Les leviers d'antd sont utilisés dans un ordre fixé, avant toute surcharge.

Pour les polices : CDN (Google Fonts) ou auto-hébergement. Pour les symboles : polices du système, paquet Fontsource
complet de Noto Sans Symbols 2 (382 Ko), ou petit sous-ensemble auto-hébergé.

## Décision

Nous habillons antd **par sa configuration d'abord**, dans cet ordre :

1. prop du composant ;
2. token global ;
3. token de composant ;
4. styles et classes sémantiques du `ConfigProvider`, forme fonction comprise ;
5. `ConfigProvider` imbriqué, encapsulé dans un composant partagé « panneau », pour recolorer une zone ;
6. surcharge emotion `&&` ;
7. sélecteur `.ant-*` commenté, en dernier recours.

Pas de `!important`. La palette de chaque thème n'existe que dans le module de thème : les composants lisent des tokens
(`var(--ant-*)`) ou des variables `--kicker-*`. Ces variables sont posées sur `:root` par un `<Global>` emotion du
fournisseur de thème, pour atteindre aussi les portails. C'est la seule exception à la règle « pas de CSS global », et
elle se limite aux variables du thème.

Les polices sont **auto-hébergées** : JetBrains Mono et Unbounded via Fontsource, et les symboles dans un **sous-ensemble
de Noto Sans Symbols 2** de quelques Ko. Ce sous-ensemble est versionné avec sa licence OFL 1.1, sa source et la
commande qui le régénère. Il est affiché par un composant « symbole » de largeur fixe. Raison principale : un rendu
identique sur tous les appareils, sans requête vers un tiers.

## Conséquences

- **Positives** :
    - une palette changée à un seul endroit se propage aux deux thèmes, aux graphiques et aux portails ;
    - moins de surcharges fragiles aux mises à jour d'antd ;
    - aucune requête de police vers un tiers.
- **Négatives / coûts** :
    - l'ordre des leviers est à connaître ;
    - le sous-ensemble de symboles est à régénérer à la main quand on ajoute un symbole, avec un outil de développement
      (`subset-font`) qui ne tourne ni à l'installation ni au build ;
    - les tailles restent fixes en px, car les tokens antd sont des nombres.
- **Suivi** :
    - mettre à jour `conventions/styling.md` (ordre des leviers, palette réservée au module de thème, exception `:root`)
      et `architecture/styling.md` dans la PR de la feature ;
    - retirer de `tech-debt.md` les dettes résolues par la feature, et y laisser les 72 `style={{}}` restants.

# Plan : éclaircir le vert forêt en thème clair

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md)
- **Exécution** : dans la conversation

**Objectif** : la surface forêt prend un vert et une bordure un peu plus clairs en thème clair, sans toucher au thème
sombre.

**Approche** : la palette unique `SIDER_PALETTE` devient une palette par thème, sur le modèle de `PALETTES`. Toutes les
surfaces forêt lisent déjà leurs couleurs par `Panel` et `getPanelThemeConfig(tone, mode)` : aucun composant ne change.

## Contraintes globales

- Thème sombre inchangé : fond `#0c1a12`, bordure `#24392b`, menu actif `#333819`.
- Thème clair : fond `#13261c`, bordure `#274231`, menu actif `#394221` (calculé par `mixHex`, jamais écrit dans
  `theme.ts`).
- Texte (`#e6f2e4`), texte secondaire (`#9fb8a6`), jaune et rouge posés sur le vert : inchangés dans les deux thèmes.
- Contraste d'au moins 4,5:1 pour tous les textes posés sur le vert.
- Les couleurs restent dans `src/utils/theme.ts`, seul fichier qui contient la palette.

## Décisions du plan

- **`SIDER_PALETTE` est remplacée par `SIDER_PALETTES: Record<ThemeMode, SiderPalette>`** ; même forme que `PALETTES`,
  et TypeScript impose les deux thèmes.
- **Les deux couleurs de texte sont répétées dans chaque thème** ; c'est ce que fait déjà `PALETTES`, et chaque palette se
  lit seule.
- **Une seule tâche** ; la palette, ses usages et ses tests ne compilent qu'ensemble.
- **Pas de nouveau test de composant** ; aucun composant ne change, et le changement de thème se vérifie au navigateur en
  phase 4, comme le prévoit le brief.

## Points de vigilance

1. `getThemeConfig` pose aussi le vert, dans `Layout.siderBg` → le menu latéral garderait l'ancien vert si cet usage
   était oublié (vérifié en tâche 1, étape 4).
2. Avatar du compte : texte clair sur un fond couleur bordure → il reste lisible sur la bordure éclaircie (vérifié en
   tâche 1, étape 5).

## Carte des fichiers

| Fichier                        | Action   | Responsabilité                                  |
| ------------------------------ | -------- | ----------------------------------------------- |
| `src/utils/theme.ts`           | modifier | Palette forêt par thème, lue selon le mode      |
| `src/utils/theme.test.ts`      | modifier | Valeurs fixées, contrastes de chaque thème      |
| `docs/architecture/styling.md` | modifier | Dire que le vert forêt dépend du thème          |

---

### Tâche 1 : une palette forêt par thème

**Fichiers** :

- Modifier : `src/utils/theme.ts`, `docs/architecture/styling.md`
- Tester : `src/utils/theme.test.ts`

**Interfaces** :

- Fournit : `SIDER_PALETTES: Record<ThemeMode, SiderPalette>`, avec
  `type SiderPalette = { bg: string; ink: string; inkSecondary: string; border: string }`. `SIDER_PALETTE` disparaît.

- **Préalable** : `node_modules` et `.env` sont absents de ce worktree ; lancer `make install`.

- [ ] **Étape 1** : dans `theme.ts`, remplacer `SIDER_PALETTE` par `SIDER_PALETTES`, avec les valeurs des contraintes
      globales. Son commentaire (« The side menu and the mobile drawer keep the darkest tint… ») est aujourd'hui placé
      par erreur au-dessus de `RARITY_GOLD` : le remettre au-dessus de `SIDER_PALETTES` et dire, en anglais, que le vert
      est un peu plus clair en thème clair parce que la page claire autour le fait paraître plus sombre.
- [ ] **Étape 2** : lire `SIDER_PALETTES[mode]` aux deux usages : `Layout.siderBg` dans `getThemeConfig`, et la branche
      `FOREST` de `getPanelPalette`. `action`, `colorError` et `Dropdown.colorTextLightSolid` restent ceux du thème
      sombre.
- [ ] **Étape 3** : dans `theme.test.ts`, chaque test compare avec le vert de **son** thème : `getTextPairs` reçoit aussi
      la palette forêt du mode (`buildCases` la fournit), et les tests `forest panel` lisent `SIDER_PALETTES[mode]`.
- [ ] **Étape 4** : test `it.each` `uses the expected forest colours in %s mode`, avec les valeurs écrites en dur : pour
      chaque thème, `bg` et `border` de `SIDER_PALETTES`, `components.Layout.siderBg` de `getThemeConfig`,
      `token.colorBgContainer`, `token.colorBorder` et `Menu.itemSelectedBg` du panneau forêt.

      | Thème  | Fond      | Bordure   | Menu actif |
      | ------ | --------- | --------- | ---------- |
      | sombre | `#0c1a12` | `#24392b` | `#333819`  |
      | clair  | `#13261c` | `#274231` | `#394221`  |

- [ ] **Étape 5** : ajouter à `getTextPairs` la paire `sider ink on sider border (account avatar)`, au moins 4,5:1.
- [ ] **Étape 6** : dans la section « Thème » de `docs/architecture/styling.md`, ajouter une puce : la surface forêt a sa
      propre palette (`SIDER_PALETTES`), sombre dans les deux thèmes et un peu plus claire en thème clair.
- [ ] **Étape 7** : vérifier : `npm run lint` → 0 erreur, `npm run build` → exit 0, `npm test` → 0 échec, et
      `grep -rnw SIDER_PALETTE src` → aucun résultat.
- [ ] **Étape 8** : commit `style(theme): lighten the forest green in light mode`.

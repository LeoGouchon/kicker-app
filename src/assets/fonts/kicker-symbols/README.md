# Police de symboles « Kicker Symbols »

Sous-ensemble auto-hébergé de Noto Sans Symbols 2, réduit aux seuls symboles affichés par l'app (rareté des succès,
résultats ▲ / ▼).

## Source

- **Police** : Noto Sans Symbols 2 Regular, **version 2.008**, fichier `NotoSansSymbols2/googlefonts/ttf/NotoSansSymbols2-Regular.ttf` de l'archive.
- **Archive** : [NotoSansSymbols2-v2.008.zip](https://github.com/notofonts/symbols/releases/download/NotoSansSymbols2-v2.008/NotoSansSymbols2-v2.008.zip),
  release [NotoSansSymbols2-v2.008](https://github.com/notofonts/symbols/releases/tag/NotoSansSymbols2-v2.008) du
  dépôt officiel `notofonts/symbols`.
- **Licence** : SIL Open Font License 1.1, sans nom de police réservé (voir [OFL.txt](OFL.txt)).
  Copyright 2022 The Noto Project Authors (https://github.com/notofonts/symbols).

## Contenu

- **Fichier** : `kicker-symbols.woff2` (environ 2,7 Ko).
- **Caractères** : `◇ ◈ ◆ ❖ ✦ ▲ ▼` (U+25C7, U+25C8, U+25C6, U+2756, U+2726, U+25B2, U+25BC).
- **Nom de famille CSS** : `Kicker Symbols`, déclaré par le `@font-face` de `src/index.css` et lu via la variable
  `--kicker-font-symbols` (`FONT_SYMBOLS` dans `src/utils/theme.ts`).

## Régénérer

À lancer à la main (jamais à l'installation ni au build), après avoir téléchargé et décompressé l'archive ci-dessus :

```bash
node scripts/subset-symbols.mjs <chemin vers NotoSansSymbols2-Regular.ttf>
```

Pour ajouter un symbole : le mettre dans `SYMBOLS` (`scripts/subset-symbols.mjs`), dans `GLYPHS`
(`src/constants.tsx`) et dans l'`unicode-range` de `src/index.css`, puis régénérer et mettre à jour ce fichier.

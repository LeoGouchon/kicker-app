# Journal d'exécution : chargement de la page Classement, skeleton et cascade

- **Statut** : en cours (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

- **Tâche 1** : faite. Commit `fix(ranking): share the overall ranking cache with the dashboard`. Vérification : lint,
  build et tests ok.
- **Tâche 2** : faite. Commit `feat(ranking): add a delayed loading flag`. Vérification : lint, build et tests ok.
- **Tâche 3** : faite. Commit `fix(ranking): handle loading and error states of the season picker`. Vérification : lint,
  build et tests ok.
- **Tâche 4** : faite. Commit `fix(ranking): give the ranking a page-shaped skeleton and an error state`. Vérification :
  lint, build et tests ok ; navigateur, titres et tableau au même pixel entre skeleton et contenu (1280 et 390 px).
- **Tâche 5** : faite. Commit `fix(ranking): keep the previous ranking while a season loads`. Vérification : lint, build et
  tests ok ; navigateur : ancien titre et colonnes conservés puis atténués, dernière saison choisie affichée après deux
  changements rapides, aucun skeleton en venant de l'accueil.
- **Tâche 6** : faite. Commit `fix(ranking): key the ranked rows and widen the rank evolution column`. Vérification : lint,
  build et tests ok ; le test de la clé échouait avant le correctif.

## Décisions

- **Tâches 2 et 3** : prouvées par un même passage des trois commandes ; un premier passage, invalide, avait manqué de
  ressources (7 workers de test non démarrés) ; sans coût, les deux tâches sont indépendantes.
- **Tâche 4** : les barres des titres prennent la forme du vrai texte (`titles`, calculé par `getRankingTitles`) au lieu
  d'une ligne fixe ; sous 768 px les titres tiennent sur 2 et 3 lignes, une seule barre ferait sauter la page de 94 px ;
  coût : une prop de plus sur `SeasonStatsSkeleton`.
- **Tâche 4** : hauteurs retenues, 41 px par ligne et 55 px pour l'en-tête ; mesurées à 41,39 et 54,69 px ; l'écart reste
  sous 1 px par ligne.
- **Vérification au navigateur** : Edge headless sur un port à part (5199), API simulée à latence réglable ; le port 5173
  est pris par un autre worktree et la page est publique ; le parcours avec le vrai backend reste à faire en phase 4.

## Raccourcis

- Aucun.

## Bilan

À remplir quand toutes les tâches sont faites.

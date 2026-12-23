# Brief : le compte en bas du menu vertical

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Branche** : `feat/profil-location`
- **Date** : 2026-12-22

## Besoin

Le rond de l'utilisateur connecté est dans l'en-tête, sans nom ni rôle, à l'écart de la navigation. Le demandeur le veut
en bas du menu vertical, sous forme de carte de compte. Par ailleurs, un utilisateur lié à un joueur n'a aucun accès
direct à sa fiche joueur ([issue #42](https://github.com/LeoGouchon/kicker-app/issues/42)).

## Solution retenue

**Grand écran (768 px et plus)**, en bas du menu vertical (la flèche plier/déplier passe en haut, sur le bord
droit du menu) :

- **menu déplié** : une carte arrondie et bordée, avec un avatar carré aux coins arrondis (initiale), le nom, le rôle
  en petit dessous et un chevron ;
- **menu replié** : l'avatar carré seul, dans son cadre arrondi ;
- **visiteur anonyme** : un bouton « Se connecter » au même endroit, réduit à une icône avec infobulle quand le menu est
  replié. Le bouton « Se connecter » de l'en-tête est conservé.

L'avatar quitte l'en-tête, qui garde l'étiquette d'environnement et le sélecteur de thème.

**Mobile (sous 768 px)** : l'avatar et « Se connecter » restent dans l'en-tête. L'avatar devient lui aussi un carré aux
coins arrondis. Le tiroir ne change pas.

**Au clic** sur la carte ou l'avatar, à toutes les largeurs : le contenu actuel (e-mail, actions d'admin, « Se
déconnecter »), plus « Voir ma fiche » si un joueur est lié au compte.

Référence visuelle : la partie basse de l'image fournie par le demandeur, dans les couleurs du menu forêt.

## Rôles et accès

| Rôle             | Voit                                      | Peut faire                                           | Est refusé      |
| ---------------- | ----------------------------------------- | ---------------------------------------------------- | --------------- |
| Anonyme          | « Se connecter » (menu vertical, en-tête) | se connecter                                         | carte de compte |
| User, modérateur | sa carte de compte                        | ouvrir sa fiche si un joueur est lié, se déconnecter | actions d'admin |
| Admin            | sa carte de compte                        | idem, plus « Recalculer les ELOs » et « Inviter »    | -               |

Aucun droit existant ne change.

## Scénarios

1. En tant qu'utilisateur connecté, je veux voir mon compte en bas du menu, afin de savoir qui est connecté et
   d'accéder à mes actions.
2. En tant qu'utilisateur lié à un joueur, je veux ouvrir ma fiche depuis mon compte, afin de ne plus la chercher dans
   le classement.
3. En tant que visiteur anonyme, je veux me connecter depuis le menu ou l'en-tête.
4. En tant que joueur sur mobile, je garde l'accès direct à mon compte dans l'en-tête.

## Données et contrats

- Aucun endpoint nouveau ou modifié. Tout vient du profil connecté, déjà chargé : e-mail, rôle, joueur lié éventuel
  (identifiant, prénom, nom facultatif).

## Règles métier et cas limites

- **Nom** : prénom et nom complet du joueur lié, avec une majuscule initiale ; prénom seul si le nom manque ; e-mail si
  aucun joueur n'est lié.
- **Initiale** : première lettre du texte affiché comme nom, en majuscule.
- **Rôle** : `ADMIN` → « Admin », `MODERATOR` → « Modérateur », `USER` → « Utilisateur ».
- **Texte trop long** : tronqué avec des points de suspension, sans élargir ni déborder de la carte.
- **« Voir ma fiche »** : absent si aucun joueur n'est lié. Le joueur vient du profil connecté, jamais de l'URL. Le clic
  ouvre la fiche et ferme le contenu.
- **Fenêtre basse** : la flèche et la carte restent visibles ; c'est la liste du menu qui défile.
- **Accessibilité** : la carte et l'avatar s'atteignent et s'activent au clavier, avec un focus visible et un nom
  accessible, y compris menu replié.

## États et erreurs

- **Chargement** : tant que la session n'est pas connue, un squelette occupe la place de la carte. « Se connecter »
  n'apparaît nulle part avant de savoir que le visiteur est anonyme.
- **Erreur** : si le profil ne se charge pas, le visiteur est traité comme anonyme, comme aujourd'hui.
- **Recalcul de l'ELO** : messages de succès et d'erreur inchangés.

## Tests

- **Logique pure** : nom affiché (joueur complet, sans nom, sans joueur), initiale et libellé de chaque rôle.
- **Composant** : « Voir ma fiche » présent avec un joueur lié et absent sinon ; actions d'admin réservées à l'admin ;
  squelette, « Se connecter » ou carte selon l'état de la session.

## Critères d'acceptation

- [ ] Nom, initiale et rôle suivent les règles ci-dessus : prouvé par les tests ; moyens : aucun.
- [ ] « Voir ma fiche » et les actions d'admin apparaissent selon le joueur lié et le rôle : prouvé par les tests ;
      moyens : aucun.
- [ ] Le squelette précède la carte ou « Se connecter », sans clignotement : prouvé par les tests et le navigateur ;
      moyens : une session connectée.
- [ ] Déplié et replié, la carte est en bas du menu, la flèche en haut sur son bord droit, et l'avatar n'est plus dans l'en-tête : prouvé dans
      le navigateur ; moyens : une session connectée.
- [ ] Anonyme, « Se connecter » est en bas du menu et dans l'en-tête, et lance la connexion : prouvé dans le
      navigateur ; moyens : aucun.
- [ ] Sous 768 px, l'avatar carré arrondi reste dans l'en-tête et ouvre le même contenu : prouvé dans le navigateur ;
      moyens : une session connectée.
- [ ] « Voir ma fiche » ouvre la fiche du joueur lié : prouvé dans le navigateur ; moyens : un compte lié à un joueur.
- [ ] Fenêtre basse, nom long, clavier, thèmes clair et sombre : prouvé dans le navigateur ; moyens : une session
      connectée.
- [ ] Les actions réservées fonctionnent toujours pour un admin : checklist de l'utilisateur ; moyens : un compte admin.

## Hors périmètre

- Le reste de l'image : recherche, sous-menus, messages.
- Photo de profil et modification du compte.
- Carte de compte dans le tiroir mobile.
- Refonte des actions du popover et des droits par page.

## Décisions

- **Q1** : nom du joueur et rôle, e-mail en repli. Fidèle à l'image, données déjà chargées.
- **Q2** : « Se connecter » en bas du menu **et** dans l'en-tête, pour rester bien visible.
- **Q3** : sur mobile, le compte reste dans l'en-tête, avec un carré aux coins arrondis au lieu du rond.
- **Q4** (révisée à l'implémentation) : la flèche plier/déplier passe en haut du menu, sur son bord droit, comme sur
  l'image. Elle était d'abord prévue juste au-dessus de la carte.
- **Q5** : « Voir ma fiche » est ajouté au contenu du clic et répond à l'issue #42. L'issue imaginait un bouton en haut
  de l'écran : le compte est retenu à la place. Le libellé est celui de l'issue.
- **Q6** : squelette pendant le chargement, pour éviter un saut visuel.
- **Q7** (ajouté à la planification) : « Recalculer les ELOs » demande une confirmation avant de lancer le recalcul, comme
  le veut `ui-feedback.md`. Les messages de succès et d'erreur ne changent pas. Seule exception au hors périmètre
  « Refonte des actions du popover ».
- **Q8** (ajouté à l'implémentation) : le contenu du clic est un menu classique, aligné sur le bas du menu vertical et
  sans le recouvrir. Les actions et les droits ne changent pas.
- **Q9** (ajouté à l'implémentation) : le menu vertical est déplié par défaut. Le choix de l'utilisateur, une fois fait,
  reste mémorisé.

## Glossaire

- Aucun.

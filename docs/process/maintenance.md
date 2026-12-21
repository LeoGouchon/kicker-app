# Maintenance du site

Fermer la production au public avec une page de maintenance, tout en gardant un accès pour tester.

## Fichiers clés

- `middleware.ts` : Routing Middleware Vercel, exécuté avant que le moindre fichier soit servi. Il contient aussi la
  page de maintenance.
- `middleware.test.ts` : règles d'accès (public, lien secret, cookie).

## Variables Vercel

À déclarer dans le tableau de bord Vercel, **sans préfixe `VITE_`** : le secret ne doit pas finir dans le JS public.

| Variable                    | Rôle                                                                             |
| --------------------------- | -------------------------------------------------------------------------------- |
| `MAINTENANCE_MODE`          | `true` ferme le site. Toute autre valeur, ou son absence, le laisse ouvert       |
| `MAINTENANCE_BYPASS_SECRET` | longue chaîne aléatoire qui donne l'accès. Absente, **personne** ne peut accéder |

Un changement de variable ne s'applique qu'au **prochain déploiement** : il faut redéployer.

## Fermer le site

- [ ] Générer un secret (`openssl rand -hex 32`) et déclarer les deux variables pour la production.
- [ ] Redéployer la production.
- [ ] En navigation privée : la page de maintenance s'affiche sur `/` et sur une URL profonde.
- [ ] Ouvrir `https://<domaine>/?preview=<secret>` : le site s'affiche. L'accès dure 7 jours sur ce navigateur.
- [ ] Vérifier la connexion et la déconnexion.

Changer le secret, puis redéployer, coupe tous les accès donnés.

## Rouvrir le site

- [ ] Passer `MAINTENANCE_MODE` à `false`, puis redéployer.
- [ ] Vérifier la production en navigation privée.

## Limites

- **Le backend n'est pas protégé** : l'API reste joignable, y compris depuis un onglet déjà ouvert. Si des écritures
  peuvent gêner une migration, les bloquer aussi côté backend.
- **En local, rien ne se passe** : `make dev` ignore `middleware.ts`.
- **Couleurs** : la page ne charge pas antd. Ses variables `--ant-*` sont recopiées, à mettre à jour si le thème change.

# Jeu de démonstration UniDesk

La base est préparée pour le **06/12/2026**. Les contenus affichés sont en anglais et les dates stockées au format ISO. Le compte connecté reste **Amine Belhassen (`s1`)**.

`db.json` contient les données utilisées par JSON Server. `db.seed.json` contient le même état de référence, qui ne change pas lorsque vous testez les actions dans l'application.

## Contenu

| Collection    | Nombre | Cas représentés                                                                                                     |
| ------------- | -----: | ------------------------------------------------------------------------------------------------------------------- |
| Étudiants     |     12 | Identités distinctes, six niveaux d'études, coordonnées cohérentes                                                  |
| Services      |      8 | Cinq catégories, horaires continus ou avec pause, accueil physique ou service en ligne, service sans procédure      |
| Procédures    |     11 | Traitement immédiat ou différé, plusieurs services, une procédure sans document                                     |
| Documents     |     28 | Documents obligatoires ou facultatifs, dont 11 modèles téléchargeables                                              |
| Progressions  |     13 | Aucun document coché, progression partielle, complète, facultatifs non cochés et première sauvegarde                |
| Demandes      |     30 | Les cinq statuts, trois modes de remise, historiques et commentaires cohérents ; 18 demandes pour `s1`              |
| Événements    |     16 | Sept catégories, à venir, en cours, terminés, complet, dernière place et aucune inscription                         |
| Inscriptions  |     41 | Participants existants, sans doublon, compteurs calculés à partir des inscriptions                                  |
| Annonces      |     18 | Trois priorités, lues/non lues, épinglées/non épinglées ; quatre pages                                              |
| Notifications |     33 | Trois types, lues/non lues, liens valides et information sans lien ; 30 notifications pour `s1`                     |
| Lost & Found  |     20 | Six catégories, perdu/trouvé, actif/récupéré/clôturé, images locales ou absence d'image ; 11 publications pour `s1` |

## Parcours conseillés

| Écran / URL              | Vérification                                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `/dashboard`             | Données différentes sur les six derniers mois, statistiques non nulles, répartition des cinq statuts                   |
| `/requests`              | Trois pages pour Amine, recherche par référence/sujet, chaque filtre de statut, remise au guichet/par PDF/par courrier |
| `/requests/1`            | Demande terminée, historique complet et commentaires de l'administration                                               |
| `/requests/2`            | Demande en cours d'examen                                                                                              |
| `/requests/3`            | Demande soumise aujourd'hui, sans commentaire administratif                                                            |
| `/requests/4`            | Rejet avec motif explicite et possibilité de déposer une nouvelle demande                                              |
| `/requests/5`            | Demande approuvée en attente de finalisation                                                                           |
| `/services/8`            | Service d'accueil sportif sans procédure en ligne                                                                      |
| `/checklist/1`           | Progression enregistrée mais non commencée                                                                             |
| `/checklist/2`           | Progression partielle                                                                                                  |
| `/checklist/3`           | Tous les documents obligatoires préparés                                                                               |
| `/checklist/4`           | Obligatoires préparés, lettre facultative non cochée                                                                   |
| `/checklist/6`           | Aucune progression enregistrée pour Amine ; premier enregistrement lors d'une modification                             |
| `/checklist/7`           | Procédure d'accès numérique ne demandant aucun document                                                                |
| `/campus-life/events/1`  | Amine est déjà inscrit au hackathon à venir                                                                            |
| `/campus-life/events/2`  | Atelier disponible ; Amine peut s'inscrire                                                                             |
| `/campus-life/events/3`  | Petit groupe complet ; inscription impossible                                                                          |
| `/campus-life/events/4`  | Exposition en cours le jour de référence ; inscription fermée                                                          |
| `/campus-life/events/8`  | Une seule place restante                                                                                               |
| `/campus-life/events/9`  | Événement terminé                                                                                                      |
| `/campus-life/events/16` | Atelier à venir sans inscription et ajouté aux favoris                                                                 |
| `/campus-life/my-events` | Inscriptions à venir et passées, favoris, annulation et retrait d'un favori                                            |
| `/announcements`         | Quatre pages ; priorité, catégorie, non lues, ouverture et lecture d'une annonce                                       |
| `/notifications`         | Filtres par type/non lues, navigation, lecture individuelle/globale, suppression, information sans lien                |
| `/lost-found`            | Filtrer les six catégories et tous les états ; chercher `calculator`, `notebook` ou `umbrella`                         |
| `/lost-found/mine`       | Publications personnelles actives, récupérées/retournées et clôturées ; édition, résolution et suppression             |
| `/lost-found/lf1`        | Objet perdu avec image locale, signalé le jour de référence                                                            |
| `/lost-found/lf2`        | Objet trouvé actif, sans coordonnées publiées : action « Mark returned »                                               |
| `/lost-found/lf7`        | Document perdu sans photo pour préserver les informations personnelles                                                 |
| `/lost-found/lf10`       | Publication d'une autre étudiante, visible publiquement mais absente de « My publications »                            |
| `/profile`               | Identité, avatar local et édition du profil                                                                            |

Pour un résultat vide, saisir une recherche qui ne correspond à aucun titre ou combiner des filtres incompatibles. Pour une page inexistante, ouvrir un identifiant inexistant. Les erreurs réseau, les délais de réponse et les échecs d'image se testent en arrêtant temporairement JSON Server ou en bloquant une requête dans le navigateur : la base normale ne contient pas de liens cassés ou de dates invalides pour simuler ces erreurs.

## Repartir d'un état connu

```sh
npm run check:data
npm run test:data
npm run check:integration
```

Pour reconstruire les scénarios autour de la date du jour :

```sh
npm run seed:refresh
```

Pour reproduire exactement les données de cette démonstration :

```sh
npm run seed:refresh -- --date 2026-12-06
```

La reconstruction remplace explicitement **`db.json` et `db.seed.json`** et sauvegarde leur état précédent dans `.local-backups/<horodatage>/`. Elle met également à jour `demo-data-manifest.json`. Aucun reset ne s'exécute au démarrage de l'application.

La sauvegarde de la base présente avant ce nettoyage se trouve dans `.local-backups/2026-12-06T21-20-16.591Z/`. Pour la restaurer, recopier ses fichiers JSON à la racine du projet.

Après le remplacement des données, actualiser complètement le navigateur pour vider les états déjà chargés dans les services Angular. JSON Server lancé avec `--watch` recharge la base ; s'il était arrêté, lancer `npm run db`.

Les événements « en cours », les mises en évidence récentes et les graphiques évoluent avec l'horloge. Relancer la reconstruction à une date ultérieure pour conserver ces scénarios visibles.

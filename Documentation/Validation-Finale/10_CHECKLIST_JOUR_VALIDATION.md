# Jour de validation

## La veille

- [ ] Vérifier le vrai dépôt de l’équipe et l’historique d’Exam. Conserver les liens des contributions et revues vérifiables. Aucune modification des dates.
- [ ] Répéter le [parcours de 9 min 30](05_GUIDE_DEMONSTRATION.md) et deux [exercices](08_MODIFICATIONS_EN_DIRECT.md) sans notes.
- [ ] Télécharger les dépendances nécessaires avant de perdre le réseau, préparer Docker Desktop et une pile de démo distincte. Vérifier l’espace disque et l’alimentation.
- [ ] Rejouer [les tests](04_PREUVES_TECHNIQUES.md), préparer les sorties sans secret. Ne jamais interrompre des services utilisés par l’équipe.
- [ ] Vérifier studentId=1 et dossier actif GL3-A sur la pile d’essai. Les comptes enseignant et responsable sont marqués temporaires dans l’export. Anticiper toute demande de mise à jour du mot de passe, sans désactiver le contrôle. Si le mot de passe du realm a changé, login.cjs qui lit l’export ne le devinera pas.
- [ ] Choisir deux noms de salle encore libres pour préserver les données existantes. Utiliser une fiche jetable pour la suppression.
- [ ] Garder ouverts StudentClient, FeignSecurityConfig, ExamenService, ResultatService, RabbitResultatEventPublisher, SecurityConfig et le workflow Actions. Préparer le projet Java dans l’IDE et vérifier le JDK 21.

## Quinze minutes avant

- [ ] Si eduaudit est la pile d’essai, `docker compose -p eduaudit up -d --wait --wait-timeout 200`. Si le code a changé, reconstruire avec --build. Éviter de lancer une seconde pile sur les mêmes ports.
- [ ] `docker compose -p eduaudit ps -a`, 17 processus durables actifs, six sondes healthy, metrics-init terminé à 0.
- [ ] [Eureka](http://localhost:8761/) sept UP. [Configuration](http://localhost:8888/exam-service/default) deux sources. [OpenAPI](http://localhost:8090/exam-service/v3/api-docs) serveur /exam-service.
- [ ] [Swagger](http://localhost:8090/swagger-ui/index.html), [Angular](http://localhost:4200/), [React](http://localhost:5173/), [RabbitMQ](http://localhost:15672/), [Grafana](http://localhost:3000/) accessibles. Les frontends utilisent localhost. La clé Prometheus n’est jamais projetée.
- [ ] Deux profils distincts, onglet anonyme, jetons récents. Désactiver la projection durant les saisies. Faire quelques lectures pour alimenter les métriques. Attendre deux collectes.
- [ ] Noter avant la publication le total Analytics et le compteur RabbitMQ. Préparer un minuteur et les journaux filtrés sur l’UUID.

## Si un contrôle échoue

Symptôme | Réponse immédiate
---|---
401 inattendu | Refaire la connexion, vérifier access token, issuer et expiration. Dans Swagger coller uniquement la valeur sans Bearer. Ne pas désactiver la sécurité
403 | Contrôler compte, rôle ETUDIANT ou enseignant, identité et classe. Pour les résultats vérifier PUBLIE
409 | Lire le code métier, modifier la salle de la nouvelle fiche ou choisir un couple sans note
503 | Distinguer la route Gateway indisponible du code SERVICE_ETUDIANT_INDISPONIBLE. Vérifier Eureka, les journaux et le retour de Student sur 8082
Note publiée mais compteur inchangé | Actualiser après le délai de relance et de collecte. Comparer sentAt, consommateurs, UUID et journal Analytics. Ne pas consommer manuellement la file
Grafana vide | Vérifier up, le datasource campus et la période. Générer du trafic. Si la cible reste DOWN, inspecter les montages de clé sans afficher leur contenu
Git indisponible | Montrer le rapport et déclarer le point non démontré. Ne pas présenter le dossier Windows comme dépôt du groupe

## Après la présentation

- [ ] Déconnexion des interfaces, de Swagger et des consoles techniques. Fermer les sessions provisoires.
- [ ] Vérifier la reprise de tous les services interrompus. Si Student est encore en pause, exécuter `docker compose -p eduaudit unpause student-service`. Au besoin `docker compose -p eduaudit up -d --wait`.
- [ ] Si la pile d’essai n’est plus utilisée, `docker compose -p eduaudit stop` conserve les données. Ne supprimer ni volume ni base.

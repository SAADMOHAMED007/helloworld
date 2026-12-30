# Valeur ajoutée sur deux points

Eureka, la Gateway, Keycloak, le CRUD, Docker, les communications et l’usage de FastAPI correspondent déjà aux critères de base. La plus-value défendable est la **preuve de fiabilité des publications**, sa visibilité en temps réel et l’automatisation de la vérification. Ne pas recompter chaque technologie. Le Config Server natif, les tests de panne, l’outbox et le suivi des confirmations enrichissent cette démonstration. Les statistiques répondent au métier.

## Lancer la supervision

À la racine, définir GRAFANA_ADMIN_PASSWORD dans le fichier local .env avant le premier lancement. La variable vide conserve la valeur de démonstration du Compose. Ce secret local ne doit pas servir hors de la démo. Un volume Grafana déjà initialisé conserve ses propres accès.

```powershell
docker compose -p eduaudit config --quiet
docker compose -p eduaudit up -d --build --wait --wait-timeout 200
docker compose -p eduaudit exec -T prometheus promtool check config /etc/prometheus/prometheus.yml
docker compose -p eduaudit exec -T prometheus wget -qO- 'http://localhost:9090/api/v1/query?query=up'
```

Utiliser eduaudit exclusivement avec les données d’essai et les ports libres. Pour un lancement ordinaire sans interruption, `docker compose up -d --build` suffit. Ne pas lancer deux piles concurrentes sur les mêmes ports.

1. Ouvrir [Grafana](http://localhost:3000/login) avec le compte technique admin, puis Dashboards. Sur une pile déjà en place, reconstruire les services comme ci-dessus et relancer la collecte avec `docker compose -p eduaudit restart prometheus` si le fichier de collecte a changé. Les tableaux sont provisionnés par Grafana depuis le disque.
2. Ouvrir [EduConnect — Global Monitoring](http://localhost:3000/d/edu-global/educonnect-e28094-global-monitoring). Les trois bandeaux couvrent 17 cibles. Utiliser le lien vers Exam Service dans la barre supérieure pour conserver la période sélectionnée.
3. Dans [Exam Service — Advanced Monitoring](http://localhost:3000/d/edu-exam/exam-service-e28094-advanced-monitoring), relever les compteurs avant de créer un examen. Saisir une note pour la fiche de démo 1, attendre une collecte, publier puis attendre deux collectes. Utiliser Refresh. Une note doit passer de brouillon à publiée, et le nombre de confirmations doit augmenter après l’envoi.
4. Dans Angular, Actualiser pour comparer le dernier UUID à celui du journal d’Exam. Un envoi rapide peut traverser l’outbox entre deux mesures. Pour voir l’accumulation durable, utiliser le test publication.cjs sur la pile dédiée selon le document 04.

## Vue globale · 11 panneaux

Groupe | Mesure | Limite
---|---|---
Applications | up pour Exam, Student, Club, Stages, Gateway, Eureka, Config et Analytics | L’état exprime la réussite de la collecte à l’adresse Docker standard. Un port déplacé volontairement pendant discovery.cjs rend la cible Student DOWN même si Feign résout le nouveau port
Interfaces et bases | Blackbox appelle la page Angular et la page React en HTTP et ouvre une connexion TCP à MySQL et PostgreSQL | Un HTTP 2xx ne valide pas les parcours dans le navigateur. Une connexion TCP ne valide pas les requêtes SQL. Les tests campus et forms et les sondes Compose les complètent
Infrastructure | Collecte native de Keycloak, RabbitMQ, Grafana, Prometheus et Blackbox | Un arrêt de Prometheus lui-même peut laisser le tableau sans données. Il n’y a pas d’alerte hors de la pile
Activité | Requêtes par seconde et durée moyenne pondérée sur 5 min, erreurs HTTP 4xx et 5xx depuis le démarrage | Les scrapes sont exclus. Du trafic technique, par exemple Eureka ou les sondes HTTP, peut figurer dans les totaux. Les services traitent parfois la même requête à plusieurs étapes
Capacité | Mémoire et CPU des sept JVM Spring, mémoire résidente du processus Python, durée des quatre sondes | Les mesures de mémoire JVM ne sont pas la mémoire totale du conteneur
Files | Messages prêts par file RabbitMQ, y compris quarantaine | Une quarantaine non vide après recovery.cjs est attendue. Le test y place volontairement un message invalide

## Vue Exam · 14 panneaux

- Les quatre dépendances suivies dans le parcours de publication sont Exam, Student, RabbitMQ et Analytics.
- ExamMetrics.java expose **exam_examens** et **exam_resultats** par statut. Les jauges comptent les lignes H2 actuelles. Ce sont des agrégats sans identifiant ni note individuelle. Les brouillons portent NON_PUBLIE, les publications PUBLIE.
- **exam_outbox_pending** et **exam_outbox_confirmed** comptent les lignes sans et avec sentAt. Une confirmation historique peut subsister après suppression d’un examen. Le passage à zéro de l’attente ne démontre pas à lui seul l’insertion Analytics.
- Pour la file analytics.resultat-publie.queue, les trois mesures RabbitMQ suivent les messages prêts, livrés en attente d’acquittement et les consommateurs. L’historique rapproche ces deux profondeurs de file de l’outbox.
- Les autres graphes détaillent le trafic par méthode et modèle de route, la latence moyenne sur 5 min, les codes HTTP, la mémoire par zone et le CPU d’Exam. Une fenêtre sans requêtes peut être vide. Les compteurs HTTP repartent au démarrage du processus.

## Configuration et isolation

- Les sept modules Spring utilisent Actuator et Micrometer. Les cinq applications avec Spring Security réservent la collecte au schéma Scrape. Config et Eureka l’appliquent par filtre servlet. Analytics mesure le temps HTTP avec prometheus-client et protège /metrics. Les huit routes techniques refusent les appels anonymes. Les données métier restent protégées par les contrôles existants.
- metrics-init génère localement 32 octets aléatoires encodés sur metrics-key, sans réseau. Son arrêt à 0 est normal. Volume en lecture seule pour les lecteurs, configtree côté Spring et credentials_file côté Prometheus. La clé ne doit jamais être projetée. Les communications internes sont en HTTP pour cette démo.
- [prometheus.yml](../../infrastructure/monitoring/prometheus.yml) collecte toutes les 10 s. Le plugin RabbitMQ fournit /metrics/per-object sur 15692, avec rétention limitée aux trois familles de mesures utiles dans Prometheus. Keycloak utilise son port de gestion 9000. [blackbox.yml](../../infrastructure/monitoring/blackbox.yml) définit les contrôles de disponibilité. Aucun de ces ports techniques ni 9090 ou 9115 n’est publié sur l’hôte.
- Le datasource campus utilise le DNS Docker prometheus. Les UID edu-global et edu-exam identifient les deux tableaux dans [dashboards](../../infrastructure/monitoring/dashboards). L’ancien UID Exam a été conservé. Les volumes prometheus-data et grafana-data sont persistants. Grafana n’autorise pas les utilisateurs anonymes. Cette configuration locale suppose un réseau Docker de confiance.
- [tests/monitoring.cjs](../../tests/monitoring.cjs) interroge l’API Grafana et exécute les requêtes des tableaux via le datasource. Lancer `node tests/monitoring.cjs` après campus, deux collectes et le retour des services. Si le mot de passe local est personnalisé, transmettre GRAFANA_ADMIN_PASSWORD au processus Node, sans l’imprimer. Ce test ne réalise aucune écriture métier.

## Contrôles effectués sur eduaudit

Validation du fichier par promtool, démarrage Compose avec attente des sondes, 17 cibles de collecte joignables, quatre sondes réussies, huit refus anonymes et une réponse numérique pour chacune des requêtes des 25 panneaux. Sept applications UP dans Eureka. La navigation clavier entre les deux tableaux fonctionne et les pages authentifiées ne débordent pas à 390, 768 et 1440 px. Le contrôle automatisé de la page de connexion standard de Grafana signale des contrastes insuffisants, trois éléments à 390 px et cinq aux deux autres largeurs.

Pendant discovery, Student est passé à DOWN puis à UP sur le tableau global. Pendant publication, la coupure de RabbitMQ a produit une entrée en attente et 18 confirmations. Les jauges de la file n’avaient plus de données pendant la coupure. Après reprise, l’affichage réel donnait 20 examens, 19 notes publiées, zéro brouillon, zéro événement en attente, 19 confirmations, aucun message prêt dans la file de résultats et un consommateur. Ces chiffres concernent les données de test de cette exécution. La publication de l’examen 26, résultat 19, a été retrouvée avec l’UUID `b46e1097-dc9a-4d19-8622-3722b43b14f0` jusque dans Angular.

La première passe de publication.cjs a échoué en lisant une série momentanément absente après redémarrage d’Exam. Le contrôle attend maintenant une vraie valeur avant de comparer les compteurs. La relance avec panne réelle a réussi. Les six parcours ont finalement réussi, ainsi que 91 tests Java, 12 tests Python et 3 tests Angular. Les deux builds des interfaces et le lint React passent également.

## Automatisation

[Workflow](../../.github/workflows/validation.yml) sur push et pull_request, droits contents read. Sept exécutions Maven Java 21, une Python 3.13 avec pytest, deux applications Node 24 avec leurs fichiers de verrouillage et un job Compose. Les images sont construites sans publication. Aucun déploiement ni secret cloud.

Contrôles locaux réussis, actionlint 1.7.7 sur le fichier, Maven verify, tests Python, builds Angular et React, tests Angular, lint React, validation Compose et reconstruction. Les tests navigateur nécessitent un realm et des données de démonstration. Ils sont lancés séparément et ne sont pas dans le workflow.

**Statut GitHub non testé.** La copie n’a pas de dépôt projet identifiable. Après intégration autorisée à la vraie racine, il faudra consulter Actions → Validation EduConnect, vérifier le SHA, toutes les matrices et les journaux. Les permissions du runner, les téléchargements et les différences Linux restent à vérifier. L’estimation de 1,75/2 traduit la force des preuves disponibles, sans coefficient additionnel pour le cloud ou Kubernetes.

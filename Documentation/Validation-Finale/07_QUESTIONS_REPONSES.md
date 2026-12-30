# S’entraîner sans réciter

Masquer la colonne de droite. Pour chaque réponse, montrer une classe, une requête ou un indicateur du [guide du code](06_EXPLICATION_CODE_EXAM.md). Puis refaire l’explication avec ses propres mots.

## 50 questions du jury

N° | Question | Réponse défendable
---:|---|---
1 | Quel besoin couvre Exam ? | Planifier un examen sans conflit de salle, associer des notes aux étudiants et maîtriser leur publication.
2 | Où se situe la frontière avec Student ? | Student possède l’identité et le dossier. Exam conserve l’identifiant, l’examen et la note.
3 | Où démarre le service ? | ExamServiceApplication démarre Spring Boot, le scan Feign et la planification.
4 | Que fait le contrôleur ? | Il valide le contrat HTTP, délègue au service et transforme le résultat en réponse.
5 | Pourquoi une couche service ? | Elle partage les invariants de domaine et fixe les limites transactionnelles.
6 | Pourquoi une interface repository suffit-elle ? | Spring Data construit le proxy et utilise JPA pour exécuter méthodes dérivées et JPQL.
7 | JPA et Hibernate ont-ils le même rôle ? | JPA spécifie les opérations et annotations. Hibernate implémente la gestion des entités et produit le SQL.
8 | Pourquoi un DTO de sortie ? | Je choisis les champs exposés et peux calculer heureFin sans dupliquer cette valeur en base.
9 | Que fait le mapper en édition ? | Il copie les valeurs autorisées sur l’entité chargée et nettoie les chaînes. L’identifiant est conservé.
10 | D’où vient le constructeur de service ? | Lombok le génère pour les dépendances final avec @RequiredArgsConstructor. Spring les injecte.
11 | Quelles validations précèdent la planification ? | Champs obligatoires, durée positive plafonnée à douze heures, fin le même jour et salle disponible.
12 | Comment tester le chevauchement ? | Comparer chaque début à la fin opposée avec deux inégalités strictes. La même salle et la même date sont présélectionnées.
13 | Pourquoi exclure un identifiant en PUT ? | Sans exclusion, le créneau existant entrerait en conflit avec sa propre modification.
14 | Quel est l’effet du DELETE ? | Les résultats liés sont supprimés avant l’examen, au sein de la transaction locale.
15 | Comment combiner les filtres ? | ExamenSpecifications construit les critères utiles. La recherche libre accepte matière, classe ou salle.
16 | Où se fait la restriction de classe ? | ExamenService impose celle de l’étudiant connecté lors de la liste et la compare lors du détail.
17 | Quelles vérifications pour saisir une note ? | Examen présent, note finie entre 0 et 20, absence de doublon, étudiant et dossier compatibles.
18 | Qui protège contre les doublons de notes ? | Une vérification métier donne un message clair et une contrainte unique protège le couple en base.
19 | Qu’est-ce qui change pendant la publication ? | Le statut passe à PUBLIE, la date est fixée et un événement est inscrit localement.
20 | Comment éviter une correction concurrente ? | Les deux opérations chargent la ligne avec le même verrou en écriture, puis contrôlent son état.
21 | Comment calculer la réussite ? | Diviser les notes publiées au moins égales à 10 par le nombre publié, multiplier par 100 et arrondir.
22 | Pourquoi deux moyennes ? | Le personnel suit toutes les saisies et peut isoler le sous-ensemble déjà communiqué.
23 | Comment structurez-vous les erreurs ? | GlobalExceptionHandler renseigne code stable, statut, message, chemin, date et détails utiles.
24 | Quand choisir 400 ou 409 ? | Une note à 25 est invalide en soi. Une salle déjà réservée crée un conflit avec l’état courant.
25 | Qu’indique un 404 Student ? | Pour une fiche absente, aucune identité ne correspond. Un dossier manquant à la saisie devient une erreur métier 400.
26 | Que publie Eureka ? | Le nom logique, l’adresse, le port et l’état des instances enregistrées.
27 | Comment prouver que Feign consulte la découverte ? | Je montre l’absence d’URL, le journal de sélection puis la réussite sur le nouveau port annoncé par Eureka.
28 | Pourquoi un délai après enregistrement ? | Le registre serveur et les caches locaux se rafraîchissent périodiquement. La visibilité n’est pas instantanée.
29 | Que fait la Gateway sur mon chemin ? | Elle contrôle le jeton et route vers lb://exam-service après suppression du premier segment.
30 | Quel composant choisit l’instance ? | Spring Cloud LoadBalancer reçoit les instances connues du client de découverte.
31 | Où va le JWT dans Feign ? | FeignSecurityConfig récupère l’authentification courante et copie le Bearer dans Authorization.
32 | Que faire si Student tombe ? | La validation qui nécessite le dossier retourne 503. Je ne fabrique aucune identité et je réessaie après rétablissement.
33 | Qui gère les comptes ? | Le realm educonnect de Keycloak centralise utilisateurs, rôles et clients.
34 | Pourquoi PKCE ? | L’échange du code requiert le vérificateur lié au challenge envoyé au départ. Les SPA sont des clients publics.
35 | Comment le JWT est-il accepté ? | Le décodeur vérifie la signature avec une clé publique, les dates, l’émetteur et l’audience educonnect-api.
36 | Comment passe-t-on du rôle au droit ? | Le convertisseur crée des autorités ROLE_, puis la chaîne HTTP, @PreAuthorize et le domaine contrôlent la demande.
37 | Différence 401 et 403 ? | Un appel anonyme protégé donne 401. Un étudiant authentifié qui crée un examen reçoit 403.
38 | Comment empêcher la lecture d’une autre note ? | StudentIdentityService compare l’identité signée à l’étudiant visé. Le service exige aussi une publication pour un étudiant.
39 | Qui publie sur RabbitMQ ? | RabbitResultatEventPublisher enregistre puis expédie les entrées en attente avec RabbitTemplate.
40 | Quel est le trajet exact ? | educonnect.exchange, clé resultat.publie, file analytics.resultat-publie.queue, puis consumer Python.
41 | Pourquoi une outbox ? | La même transaction conserve la décision métier et l’intention d’envoi même si le courtier est indisponible.
42 | Comment sait-on si le courtier a accepté ? | Le worker attend une confirmation positive et vérifie l’absence de retour pour message non routé.
43 | Comment Analytics évite-t-il les doublons ? | PostgreSQL impose event_id comme clé et ignore une insertion en conflit.
44 | Que devient une erreur de consommation ? | Le consommateur réessaie une erreur SQL puis dépose le corps en quarantaine. Un JSON invalide y va directement.
45 | Pourquoi FastAPI ? | Le service partagé agrège plusieurs API, reçoit les événements et produit des rapports dont un PDF, indépendamment du domaine Java.
46 | Où sont les paramètres partagés ? | Backend/config-repo/application.properties complète les fichiers propres au service, servis par Config Server.
47 | Comment les données survivent-elles à Docker ? | L’URL JDBC Compose pointe dans /app/data monté sur le volume nommé d’Exam. Le test redémarre le processus et relit la note.
48 | Quelle est votre métrique métier prioritaire ? | Le nombre d’événements avec sentAt nul. S’il reste élevé, je vérifie les confirmations et les journaux.
49 | Que valide le workflow ? | Maven verify sur sept modules, pytest, compilation des deux interfaces, tests Angular, lint React et construction Compose.
50 | Comment défendre votre contribution ? | Présenter un changement daté dans le vrai dépôt, son test et la revue associée, puis refaire une petite modification en direct.

## 15 questions pièges

N° | Objection | Réponse
---:|---|---
P1 | Le service est UP, donc Feign utilise Eureka ? | Non. Une URL imposée court-circuite le choix d’instance. Le changement de port est une preuve plus forte.
P2 | Il suffit de retirer la variable Docker ? | Les YAML contenaient aussi des valeurs par défaut. J’ai contrôlé l’annotation, les profils et les sources distantes.
P3 | Le cadenas Swagger suffit pour sécuriser une route ? | Il documente une exigence. Les contrôles effectifs répondent 401 et 403 sur le réseau.
P4 | Un JWT se lit, donc c’est un secret chiffré ? | Le contenu de ce jeton signé est lisible. La signature assure son authenticité. Je protège le jeton et ne le projette pas.
P5 | Un compte STUDENT seul fonctionne partout ? | Le compte livré a aussi ETUDIANT. Exam exige ce dernier rôle pour les lectures étudiantes.
P6 | Peut-on saisir 20,01 en contournant Angular ? | Le backend applique la borne 20 et rejette la requête.
P7 | Un brouillon à 19 améliore le taux ? | Le dénominateur comme le numérateur portent uniquement sur les publications.
P8 | Une requête concurrente de réservation est-elle toujours sûre ? | La recherche préalable détecte les conflits séquentiels. L’isolation des insertions concurrentes de créneaux reste à renforcer si cette garantie est demandée.
P9 | Une transaction SQL rend-elle RabbitMQ atomique ? | L’atomicité porte sur résultat et outbox. Un crash après émission peut entraîner une rediffusion.
P10 | Le compteur confirmé prouve la consommation ? | Il atteste l’acceptation routée par RabbitMQ. Je retrouve le même UUID dans PostgreSQL et Angular pour prouver la consommation.
P11 | Le tableau Campus est-il entièrement événementiel ? | Les indicateurs généraux interrogent les API. La ligne des publications lit le journal alimenté par la file.
P12 | Pourquoi 500 si la sauvegarde outbox échoue et 200 si RabbitMQ tombe ? | Sans intention durable la transaction doit échouer. Avec une ligne durable le transport peut attendre.
P13 | Le dashboard indique DOWN pendant le test sur 18082. Eureka a échoué ? | La cible Prometheus est statique sur 8082. Le test Feign vérifie séparément la nouvelle adresse.
P14 | Les 17 conteneurs actifs sont-ils 17 microservices Eureka ? | Non. Les bases, interfaces, outils et serveurs ne s’enregistrent pas tous. Sept applications sont attendues.
P15 | Le projet mérite-t-il automatiquement 20 avec les tests verts ? | Les tests documentent les comportements vérifiés. Le jury apprécie la valeur ajoutée, mes preuves Git, mon explication et ma modification en direct.

# Soutenance en 9 min 30

Préparer les onglets avant l’arrivée du jury. La note est une estimation, chaque ligne ci-dessous indique le critère illustré. **Ne pas projeter un jeton, la réponse OAuth, le champ Authorize, le bloc curl généré par Swagger ou les mots de passe.** Utiliser deux profils de navigateur distincts pour l’enseignant et l’étudiant, un troisième vierge pour le 401.

## Préparation

Démarrer la pile de démo et exécuter les contrôles de [04](04_PREUVES_TECHNIQUES.md). Vérifier la fiche de test 1 avec dossier actif GL3-A. Sur une pile de démonstration neuve, campus.cjs initialise cette fiche. Si une fiche 1 existe déjà et ne correspond pas à la démo, ne pas la modifier. Ne pas utiliser cette base pour les essais.

Le [Swagger Gateway](http://localhost:8090/swagger-ui/index.html) propose Exam Service dans Select a definition. Utiliser Authorize avec la seule valeur de l’access token local obtenu lors de la connexion Keycloak, sans le préfixe Bearer. Le saisir hors projection, cliquer Authorize puis Close. Éviter tout stockage durable. Le script `node tests/swagger.cjs` reproduit l’opération depuis une nouvelle session sans imprimer le JWT. Pour une démonstration projetée, montrer uniquement la réponse et l’URL nettoyée. Le jeton peut expirer pendant la présentation, renouveler la session si nécessaire.

Les opérations Swagger de la table se font dans cette page avec **Try it out → Execute**. Les URL indiquées sont les cibles HTTP réelles. Remplacer E par l’identifiant de l’examen créé, R par celui du résultat. Utiliser une salle libre inédite à chaque répétition.

Temps | URL ou fichier | Compte et rôle | Action et résultat | Phrase à dire | Grille
---|---|---|---|---|---
0:00–0:30 | [Compose](../../docker-compose.yml) | Terminal local | Exécuter `docker compose -p eduaudit ps -a`. Montrer les bases et metrics-init terminé à 0 | Les conteneurs se remplacent, les fichiers métier restent sur leurs volumes | C9
0:30–0:55 | http://localhost:8761/ | Lecture locale | Actualiser, montrer EXAM-SERVICE, STUDENT-SERVICE et les sept UP | Eureka publie les instances. La Gateway choisit une cible par nom | C6
0:55–1:15 | http://localhost:8888/exam-service/default | Lecture locale | Chercher retry-delay-ms et 10000 | La temporisation de relance est centralisée | C5
1:15–1:45 | http://localhost:8090/swagger-ui/index.html et http://localhost:8090/exam-service/v3/api-docs | Anonyme | Sélectionner Exam Service, développer Schemas, ExamenRequest puis GET /api/examens. Montrer /exam-service dans Servers | Swagger décrit les entrées, les codes et l’authentification | C2, C6
1:45–2:00 | http://localhost:8090/exam-service/api/examens | Sans jeton | Dans le profil vierge exécuter GET. Montrer 401 dans Network | L’API exige une identité | C7
2:00–2:35 | http://localhost:4200/login et http://localhost:8180/realms/educonnect | student, ETUDIANT et STUDENT | Se connecter avec Keycloak. Dans Swagger autorisé pour cet étudiant, exécuter POST /api/examens avec le corps ci-dessous, 403 | La connexion réussit mais le rôle ne permet pas de planifier | C7, C11
2:35–3:20 | http://localhost:4200/login et http://localhost:8090/exam-service/api/examens | enseignant, ENSEIGNANT | Se connecter, Authorize hors écran. GET donne 200. POST donne 201 et Location. Noter E | Spring valide le DTO avant la sauvegarde. L’URL reste sur la Gateway | C1, C2
3:20–4:05 | http://localhost:8090/exam-service/api/examens/E | enseignant | GET détail. PUT même corps avec durée 105, 200. Refaire POST initial sur la même salle, 409 | L’édition exclut son propre créneau. Une autre réservation qui le chevauche est refusée | C1
4:05–4:35 | http://localhost:4200/examens/nouveau puis http://localhost:4200/examens | enseignant | Planifier l’examen avec une **autre salle** et matière Essai suppression. Rechercher cette seule fiche, Supprimer, confirmer 204. Conserver E | La suppression entraîne aussi les notes associées. Je travaille sur une fiche jetable | C1, C11
4:35–5:25 | http://localhost:4200/resultats et http://localhost:8090/exam-service/api/resultats | enseignant | Sélectionner E, étudiant 1, note 15. Enregistrer la note, 201. Montrer dans l’IDE StudentClient et la trace du changement de port dans 04 | Exam interroge la fiche et le dossier via Feign avec le JWT. La classe doit correspondre | C1, C8
5:25–5:55 | http://localhost:4200/resultats | enseignant | Modifier, saisir 16, Mettre à jour, puis Publier. Repérer PATCH /api/resultats/R/publier, 200 | La transaction valide le résultat et l’intention d’envoi | C1, C8
5:55–6:35 | http://localhost:15672/#/queues/%2F/analytics.resultat-publie.queue | Compte technique RabbitMQ local | Queues and Streams, ouvrir la file. Montrer le consommateur et le débit, puis l’UUID dans les journaux Exam | Le worker confirme le routage. Une file rapidement vide est compatible avec une consommation immédiate | C8
6:35–7:15 | http://localhost:4200/dashboard et http://localhost:8090/analytics-service/api/analytics/events/resultats | enseignant | Cliquer Actualiser. Comparer Dernier événement au log. Ouvrir dans le profil student http://localhost:4200/resultats et retrouver 16 | FastAPI tient le journal, Exam reste la source de la note | C10, C11
7:15–7:45 | http://localhost:4200/statistiques et http://localhost:5173/ | enseignant puis profil student | Choisir E et vérifier la moyenne publiée et le taux de 100 % pour cette unique note. Montrer la session React via SSO | Le calcul porte sur les publications et les deux interfaces partagent le realm | C1, C11
7:45–8:30 | http://localhost:3000/d/edu-global/educonnect-e28094-global-monitoring | admin Grafana local | Montrer les 17 états, ouvrir Exam Service — Advanced Monitoring en haut. Refresh, notes publiées, confirmation et consommateurs | Une confirmation du courtier et une insertion SQL sont deux preuves distinctes | C5
8:30–9:00 | [Workflow](../../.github/workflows/validation.yml) | IDE local | Montrer les matrices et la commande de construction | Les commandes ont été vérifiées localement. Je n’ai pas de run GitHub à présenter dans cette copie | C5
9:00–9:30 | [Preuves](04_PREUVES_TECHNIQUES.md) et [exercices](08_MODIFICATIONS_EN_DIRECT.md) | IDE et terminal | Ouvrir les rapports Surefire et les sorties des six parcours. Proposer la démonstration d’un test ciblé | J’ai vérifié le statut, la persistance et la reprise, y compris après une panne | C4, C8

## Corps utilisables dans Swagger

```json
{"matiere":"Systèmes distribués","classe":"GL3-A","dateExamen":"2030-05-15","heureDebut":"10:00","dureeMinutes":90,"salle":"JURY-301","typeExamen":"FINAL"}
```

Pour une saisie depuis Swagger, remplacer 21 par E.

```json
{"examenId":21,"etudiantId":1,"note":15}
```

### Variantes si le professeur insiste

- **400** avec note 21 avant la saisie. **404** sur http://localhost:8090/exam-service/api/examens/999999999. **409** si la même note est recréée pour le même étudiant.
- **503** avec `node tests/discovery.cjs` après activation de la garde de test décrite en 04, uniquement en environnement isolé. Garder cette séquence hors chronomètre. Le 503 doit porter SERVICE_ETUDIANT_INDISPONIBLE. Un 503 de la Gateway au démarrage ne suffit pas.
- **Preuve asynchrone** avec `docker compose -p eduaudit logs --since 3m exam-service | Select-String "envoyé à RabbitMQ"`. Attendre une quinzaine de secondes, puis actualiser. En cas de trafic simultané rechercher l’UUID exact dans GET /analytics-service/api/analytics/events via Swagger Smart Analytics.
- **Lecture seule du responsable** en session responsable, rôle RESPONSABLE_UNIVERSITAIRE. Montrer GET /api/examens 200 et POST 403. L’administrateur admin dispose des droits de notation.
- À la fin, Logout dans Swagger, Déconnexion dans les interfaces et fermeture des profils temporaires.

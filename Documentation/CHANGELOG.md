# Journal des corrections

30 décembre 2026. Les chemins Java désignent des classes sous Backend/<service>/src. Chaque ligne compte un défaut ou groupe de défauts liés. Les améliorations supplémentaires ne sont pas ajoutées au décompte.

|N°|Défaut et cause|Fichiers principaux et correction|Contrôle et résultat|
|---|---|---|---|
|01|Student contenait deux chaînes de build et une étape Maven dans le JRE intermédiaire|student-service/Dockerfile simplifié, cache harmonisé|PASS build Compose sur projet neuf|
|02|Les contextes pouvaient inclure dépendances et sorties locales|.dockerignore des services et de React|PASS builds des images|
|03|Seul Club importait Config|pom.xml et application.* des cinq clients, config-repo et Compose, import obligatoire Docker|PASS cinq réponses HTTP et cinq chargements nominatifs|
|04|Course entre registre, Config, routage et interfaces|docker-compose.yml, eureka-server/application.properties, délais et sondes|PASS démarrage edufresh sans intervention|
|05|H2 et Keycloak perdaient les modifications à la recréation|Compose, Dockerfiles, fichiers H2 dans trois volumes et volume Keycloak|PASS lecture des données et SSO après redémarrage|
|06|Ports de démonstration exposés à toutes les interfaces|Compose, .env.example, .gitignore, liaison à 127.0.0.1|PASS vérification Compose, démo locale seulement|
|07|Absence de contrôle d'audience commun|educonnect-realm.json, application.properties, JwtDecoderConfig, security.py, audience educonnect-api|PASS connexions réelles, JWT invalide refusé. Mauvaise audience isolée non testée|
|08|Origines ouvertes et métriques accessibles au-delà du besoin|Contrôleurs Student, SecurityConfig Gateway, propriétés de gestion|PASS OPTIONS 200 pour deux origines et 403 pour origine tierce, métriques 403|
|09|Test Stages dépendant d'un MySQL local|internship-service/pom.xml, application-isolated.properties, test de contexte H2|PASS Maven puis CRUD sur MySQL réel|
|10|Entités absentes ou en double transformées en 500 et parfois refusées sur /error|Services Student et Stages, IntegrityAdvice, SecurityConfig avec dispatch ERROR|PASS 404 absent et 409 doublons|
|11|Création de fiche ou dossier avec ID client et champs incomplets|Etudiant, DossierAcademique et services, ID généré et contraintes|PASS création 201 et fiche vide 400|
|12|Référence inverse JPA conservée après suppression d'un dossier|DossierAcademiqueService, transaction et dissociation avant DELETE|PASS test de conservation et DELETE 204|
|13|Classe de l'étudiant mise en cache cinq minutes, même absente|StudentIdentityService, résolution de classe à la demande|PASS test de changement immédiat et GET examens 200|
|14|Droits d'écriture plus larges dans le filtre Exam que dans les méthodes|exam-service/SecurityConfig, rôles ADMIN et ENSEIGNANT|PASS responsable 403 avant validation du corps|
|15|Candidatures dupliquées, CV et offres insuffisamment validés|Entités et contrôleurs Internship, unicité en base et validation, lecture filtrée par dépôt|PASS CV invalide 400, doublon 409, modification et annulation|
|16|Acceptations répétées et demandes sur clubs inactifs|AdhesionService, Adhesion, contrôle de statut, idempotence et version|PASS tests Club et une seule notification pour deux PATCH|
|17|Club publiait aussi vers une file sans consommateur et ignorait les retours|club-service.properties, OutboxEventPublisher et Dispatcher, file alignée et transaction distincte|PASS topologie et consommation, tests ACK/NACK|
|18|Exam envoyait avant commit et marquait envoyé sans confirmation|RabbitResultatEventPublisher et tests, planificateur, contrôle ACK et retour|PASS tests de reprise et événement en base|
|19|Stage enregistré mais événement perdu quand RabbitMQ était arrêté|OffreStageService, StageEvent, StageOutbox, StageEventPublisher et planification|PASS entrée MySQL constatée hors ligne puis livraison après reprise|
|20|Rejet définitif sans destination sur certaines files|rabbitmq_consumer.py, validation, reprises SQL bornées et quarantaine confirmée|PASS doublon, reprise SQL et hausse de la DLQ de un|
|21|Temps d'attente cumulés et panne affichée de façon ambiguë|main.py, agrégation concurrente et réponse par domaine, FallbackController couvre les méthodes HTTP|PASS Stages coupé, 503 et dashboard partiel|
|22|Exam appelé directement sur 8083 et routes éphémères pendant la découverte|environment.ts, api-gateway/application.properties, routes lb explicites|PASS cinq API via Gateway et 61 opérations OpenAPI recensées|
|23|Angular conservait le JWT Keycloak dans localStorage et les SPA réutilisaient le jeton sans renouvellement|auth.service.ts, auth.interceptor.ts, App.tsx, session mémoire et updateToken|PASS login, SSO, logout. Expiration forcée non testée|
|24|Menu Statistiques en double et commandes proposées aux mauvais profils|shell, guards, routes et templates étudiants, stages, notes, examens|PASS navigation admin et étudiant, droits backend des quatre rôles|
|25|Recherche annuaire non réactive car la valeur du contrôle n'était pas un signal|etudiants-list.ts et html, signal, tri et pagination de dix lignes|PASS recherche et état vide en navigateur. Seconde page non testée|
|26|Tableau de bord affichant des zéros pendant les pannes et examens passés dans la liste à venir|dashboard, statistiques-api.service.ts, chargement explicite, filtrage et indicateurs Analytics|PASS données réelles, écran avec données et scénario de panne API|
|27|Débordement mobile, déconnexion cachée, repère main absent et contraste insuffisant|styles.scss, shell, login, dashboard, pages de stages, styles React|PASS vérifications publiques et vues authentifiées ciblées|
|28|Angular sans cible de tests|angular.json, package.json, package-lock.json et api-error.spec.ts|PASS 3 tests Vitest|

## Évolutions complémentaires

Le portail conserve le monogramme EC. Le contraste marine et indigo, la hiérarchie des titres et les champs de recherche sont communs. Les panneaux de connexion décrivent désormais le semestre et les actions possibles. Le menu réduit se ferme au clavier. Les transitions respectent la préférence de réduction des animations. Les statistiques et les listes mettent en avant les données réelles. React propose en plus la gestion des clubs et les décisions d'adhésion sur les API existantes. Aucun visuel généré, aucune donnée de remplissage intégrée aux interfaces.

Les tests sont regroupés dans les modules et dans tests/. La collection Postman utilise les descriptions de la pile réelle. Les fichiers de documentation historiques et les captures d'origine ont été conservés.

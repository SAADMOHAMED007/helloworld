# Audit du domaine Exam

Périmètre de lecture dans Backend/exam-service. Les chemins Java abrégés partent de src/main/java/tn/esprit/educonnect/examservice. Les classes de test sont sous src/test/java au même préfixe. Voir [preuves](04_PREUVES_TECHNIQUES.md) et [défense du code](06_EXPLICATION_CODE_EXAM.md).

## Parcours vérifiés

Opération | Règle effective côté serveur | Contrôle reproductible
---|---|---
Création et détail | ExamenRequest impose les champs, ExamenService valide la durée de 1 à 720 min et refuse le changement de jour. ExamenMapper calcule heureFin. Pas de règle imposant une date future | ExamenControllerIntegrationTest et publication.cjs, 23 h 30 + 90 min donne 400
Recherche | ExamenSpecifications combine matière partielle, classe exacte sans casse, date ISO, typeExamen ou type, q ou recherche sur matière, salle et classe. Tri chronologique | publication.cjs combine q, matière et type. ExamenService restreint la classe de l’étudiant
Planification | Salle normalisée, même date, début A avant fin B et début B avant fin A. Deux créneaux adjacents sont admis, l’identifiant courant est exclu en édition | ExamenServiceTest, conflit 10 h–11 h 30 avec 11 h dans publication.cjs
Modification et suppression | PUT remplace la fiche. DELETE supprime ses résultats dans la même transaction puis l’examen. Ne jamais démontrer la suppression sur des données réelles | campus.cjs 200 et 204, test de cascade ExamenControllerIntegrationTest
Saisie | StudentClient interroge la fiche et le dossier. Fiche absente 404, dossier absent à la saisie ou classe incompatible 400. La classe est du texte libre à la planification, aucun catalogue de classes | StudentDirectoryService, ResultatControllerIntegrationTest, publication.cjs étudiant inexistant
Notes | Nombre fini de 0 à 20 inclus, unicité examen et étudiant au service et en base. Note initiale NON_PUBLIE, changement interdit après publication | ResultatServiceTest, note 21 → 400, doublon et modification tardive → 409, campus.cjs modifie 15 en 16
Consultation | Jeton du personnel ou identité étudiante, comparaison de l’identifiant et contrôle PUBLIE. La liste étudiante exclut les brouillons | StudentIdentityServiceTest, campus.cjs autre étudiant 403, forms.cjs lecture après SSO
Statistiques | Moyenne, minimum et maximum sur la saisie. Moyenne publiée et taux calculés sur les publications, réussite dès 10. Taux nul sans publication, agrégats absents possibles, arrondi à deux décimales | StatistiquesServiceTest et StatistiquesControllerIntegrationTest, GET par examen avec administrateur
Durabilité | En Compose H2 fichier dans /app/data, ddl-auto update. Le profil de test emploie H2 mémoire. L’événement est une copie historique, la suppression du parent ne le rétracte pas | publication.cjs relit une note après redémarrage et suit son UUID vers PostgreSQL

## Diagnostic et corrections

Les montants sont des risques estimés **par critère**, non cumulables à l’intérieur d’une ligne de la grille.

Risque initial | Cause et emplacement | Correction et non-régression
---|---|---
C8, environ 1 pt | StudentClient.url, docker-compose.yml et src/main/resources/application{,-dev,-test}.yml forçaient un hôte. L’inscription Eureka d’Exam seule était trompeuse | Nom logique seul. Config-repo sans URL, POM avec découverte et LoadBalancer. discovery.cjs bascule le port. En dev isolé, activer EUREKA_ENABLED pour joindre le registre. Tests avec doublures, registre désactivé
C1, ensemble 0,15 pt | StudentDirectoryService confondait refus et panne, liste nulle transformée en liste vide. Les deux contrôleurs avaient déjà @PreAuthorize mais le filtre GET était plus permissif | Traduction 401/403, 404 métier, timeout et réponse vide 503, journal sans corps distant. StudentDirectoryServiceTest et test sans rôle de ExamenControllerIntegrationTest
C1/C8, même enveloppe | ResultatService masquait l’échec d’écriture locale. Deux appels parallèles pouvaient observer le même brouillon | Propagation de l’erreur, rollback prouvé après relecture. Verrou JPA sur la ligne pour modifier ou publier. Deux PATCH parallèles, une seule ligne en attente. ResultatServiceTest et ResultatControllerIntegrationTest distinguent l’échec local du courtier réellement coupé dans publication.cjs
C2, environ 0,5 pt | OpenApiConfig laissait springdoc annoncer le port interne. Les réponses de sécurité étaient incomplètes. Location des créations commençait par /api/ | Serveur relatif, réponses enrichies et réécriture de Location limitée à la route Exam dans Backend/api-gateway/src/main/resources/application.properties. swagger.cjs et campus.cjs
C5, jusqu’à 1 pt | Aucun tableau provisionné ni workflow de validation | POM Exam et Student, SecurityConfig, OutboxEventRepository, RabbitResultatEventPublisher, infrastructure/monitoring et .github/workflows. Contrôles dans 09
C11, risque de démonstration | Le tableau Angular affichait les agrégats synchrones, sans preuve de consommation asynchrone | Backend/analytics-service/main.py filtre resultat.publie. Frontend/educonnect-web/src/app/pages/dashboard/dashboard.{ts,html,scss} présente le total et l’UUID au personnel. test_analytics.py et publication.cjs
C9/C11, démarrage | La sonde Gateway Club peut réussir avant la propagation de toutes les instances | Précontrôle borné des routes dans campus.cjs. Les codes fonctionnels sont contrôlés sans nouvelle tentative

## Limites à savoir expliquer

- Angular couvre le CRUD, la recherche, la saisie, la correction, la publication et les statistiques. core/resultat-api.service.ts charge les résultats par étudiant. L’URL GET /api/resultats/{id} existe côté serveur sans vue dédiée. Les alias type et recherche partagent les contrôles existants. React couvre les clubs. Le résultat individuel peut se démontrer dans Swagger.
- Il n’existe pas de DELETE autonome d’une note. Le CRUD complet porte sur Examen. Un changement de classe après saisie ne revalide pas rétroactivement les dossiers. La vérification de salle par lecture puis écriture n’est pas une garantie contre deux réservations simultanées. Aucun test de charge ni de rotation JWKS.
- Le compte student a les deux rôles et studentId=1. STUDENT seul ne remplace pas ETUDIANT dans les annotations Exam. Sans identifiant signé, la recherche par liste est réservée au personnel et peut retourner 403. Ne pas ouvrir cet annuaire pour contourner cette limite.
- La durée de connexion de 3 s et de lecture de 5 s ne borne pas la durée totale de toutes les opérations. Le code Feign négatif a été testé par doublure, puis Student a réellement été mis en pause. Le 503 est arrivé après 5 028 ms. Le délai de connexion seul n’a pas été chronométré.
- Le profil dev est local, avec console et jeton de développement. Compose emploie le mode Keycloak. Ne pas exposer ces profils, les bases ou le registre sur Internet.

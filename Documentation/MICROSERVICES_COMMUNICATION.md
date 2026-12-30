# Communications synchrones

Les chemins métier publics se préfixent par le nom du service derrière la Gateway. Le préfixe est retiré par StripPrefix. Les appels directs de service à service n'ont pas ce préfixe.

|Service source|Service destination|Endpoint|Technologie|Résultat|Correction ou contrôle|
|---|---|---|---|---|---|
|React|Gateway → Club|GET/POST/PUT/DELETE /club-service/api/clubs, POST /api/adhesions, PATCH /api/adhesions/{id}/statut|Axios|PASS|Recherche locale, administration, décision, rafraîchissement JWT|
|Angular|Gateway → Student|/student-service/api/etudiants et /student-service/api/dossiers|HttpClient|PASS|400, 404, 409 et suppression dossier corrigés|
|Angular|Gateway → Exam|/exam-service/api/examens et /exam-service/api/resultats|HttpClient|PASS|Suppression du contournement de la Gateway sur 8083|
|Angular|Gateway → Internship|/internship-service/api/offres et /internship-service/api/candidatures|HttpClient|PASS|Gestion des rôles et doublons|
|Angular|Gateway → Analytics|GET /analytics-service/api/analytics/dashboard|HttpClient|PASS|Indicateurs réels du campus|
|Club|Student|GET /api/etudiants/{id}|OpenFeign, Eureka, JWT|PASS|Vérification demande et acceptation, délais 3/5 s|
|Exam|Student|GET /api/etudiants/{id}, /api/etudiants/{id}/dossier|OpenFeign, Eureka et LoadBalancer, JWT (voir Validation-Finale/04_PREUVES_TECHNIQUES.md)|PASS|Classe actualisée sans cache de droits|
|Exam|Student|GET /api/etudiants pour résolution de secours par keycloakId|OpenFeign|NOT TESTED|La liste est réservée au personnel. Fournir studentId signé|
|Analytics|Gateway → quatre API|GET /api/etudiants, /api/examens, /api/clubs/stats, /api/offres|HTTPX asynchrone|PASS|Appels concurrents, Authorization transmis, 10 s par opération, erreur par domaine|
|Internship|Keycloak|JWKS interne|Spring Security|PASS|Identité de candidature issue du JWT, aucun Feign Student|
|Gateway|Services enregistrés|lb://nom-service|WebFlux|PASS|Routes métier explicites et découverte, circuit breaker Stages, repli HTTP 503|

```mermaid
sequenceDiagram
  participant U as Étudiant
  participant G as Gateway
  participant C as Club
  participant S as Student
  U->>G: POST adhésions avec JWT et deux identifiants
  G->>C: POST /api/adhesions
  C->>C: Vérifier identité et unicité
  C->>S: GET /api/etudiants/{id} avec JWT
  alt Fiche présente
    S-->>C: 200
    C-->>U: 201 EN_ATTENTE via Gateway
  else Fiche inexistante ou service indisponible
    C-->>U: 400 ou 503
  end
```

```mermaid
sequenceDiagram
  participant P as Personnel
  participant E as Exam
  participant S as Student
  participant B as Base Exam
  P->>E: POST /api/resultats
  E->>S: Vérifier étudiant et classe
  E->>B: Enregistrer la note
  P->>E: PATCH /api/resultats/{id}/publier
  E->>B: Valider résultat et événement ensemble
  B-->>E: Commit
  E-->>P: 200 PUBLIE
```

Analytics utilise la Gateway pour quatre destinations fixes sans rappeler ses propres routes. Aucun renvoi automatique des écritures HTTP. Le journal RabbitMQ est indépendant des statistiques calculées en lecture. Lors d'une panne, actualiser après enregistrement Eureka. Ne pas déduire une valeur nulle d'un domaine marqué INDISPONIBLE.

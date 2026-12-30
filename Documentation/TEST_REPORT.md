# Validation du 30 décembre 2026

## Résumé

Les totaux représentent la dernière exécution de chaque suite, sans compter les relances de mise au point. Une suite Node compte pour un scénario, pas pour autant de tests que d'assertions HTTP.

|Suite|Initial|Final|Échecs finaux|
|---|---|---|---|
|Maven, sept modules|80 réussis, 1 erreur MySQL sur 81|84 réussis|0|
|Pytest|Aucun test livré|10 réussis|0|
|Vitest Angular|Commande ng test --watch=false refusée|3 réussis|0|
|Node et Playwright|Aucun des trois scripts livré|3 scénarios réussis|0|
|Total final|État initial hors dénominateur|100 réussis sur 100|0|

Pas de couverture instrumentée. Les contrôles des builds, de Docker, d'accessibilité et des pages ne sont pas ajoutés au total. L'exécution initiale des modules Maven était séquentielle. Des corrections de services avaient déjà commencé pendant la fin de ce premier passage, il ne s'agit pas d'un instantané immuable. Les deux builds web initiaux fonctionnaient. La première construction Docker aboutissait aussi, même si Student comportait un étage redondant.

## Matrice

PASS indique la réussite du contrôle décrit. FAIL signale un échec final, BLOCKED une dépendance indisponible et NOT TESTED un contrôle non réalisé. Les sous-scénarios non vérifiés sont indiqués séparément.

|Élément|Statut|Preuve ou périmètre|
|---|---|---|
|Compilation microservices|PASS|Sept builds Maven et huit images de services, Python démarré|
|Student Service|PASS|2 tests, CRUD étudiant et dossier, conflits et conservation de la fiche|
|Club Service|PASS|9 tests, CRUD, demande, acceptation et idempotence|
|Exam Service|PASS|70 tests dont intégrations Spring, créneau en conflit 409, modification et publication|
|Internship Service|PASS|1 test, offres et candidatures sur MySQL, doublon 409|
|Analytics Service|PASS|10 tests, agrégats, rapports, indicateurs, comparaison, réponse PDF et événements|
|Eureka Server|PASS|1 test et 7 services UP, réenregistrement après redémarrage|
|API Gateway|PASS|1 test, 5 destinations, Swagger 200, repli Stages 503|
|Config Server|PASS|Build sans test JUnit propre, 5 endpoints à deux sources et logs des 5 clients|
|OpenFeign|PASS|Club et Exam vers Student avec jeton, classe et dossier|
|HTTP Python|PASS|Appels aux 4 domaines via Gateway et indisponibilité explicite|
|RabbitMQ producteurs|PASS|Trois publications métier, confirmations et outbox Stages pendant arrêt|
|RabbitMQ consommateurs|PASS|Trois files actives, reprise et quarantaine|
|Événements|PASS|Vérification PostgreSQL, trois nouveaux événements au scénario métier, doublon stocké une fois|
|Keycloak|PASS|Deux clients PKCE, quatre comptes, SSO et déconnexion Angular|
|JWT|PASS|Jetons réels, claim aud observé, jeton invalide et absence 401|
|Autorisations par rôle|PASS|Matrice ciblée dans KEYCLOAK_SECURITY.md, y compris accès direct Student|
|MySQL|PASS|CRUD et ligne stage_event constatée pendant arrêt du broker|
|PostgreSQL|PASS|Rapports, journal et reprise de la consommation|
|Docker Compose|PASS|config --quiet, build, up -d --build, ps, logs, stop et relance, puis 14 conteneurs sur volumes neufs|
|React|PASS|npm ci, build, oxlint, création de club, recherche, adhésion et décision|
|Angular|PASS|npm ci, build, Vitest, validation, annuaire, dossier, examen, résultat, stage, déconnexion|
|Responsive|PASS|390, 768 et 1440 px, 17 chemins Angular authentifiés sans débordement horizontal du document, pages publiques Angular et React|
|Tests unitaires|PASS|JUnit, Mockito, Pytest et Vitest|
|Tests d'intégration|PASS|Spring, HTTP entre conteneurs, persistance et broker|
|Tests de bout en bout|PASS|campus.cjs, forms.cjs, recovery.cjs|
|Expiration forcée et rotation de clés|NOT TESTED|Renouvellement réel sur longue durée et jeton valide d'audience étrangère|
|Charge et haute disponibilité|NOT TESTED|Pas de test de saturation, de plusieurs répliques ni de basculement de base|
|Exhaustivité fonctionnelle|NOT TESTED|Chaque variante de bouton, chaque filtre, refus de candidature, seconde page et tous navigateurs|
|Migrations sur historique réel|NOT TESTED|Volumes de test uniquement|

## Reproduction

Depuis la racine, Docker Desktop Linux. La pile isolée utilise ses propres volumes. Les scripts créent des données de démonstration et suppriment uniquement les entités temporaires créées pour vérifier DELETE. Le scénario de panne est réservé à eduaudit.

```powershell
docker compose config --quiet
docker compose -p eduaudit build
docker compose -p eduaudit up -d --build
docker compose -p eduaudit ps
docker compose -p eduaudit logs --tail 80
$env:NODE_PATH="$HOME/.codex/tools/app-checks/node_modules"
node tests/campus.cjs
node tests/forms.cjs
$env:EDU_RECOVERY_TEST='eduaudit'
node tests/recovery.cjs
docker compose -p eduaudit stop
```

Le chemin NODE_PATH correspond au Playwright partagé sur la machine auditée. Ailleurs, rendre @playwright/test et Chromium disponibles pour Node. Exécuter campus avant forms sur une base vierge afin de créer la fiche 1 et sa classe. Les scénarios doivent être séquentiels pour vérifier le delta du journal. Le dernier passage de campus a effectué 87 appels HTTP comptabilisés, y compris les interrogations d'attente. Les interruptions de recovery n'affectent que RabbitMQ et Analytics du projet eduaudit.

```powershell
$maven = (Get-ChildItem "$HOME/.m2/wrapper/dists/apache-maven-3.9.16" -Recurse -Filter mvn.cmd)[0].FullName
foreach ($pom in Get-Item Backend/*/pom.xml) {
  & $maven -B -ntp -f $pom.FullName test
  if ($LASTEXITCODE) { throw $pom.FullName }
}
Push-Location Backend/analytics-service
python -m venv "$env:TEMP/edupy"
& "$env:TEMP/edupy/Scripts/python.exe" -m pip install -r requirements.txt pytest
& "$env:TEMP/edupy/Scripts/python.exe" -m pytest -q
Pop-Location
Push-Location Frontend/educonnect-club
npm.cmd ci --no-audit --no-fund
npm.cmd run lint
npm.cmd run build
Pop-Location
Push-Location Frontend/educonnect-web
$env:NG_CLI_ANALYTICS='false'
npm.cmd ci --no-audit --no-fund
npm.cmd test -- --watch=false
npm.cmd run build
Pop-Location
```

Le Maven local était disponible dans le cache des wrappers, hors PATH. Java 21.0.10, Python 3.13.17, Node 24.14.1 et moteur Docker 29.10.2. Avertissement Starlette sur TestClient avec HTTPX. Les métiers utilisent toujours HTTPX. La CI du dépôt n'a pas été trouvée.

## Incidents observés puis revérifiés

- La désactivation globale du client Eureka en ligne de commande lors d'un essai a fait échouer le contexte du serveur. La suite finale utilise la configuration normale du serveur et les profils propres aux clients.
- Le premier parcours étudiant a rencontré une classe absente conservée dans le cache. Le test de régression et le parcours avec dossier créé à chaud passent. Une fiche réellement absente donne désormais 404 sur Student et 403 sur les examens de classe.
- Un DELETE dossier renvoyait 500. Après dissociation de la relation inverse, le test dédié et la réponse 204 passent.
- Des 404 et 503 transitoires ont été observés en reconstruisant les services à chaud. Après stabilisation et ajout des sondes, la pile edufresh a démarré sans intervention. Les cinq clients Config sont visibles dans les logs. Une panne Stages contrôlée retourne 503 et le dashboard reste disponible avec un seul domaine indisponible.
- Le contrôle de navigateur initial a signalé l'absence de repère principal, un débordement du tableau de bord à 390 px, des contrastes et un sélecteur sans nom. Après correction, browser-check.mjs a réussi les six contrôles publics sur localhost. Inspection Playwright des 17 pages authentifiées, contrôle axe ciblé sur cinq vues et vérification des erreurs réseau après stabilisation. Aucune capture n'a été téléversée.

## Limites de livraison

Le répertoire entier est non suivi dans le dépôt Git parent. Les horodatages indiquent 153 fichiers écrits ou créés, documentation comprise, hors caches et builds. Ce décompte inclut les réécritures éventuelles à contenu identique. Le relevé temporaire d'empreintes initiales n'a pas persisté dans le bac à sable. Aucun commit, push, déploiement distant ni suppression de volume. Les deux piles de test ont été arrêtées pour libérer les ports.

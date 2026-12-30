# Exploitation locale

Avec Docker Desktop en mode Linux, lancer à la racine

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail 100
```

La commande unique en premier plan est `docker compose up --build`. Pour une pile indépendante utiliser `docker compose -p eduaudit up -d --build`. Un nom distinct isole réseaux et volumes, les ports de la machine restent communs. Arrêter la première pile avec `docker compose stop` avant de lancer la seconde. Relancer avec `docker compose start`. Attendre les contrôles de santé puis vérifier le registre.

```mermaid
flowchart TB
  subgraph H[Hôte local]
    B[Navigateur]
    subgraph D[Réseau Compose]
      N[Nginx 4200 et 5173] --> G[Gateway 8090]
      G --> J[API Java 8081 à 8084]
      G --> A[Analytics 8086]
      K[Keycloak 8180 vers 8080]
      R[Eureka 8761] --> C[Config 8888]
      J --> Q[RabbitMQ 5672 et 15672]
      J --> M[MySQL 3306 interne]
      A --> P[PostgreSQL 5432 interne]
      Q --> A
      J --> V[(3 volumes H2)]
    end
    B --> N & K & G
  end
```

Les ports publiés écoutent sur 127.0.0.1. Les SPA chargées dans le navigateur utilisent localhost. Les serveurs emploient les noms DNS Compose. Club 8081, Student 8082, Exam 8083, Internship 8084. L'URL publique de l'issuer est conservée pour comparer les jetons. Les images Java et web sont multi-étapes, les applications Java et Python tournent sous UID 10001. Le build Maven utilise un cache BuildKit. Les tests Maven sont exécutés séparément du packaging des images.

Les contrôles de santé couvrent Eureka, Config, RabbitMQ, MySQL, PostgreSQL et Gateway. La Gateway teste la liste des clubs avant démarrage des frontends. Cette sonde seule ne garantit pas toutes les routes. En cas de 503, contrôler les instances UP, le journal de la destination, puis la Gateway. Une reconstruction à chaud peut entraîner quelques secondes d'indisponibilité.

## Persistance

Les volumes nommés conservent les trois fichiers H2 sous /app/data, MySQL, PostgreSQL, RabbitMQ et Keycloak. Hors Docker les configurations de développement H2 restent en mémoire. Ne pas partager un même fichier H2 entre répliques. Le fichier .env.example indique les paramètres à définir avant le premier démarrage. Une modification de variable ne remplace pas les identifiants déjà initialisés dans les volumes. Conserver .env hors Git. Les données initiales de Keycloak sont importées quand le realm est absent.

Le test de reprise utilise uniquement eduaudit. Les conteneurs sont arrêtés sans suppression de volume. Les journaux complets ne sont pas joints aux documents car ils peuvent contenir des informations métier.

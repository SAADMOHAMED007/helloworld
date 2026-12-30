# Config Server

`ConfigServerApplication` active @EnableConfigServer. Le profil native lit `file:${CONFIG_REPO_PATH:../config-repo}`. Dans Docker, `Backend/config-repo` est monté en lecture seule sur `/repo`. Le répertoire ne contient aucun mot de passe. Eureka démarre sans Config et Config ne dépend pas de la découverte pour trouver ses fichiers.

```mermaid
flowchart LR
  Repo[config-repo] -->|lecture seule| Config[Config 8888]
  Config -->|application.properties| Common[Délais et registre]
  Config -->|nom-service.properties| Specific[Ports et réglages métier]
  Common & Specific --> Clients[Student, Club, Exam, Internship, Gateway]
  Env[Environnement Compose] --> Clients & Analytics[FastAPI]
  Clients -. enregistrement .-> Eureka[Eureka 8761]
```

Les noms, la source d'import et les valeurs de démarrage autonomes restent dans les applications. Docker impose `CONFIG_IMPORT=configserver:http://config-server:8888`. Hors Docker l'import est optionnel, mais Club nécessite ses propriétés AMQP et JWT pour fonctionner. Le lancer depuis Backend/config-server puis démarrer Club. Les profils de tests isolent les clients. FastAPI utilise les variables d'environnement de Compose afin d'éviter un second protocole de bootstrap.

|URL testée|Réponse|Journal du client|
|---|---|---|
|http://localhost:8888/student-service/default|200, deux sources|student-service chargé|
|http://localhost:8888/club-service/default|200, deux sources|club-service chargé|
|http://localhost:8888/exam-service/default|200, deux sources|exam-service chargé|
|http://localhost:8888/internship-service/default|200, deux sources|internship-service chargé|
|http://localhost:8888/api-gateway/default|200, deux sources|api-gateway chargé|

Pour vérifier les noms des sources et les journaux en PowerShell après lancement

```powershell
foreach ($name in 'student-service','club-service','exam-service','internship-service','api-gateway') {
  (Invoke-RestMethod "http://localhost:8888/$name/default").propertySources.name
  docker compose logs $name | Select-String "Located environment: name=$name"
}
```

La file d'adhésion fournie par la configuration distante a été déclarée et consommée. Les modifications de fichiers nécessitent un redémarrage des clients. Aucun rafraîchissement à chaud n'est supposé.

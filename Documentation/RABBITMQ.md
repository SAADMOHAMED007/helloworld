# Événements RabbitMQ

|Producteur|Événement|Exchange topic|Routing key|File durable|Consommateur|Résultat|
|---|---|---|---|---|---|---|
|Club|AdhesionAcceptedEvent|educonnect.events|adhesion.acceptee|analytics.club.adhesion.accepted|Analytics|PASS|
|Exam|ResultatPublie|educonnect.exchange|resultat.publie|analytics.resultat-publie.queue|Analytics|PASS|
|Internship|StageCree|educonnect.exchange|stage.cree|analytics.stage.queue|Analytics|PASS|

```mermaid
sequenceDiagram
  participant M as Service métier
  participant D as Base locale
  participant Q as RabbitMQ
  participant A as Analytics
  participant P as PostgreSQL
  M->>D: Transaction métier et outbox
  D-->>M: Commit
  M->>Q: JSON persistant, routage obligatoire
  alt Confirmation positive et aucun retour
    Q-->>M: ACK
    M->>D: Marquer envoyé ou retirer de la file locale
  else Panne ou message non routé
    M->>D: Conserver pour reprise
  end
  Q->>A: Livraison manuelle
  A->>P: INSERT ON CONFLICT DO NOTHING
  P-->>A: Commit
  A-->>Q: ACK
```

## Contrats et reprise

- Club transmet adhesionId, clubId, etudiantId et dateAcceptation. En l'absence d'identifiant explicite, Analytics utilise l'empreinte du corps JSON pour distinguer les réémissions identiques. Un réencodage différent produirait une nouvelle clé. Le dispatcher après commit ouvre sa propre transaction, puis réessaie toutes les 30 s jusqu'à dix tentatives. Inspecter les lignes FAILED de club_outbox avant toute reprise manuelle.
- Exam conserve un eventId UUID stable, idResultat et etudiantId. Le planificateur lit les 50 plus anciens événements en attente. Le délai distant est 10 s. Internship conserve eventId et idOffre dans stage_event jusqu'à confirmation, par lots de 50 toutes les 5 s. Une panne prolongée peut accumuler des événements dans ces deux bases. Aucun délai maximal de rétention n'a été validé.
- Chaque service contrôle la confirmation et les retours de routage. La livraison peut être répétée après un arrêt entre confirmation et mise à jour de l'outbox. PostgreSQL utilise event_id comme clé primaire. L'agrégation HTTP des tableaux de bord ne dépend pas du nombre de messages reçus.
- Analytics décode en UTF-8, vérifie les identifiants et traite au plus dix messages simultanément par canal. Trois essais SQL avec pauses de 1 puis 2 s. En cas d'échec ou de message invalide, une publication persistante confirmée vers educonnect.dlx, clé analytics.invalid, précède l'acquittement. La file analytics.invalid.dlq n'est pas consommée automatiquement. Le DLX direct dispose aussi de la file native analytics.club.adhesion.accepted.dlq.
- Conserver le corps et l'identifiant avant une reprise manuelle. Corriger la cause puis republier vers l'exchange initial avec sa clé. Examiner les anciennes files club.adhesion.accepted et club.adhesion.accepted.dlq avant migration. Elles ne sont ni vidées ni supprimées.

## Contrôle exécuté

Les scripts campus et recovery couvrent les douze étapes demandées. Une acceptation répétée et deux autres opérations métier produisent trois événements distincts. Pendant l'arrêt d'Analytics, une offre créée via HTTP reste dans la file. Après reprise une ligne apparaît dans evenements_recus. Pendant l'arrêt RabbitMQ, une nouvelle offre laisse une entrée MySQL dans stage_event. Après relance, le consommateur se reconnecte et l'événement est présent une fois en base. Deux publications de même identifiant donnent une ligne. Le JSON invalide augmente de un la profondeur de la quarantaine. Les interruptions ont porté sur le flux Stages.

```sh
docker compose -p eduaudit exec -T rabbitmq rabbitmqctl list_queues name messages consumers
docker compose -p eduaudit exec -T postgres-analytics psql -U analytics -d educonnect_analytics -c "SELECT routing_key,count(*) FROM evenements_recus GROUP BY 1"
```

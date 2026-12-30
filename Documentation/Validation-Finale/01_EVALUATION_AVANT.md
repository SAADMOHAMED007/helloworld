# Évaluation avant les corrections

Critère | Barème | Note estimée | Statut | Preuve technique | Élément manquant | Action corrective
---|---:|---:|---|---|---|---
1. Microservice Exam | 1 | 0,85 | PARTIELLEMENT VALIDÉ | H2 dédié, Eureka UP, CRUD 201/200/204, conflit 409, note 7 publiée | Erreurs Student 401/403 converties en 503 | Traduire et tester dans StudentDirectoryService
2. Swagger via Gateway | 1 | 0,5 | PARTIELLEMENT VALIDÉ | UI 200 et sélection Exam, sept chemins, Bearer. servers annonce 172.18.0.11:8083 | Exécution sur le bon hôte, erreurs incomplètes | Corriger le serveur et les réponses
3. Contribution Git | 1 | 0 | NON ÉVALUABLE AUTOMATIQUEMENT | Git remonte au profil Windows, journal du projet vide | Historique attribuable | Présenter le dépôt original et les PR
4. Réponses aux questions | 4 | 0 | NON ÉVALUABLE AUTOMATIQUEMENT | Aucune prestation observée | Autonomie individuelle | Exercices 06 à 08 sans support
5. Valeur ajoutée | 2 | 1 | PARTIELLEMENT VALIDÉ | Config natif, outbox avec confirmations, tests et événements reçus | Monitoring et CI absents | Provisionner et vérifier
TOTAL INDIVIDUEL | 9 | 2,35 | PARTIELLEMENT VALIDÉ | Somme des lignes précédentes | Voir détail | Voir détail
6. Spring Cloud | 2 | 2 | VALIDÉ | Sept UP, cinq routes lb:// et appels des deux clients via 8090 | — | —
7. Keycloak | 1,5 | 1,5 | VALIDÉ | Realm importable, quatre comptes, jetons réels, refus 401 et 403 | — | —
8. Communication | 3 | 2 | PARTIELLEMENT VALIDÉ | Club par nom, Exam en URL directe, réception Analytics dans campus | Résolution Exam et reprise | Retirer les URL et tester sans Student
9. Docker Compose | 2 | 2 | VALIDÉ | 14 conteneurs actifs, six sains avec sonde, bases sur volumes | — | —
10. Microservice partagé | 1,5 | 1,5 | VALIDÉ | FastAPI, PostgreSQL, Eureka, events via Gateway, contrôle du rôle | — | —
11. Frontend et démonstration | 1 | 1 | VALIDÉ | forms.cjs, dossier, examen, publication, lecture étudiant, adhésion et SSO | — | —
TOTAL ÉQUIPE | 11 | 10 | PARTIELLEMENT VALIDÉ | Somme des lignes précédentes | Voir détail | Voir détail
NOTE FINALE | 20 | 12,35 | PARTIELLEMENT VALIDÉ | Estimation sur pièces | Git et oral réservés | Défense personnelle

**Technique 12,35/15**. Le zéro des deux lignes réservées signifie zéro point comptabilisé à ce stade. Il ne préjuge ni de la contribution ni du niveau. Les fractions sont une appréciation pédagogique, sans sous-barème officiel. La découverte interne est évaluée en C8 uniquement.

Maîtrise | Oral | Sans preuve Git /20 | Si Git intégral /20
---|---:|---:|---:
Mauvaise | 1 | 13,35 | 14,35
Moyenne | 2 | 14,35 | 15,35
Bonne | 3 | 15,35 | 16,35
Excellente | 4 | 16,35 | 17,35

## Constat figé avant édition du code

Sur eduaudit, reconstruction et démarrage, 84 tests Maven dont 70 Exam, 10 pytest avec un avertissement, 3 Angular, builds des deux interfaces et lint React réussis. campus et forms réussis. Le troisième scénario d’interruption du TEST_REPORT historique reste à rejouer. Les cinq configurations ont chacune deux sources. L’examen 10 a été modifié et supprimé, le 11 utilisé pour les statistiques. La présence de la page Swagger ne prouve pas son exécution interactive. MICROSERVICES_COMMUNICATION mentionne bien une URL Docker pour Exam. La sélection du service dans Swagger et le registre Eureka ne changent pas cette URL. Voir les méthodes de contrôle en 04. Les anciens nombres de fichiers et de correctifs ne constituent pas des preuves de points.

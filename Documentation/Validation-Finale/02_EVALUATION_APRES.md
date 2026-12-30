# Évaluation après les corrections

Critère | Barème | Note estimée | Statut | Preuve technique | Élément manquant | Action corrective
---|---:|---:|---|---|---|---
1. Microservice Exam | 1 | 1 | VALIDÉ | H2 fichier, redémarrage, CRUD, 400/404/409, tests de panne | — | —
2. Swagger via Gateway | 1 | 1 | VALIDÉ | Authorize, GET 200 sur 8090, schémas et réponses | — | —
3. Contribution Git | 1 | 0 | NON ÉVALUABLE AUTOMATIQUEMENT | Git remonte au profil Windows, journal du projet vide | Historique attribuable | Présenter le dépôt original et les PR
4. Réponses aux questions | 4 | 0 | NON ÉVALUABLE AUTOMATIQUEMENT | Aucune prestation observée | Autonomie individuelle | Exercices 06 à 08 sans support
5. Valeur ajoutée | 2 | 1,75 | PARTIELLEMENT VALIDÉ | Outbox, tableaux alimentés et contrôles locaux de CI | Exécution hébergée non prouvée | Vérifier Actions après intégration autorisée
TOTAL INDIVIDUEL | 9 | 3,75 | PARTIELLEMENT VALIDÉ | Somme des lignes précédentes | Voir détail | Voir détail
6. Spring Cloud | 2 | 2 | VALIDÉ | Sept UP, cinq routes lb:// et appels des deux clients via 8090 | — | —
7. Keycloak | 1,5 | 1,5 | VALIDÉ | Realm importable, quatre comptes, jetons réels, refus 401 et 403 | — | —
8. Communication | 3 | 3 | VALIDÉ | Changement de port, panne et reprise, rediffusion Rabbit | — | —
9. Docker Compose | 2 | 2 | VALIDÉ | Compose complet, volumes conservés, redémarrage Exam | — | —
10. Microservice partagé | 1,5 | 1,5 | VALIDÉ | FastAPI, PostgreSQL, Eureka, events via Gateway, contrôle du rôle | — | —
11. Frontend et démonstration | 1 | 1 | VALIDÉ | forms.cjs, dossier, examen, publication, lecture étudiant, adhésion et SSO | — | —
TOTAL ÉQUIPE | 11 | 11 | VALIDÉ | Somme des lignes précédentes | Voir détail | Voir détail
NOTE FINALE | 20 | 14,75 | PARTIELLEMENT VALIDÉ | Estimation sur pièces | Git et oral réservés | Défense personnelle

**Technique 14,75/15**. Le zéro des deux lignes réservées signifie zéro point comptabilisé à ce stade. Il ne préjuge ni de la contribution ni du niveau. Les fractions sont une appréciation pédagogique, sans sous-barème officiel. La découverte interne est évaluée en C8 uniquement.

Maîtrise | Oral | Sans preuve Git /20 | Si Git intégral /20
---|---:|---:|---:
Mauvaise | 1 | 15,75 | 16,75
Moyenne | 2 | 16,75 | 17,75
Bonne | 3 | 17,75 | 18,75
Excellente | 4 | 18,75 | 19,75

## Lecture stricte de la note

La [situation initiale](01_EVALUATION_AVANT.md) valait 12,35/15 sur les critères observables. Le gain estimé est de **2,40 points**. Exam récupère 0,15 grâce au traitement des erreurs et aux contrôles de publication. Swagger récupère 0,50 avec l’exécution authentifiée sur la Gateway. La résolution Feign et les tests de reprise apportent 1 point en communication. Les mesures Grafana et les contrôles de CI apportent 0,75 en valeur ajoutée.

Le tableau attribue les points du CRUD à la ressource Examen. Les notes suivent un cycle contrôlé sans suppression individuelle. En C6 les deux interfaces utilisent la Gateway pour les opérations métier. Les ports de diagnostic locaux existent toujours et permettent des contrôles directs protégés. C8 couvre les appels internes. Le jury reste libre d’apprécier ces choix et la valeur ajoutée. Les 0,25 de prudence en C5 correspondent à une automatisation validée sur le poste, dont le fonctionnement sur un runner externe reste inconnu. Aucun malus pour absence de Kubernetes, de cloud ou de déploiement.

Avec une bonne maîtrise et une contribution Git entièrement démontrée, l’estimation est **18,75/20**. Avec une excellente défense et le point Git, **19,75/20**. Pour atteindre 20, il faudrait aussi que le professeur accorde les deux points complets de valeur ajoutée. Aucun de ces résultats n’est acquis à l’avance.

## Comment contrôler chaque attribution

- **C1–C2** · [Audit et limites du CRUD](03_AUDIT_EXAM_SERVICE.md), [preuves HTTP](04_PREUVES_TECHNIQUES.md) et [test Swagger](../../tests/swagger.cjs).
- **C3** · diagnostic Git ci-dessous. **C4** · [code et diagrammes](06_EXPLICATION_CODE_EXAM.md), [questions](07_QUESTIONS_REPONSES.md), [exercices](08_MODIFICATIONS_EN_DIRECT.md).
- **C5** · [métriques, requêtes et état de la CI](09_VALEUR_AJOUTEE.md).
- **C6–C9** · [preuves Eureka, Config, rôles et Docker](04_PREUVES_TECHNIQUES.md), [test de panne Student](../../tests/discovery.cjs) et [test de publication](../../tests/publication.cjs).
- **C10–C11** · [parcours API](../../tests/campus.cjs), [formulaires navigateur](../../tests/forms.cjs) et [démonstration](05_GUIDE_DEMONSTRATION.md). [Checklist du jour](10_CHECKLIST_JOUR_VALIDATION.md).

## Git et contribution personnelle

Depuis le répertoire du projet, ces commandes de lecture ont été utilisées.

```powershell
git rev-parse --show-toplevel
git status --short -- .
git log --oneline -- .
git log --oneline -- Backend/exam-service
git branch -a
git remote -v
```

La racine trouvée est `C:/Users/moham`. Le projet est non suivi (`?? ./`), les deux journaux filtrés sont vides, seule main apparaît dans le dépôt parent et aucun distant n’est configuré. Aucune PR ni attribution de fichier, fréquence ou qualité de messages vérifiable pour EduConnect. Une archive sans historique est possible, sa provenance reste inconnue. **Ne pas indexer le profil Windows.** Aucun commit, push ou changement d’historique effectué.

Sur le dépôt d’origine du groupe, confirmer la racine et le distant, puis montrer au professeur les résultats suivants, en remplaçant l’adresse par celle réellement utilisée pour le projet.

```powershell
git log --all --date=short --format="%h %ad %an %s" -- Backend/exam-service
git shortlog -sne --all -- Backend/exam-service
git log --all --author="adresse personnelle" --stat -- Backend/exam-service
git branch -avv
```

Choisir trois évolutions réparties dans le temps. Pour chacune, montrer `git show SHA -- Backend/exam-service`, expliquer le problème, la modification et son test. Dans GitHub ouvrir Pull requests, filtrer par auteur, afficher les échanges de revue et la fusion. Si l’équipe a fusionné par squash, présenter aussi la PR et ses commits. Ne revendiquer que le travail réellement effectué. Un nom dans un commentaire, un volume de lignes ou la date de copie d’un fichier ne démontrent pas l’auteur.

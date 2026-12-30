# Audit initial
Périmètre local EduConnect, entièrement non suivi dans un dépôt Git parent. Pas de CI locale trouvée. Aucun commit.

|Priorité|Constat avant intervention|Impact|
|---|---|---|
|CRITICAL|Comptes de démonstration prévisibles et ports publiés sur toutes les interfaces|Accès administrateur possible depuis le réseau si pare-feu permissif|
|HIGH|H2 mémoire pour étudiants, clubs et examens|Perte de données et des outbox au redémarrage|
|HIGH|Audience non contrôlée, identifiants acceptés en création étudiant|Accès légitime refusé ou intégrité compromise|
|HIGH|Stage écrit puis publie directement, Exam ignore les confirms, Club ne contrôle pas les retours|Incohérences après incident|
|HIGH|Dockerfile Student répète Maven dans un JRE, Config utilisé seulement par Club|Build et démarrage fragiles|
|MEDIUM|Exceptions métier génériques, validation insuffisante, erreurs Rabbit non routées|500 ou messages perdus|
|MEDIUM|Commande Angular de test sans cible fonctionnelle|Régressions invisibles|
|LOW|README incomplet, origines superflues et traces SQL|Exploitation difficile|

Voir CHANGELOG et TEST_REPORT pour les contrôles après correction. Cette revue défensive ne constitue pas une certification de sécurité.

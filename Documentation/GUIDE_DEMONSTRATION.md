# Démonstration devant le jury

Prévoir deux profils de navigateur distincts pour l'administrateur et l'étudiant. Le SSO partage la session entre 4200 et 5173 au sein d'un profil. Les identifiants de démonstration figurent dans le README.

1. **Infrastructure.** Lancer `docker compose up -d --build`. Montrer `docker compose ps`, les sept inscriptions UP sur http://localhost:8761 et les deux sources sur http://localhost:8888/club-service/default.
2. **Dossier.** Dans http://localhost:4200, ouvrir la session admin. Sur base vide, créer la première fiche avec le matricule DEMO-001 et le courriel student@example.com. Vérifier l'identifiant 1, puis créer son dossier actif de classe GL3-A. Si la fiche existe, vérifier son identité avant de poursuivre.
3. **Clubs.** Depuis le menu, ouvrir les clubs et créer un club actif. Dans le second profil aller sur http://localhost:5173 et connecter student. Demander à rejoindre le club. Actualiser la page admin et accepter. Montrer la demande dans les événements.
4. **Examens.** Planifier un examen pour GL3-A. Montrer le refus d'un doublon de salle sur le même créneau. Sélectionner l'épreuve dans Résultats, saisir une note sur 20 pour l'étudiant 1. Comparer la vue étudiante avant et après publication. Montrer la répartition dans Statistiques.
5. **Stages.** Créer une offre avec une échéance future. Vérifier qu'un brouillon reste invisible pour student. Publier, postuler avec une URL de CV fictive puis accepter depuis Candidatures.
6. **Analytics.** Actualiser le tableau de bord. Avec un jeton de test du personnel dans la variable locale Postman, lancer GET /analytics-service/api/analytics/events puis POST /analytics-service/api/analytics/reports/stages. Réutiliser id_rapport pour le PDF. Attendre le cycle d'envoi si nécessaire.
7. **Droits.** Le profil étudiant ne propose pas l'annuaire. Montrer les réponses 401 et 403 du script campus. Déconnecter les deux profils. Pour la reprise, utiliser les résultats du rapport ou la pile de test dédiée. Ne pas interrompre une pile partagée pendant la soutenance.

Avant la séance, tester les deux connexions, le réseau Docker et la disponibilité des ports. Ne jamais projeter un JWT ni un fichier .env.

package tn.esprit.educonnect.examservice.event;

/**
 * Contrat de publication des événements métier du Exam Service.
 */
public interface ResultatEventPublisher {

    /**
     * Enregistre localement l'événement. Une erreur d’écriture annule la transaction.
     */
    void publier(ResultatPublieEvent event);
}

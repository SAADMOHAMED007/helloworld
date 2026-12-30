package tn.esprit.educonnect.examservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import tn.esprit.educonnect.examservice.entity.ResultatExamen;
import tn.esprit.educonnect.examservice.enumeration.StatutPublication;

import java.util.List;

@Repository
public interface ResultatExamenRepository extends JpaRepository<ResultatExamen, Long> {

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    java.util.Optional<ResultatExamen> findForUpdateByIdResultat(Long idResultat);

    List<ResultatExamen> findByEtudiantIdOrderByExamen_DateExamenDescExamen_HeureDebutDesc(Long etudiantId);

    List<ResultatExamen> findByEtudiantIdAndStatutPublicationOrderByExamen_DateExamenDescExamen_HeureDebutDesc(
            Long etudiantId,
            StatutPublication statutPublication
    );

    void deleteByExamen_IdExamen(Long idExamen);

    boolean existsByExamen_IdExamenAndEtudiantId(Long idExamen, Long etudiantId);

    long countByStatutPublication(StatutPublication statut);

    long countByExamen_IdExamen(Long idExamen);

    long countByExamen_IdExamenAndStatutPublication(Long idExamen, StatutPublication statutPublication);

    long countByExamen_IdExamenAndStatutPublicationAndNoteGreaterThanEqual(
            Long idExamen,
            StatutPublication statutPublication,
            Double note
    );

    @Query("select avg(r.note) from ResultatExamen r where r.examen.idExamen = :idExamen")
    Double moyenneParExamen(@Param("idExamen") Long idExamen);

    @Query("""
            select avg(r.note)
            from ResultatExamen r
            where r.examen.idExamen = :idExamen
              and r.statutPublication = :statut
            """)
    Double moyenneParExamenEtStatut(
            @Param("idExamen") Long idExamen,
            @Param("statut") StatutPublication statut
    );

    @Query("select min(r.note) from ResultatExamen r where r.examen.idExamen = :idExamen")
    Double noteMinimaleParExamen(@Param("idExamen") Long idExamen);

    @Query("select max(r.note) from ResultatExamen r where r.examen.idExamen = :idExamen")
    Double noteMaximaleParExamen(@Param("idExamen") Long idExamen);

}

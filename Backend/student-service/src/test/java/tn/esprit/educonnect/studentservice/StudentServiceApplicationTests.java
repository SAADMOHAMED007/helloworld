package tn.esprit.educonnect.studentservice;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import tn.esprit.educonnect.studentservice.entity.*;
import tn.esprit.educonnect.studentservice.service.*;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.boot.test.context.SpringBootTest;

@org.springframework.test.context.ActiveProfiles("isolated")
@SpringBootTest
class StudentServiceApplicationTests {

    @Test
    void supprimerDossierConserveEtudiant(@Autowired EtudiantService students,
                                           @Autowired DossierAcademiqueService files) {
        Etudiant student = new Etudiant();
        student.setNom("Test");
        student.setPrenom("Lina");
        student.setEmail("lina@example.org");
        student.setMatricule("QA-001");
        Long id = students.create(student).getIdEtudiant();
        DossierAcademique file = new DossierAcademique();
        file.setClasse("A");
        file.setNiveau("L3");
        file.setSpecialite("Informatique");
        file.setAnneeUniversitaire("2026-2027");
        file.setStatut(StatutDossier.ACTIF);
        files.delete(files.create(id, file).getIdDossier());
        assertNull(students.getById(id).getDossierAcademique());
    }

    @Test
    void contextLoads() {
    }

}

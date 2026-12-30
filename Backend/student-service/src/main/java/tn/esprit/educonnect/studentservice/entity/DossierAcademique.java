
package tn.esprit.educonnect.studentservice.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "dossiers_academiques")
@Getter
@Setter
@NoArgsConstructor
public class DossierAcademique {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idDossier;

    @jakarta.validation.constraints.NotBlank
    @jakarta.validation.constraints.Size(max = 255)
    private String niveau;

    @jakarta.validation.constraints.NotBlank
    @jakarta.validation.constraints.Size(max = 255)
    private String specialite;

    @jakarta.validation.constraints.NotBlank
    @jakarta.validation.constraints.Size(max = 255)
    private String classe;

    @jakarta.validation.constraints.NotBlank
    @jakarta.validation.constraints.Size(max = 255)
    private String anneeUniversitaire;

    @Enumerated(EnumType.STRING)
    @jakarta.validation.constraints.NotNull
    private StatutDossier statut;

    @OneToOne
    @JoinColumn(
            name = "etudiant_id",
            nullable = false,
            unique = true
    )
    private tn.esprit.educonnect.studentservice.entity.Etudiant etudiant;
}

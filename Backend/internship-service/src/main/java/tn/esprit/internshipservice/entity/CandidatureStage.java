package tn.esprit.internshipservice.entity;

import jakarta.persistence.*;
import lombok.*;
import tn.esprit.internshipservice.enums.StatutCandidature;

import java.time.LocalDate;

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"offre_id", "etudiant_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CandidatureStage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idCandidature;

    @Column(name = "etudiant_id")
    private Long etudiantId;
    private LocalDate dateCandidature;
    @jakarta.validation.constraints.NotBlank
    @jakarta.validation.constraints.Size(max = 255)
    @jakarta.validation.constraints.Pattern(regexp = "(?i)https?://[^\\s/]+(?:/[^\\s]*)?")
    private String cvUrl;

    @Enumerated(EnumType.STRING)
    private StatutCandidature statut = StatutCandidature.EN_ATTENTE;

    @ManyToOne
    @JoinColumn(name = "offre_id")
    private OffreStage offreStage;
}
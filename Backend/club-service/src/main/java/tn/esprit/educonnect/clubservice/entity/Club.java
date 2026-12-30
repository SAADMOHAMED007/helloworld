package tn.esprit.educonnect.clubservice.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "clubs")
@Getter
@Setter
@NoArgsConstructor
public class Club {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idClub;

    @NotBlank
    @jakarta.validation.constraints.Size(max = 255)
    @Column(nullable = false, unique = true)
    private String nom;

    @NotBlank
    @jakarta.validation.constraints.Size(max = 255)
    @Column(nullable = false)
    private String description;

    @NotBlank
    @jakarta.validation.constraints.Size(max = 255)
    @Column(nullable = false)
    private String categorie;

    @Column(nullable = false)
    private LocalDate dateCreation;

    private Long responsableId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutClub statut = StatutClub.ACTIF;

    @OneToMany(mappedBy = "club", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<Adhesion> adhesions = new ArrayList<>();

    @PrePersist
    void initializeDefaults() {
        if (dateCreation == null) {
            dateCreation = LocalDate.now();
        }
        if (statut == null) {
            statut = StatutClub.ACTIF;
        }
    }
}

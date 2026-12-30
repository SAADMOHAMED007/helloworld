package tn.esprit.internshipservice.event;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Entity
@Getter
@NoArgsConstructor
public class StageEvent {
    @Id private String eventId;
    private Long idOffre;

    public StageEvent(Long idOffre) {
        this.eventId = UUID.randomUUID().toString();
        this.idOffre = idOffre;
    }
}

package tn.esprit.internshipservice.event;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StageOutbox extends JpaRepository<StageEvent, String> {
    List<StageEvent> findTop50ByOrderByIdOffreAsc();
}

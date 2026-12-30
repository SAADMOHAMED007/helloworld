package tn.esprit.educonnect.examservice.config;

import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Tags;
import io.micrometer.core.instrument.binder.MeterBinder;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import tn.esprit.educonnect.examservice.enumeration.StatutPublication;
import tn.esprit.educonnect.examservice.repository.ExamenRepository;
import tn.esprit.educonnect.examservice.repository.ResultatExamenRepository;

@Component
@RequiredArgsConstructor
class ExamMetrics implements MeterBinder {
    private final ExamenRepository examens;
    private final ResultatExamenRepository resultats;

    @Override
    public void bindTo(MeterRegistry registry) {
        registry.gauge("exam.examens", examens, ExamenRepository::count);
        for (StatutPublication statut : StatutPublication.values()) {
            registry.gauge("exam.resultats", Tags.of("statut", statut.name()), resultats,
                    repository -> repository.countByStatutPublication(statut));
        }
    }
}

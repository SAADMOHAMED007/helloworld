package tn.esprit.internshipservice.event;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import tools.jackson.databind.json.JsonMapper;

import java.util.Map;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.amqp.rabbit.connection.CorrelationData;
import java.util.concurrent.TimeUnit;

@lombok.extern.slf4j.Slf4j
@Component
@RequiredArgsConstructor
public class StageEventPublisher {

    private final RabbitTemplate rabbitTemplate;
    private final JsonMapper jsonMapper;

    private final StageOutbox outbox;

    @Scheduled(fixedDelay = 5000)
    public void dispatch() {
        for (StageEvent event : outbox.findTop50ByOrderByIdOffreAsc()) {
            try {
                send(event);
                outbox.deleteById(event.getEventId());
            } catch (Exception ex) {
                log.warn("Événement stage {} en attente", event.getEventId(), ex);
                if (ex instanceof InterruptedException) Thread.currentThread().interrupt();
                break;
            }
        }
    }

    private void send(StageEvent event) throws Exception {
        String eventId = event.getEventId();
        CorrelationData confirmation = new CorrelationData();
        String payload = jsonMapper.writeValueAsString(
                Map.of(
                        "eventId", eventId,
                        "eventType", "StageCree",
                        "idOffre", event.getIdOffre()
                )
        );

        rabbitTemplate.convertAndSend(
                "educonnect.exchange",
                "stage.cree",
                payload,
                message -> {
                    message.getMessageProperties()
                            .setContentType("application/json");

                    message.getMessageProperties()
                            .setMessageId(eventId);

                    message.getMessageProperties()
                            .setDeliveryMode(
                                    MessageDeliveryMode.PERSISTENT
                            );

                    return message;
                }, confirmation
        );

        if (!confirmation.getFuture().get(5, TimeUnit.SECONDS).ack() || confirmation.getReturned() != null) {
            throw new IllegalStateException("Publication non confirmée ou non routée");
        }
    }
}

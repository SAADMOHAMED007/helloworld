package tn.esprit.educonnect.examservice.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.servers.Server;
import io.swagger.v3.oas.models.responses.ApiResponse;
import org.springdoc.core.customizers.OpenApiCustomizer;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Documentation OpenAPI / Swagger UI du MS3.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenApiCustomizer erreursExam() {
        return api -> api.getPaths().forEach((path, item) -> item.readOperationsMap().forEach((method, op) -> {
            var responses = op.getResponses();
            responses.putIfAbsent("401", new ApiResponse().description("Jeton absent ou invalide"));
            responses.putIfAbsent("403", new ApiResponse().description("Accès refusé"));
            responses.putIfAbsent("400", new ApiResponse().description("Paramètre ou corps invalide"));
            if (path.contains("{id}") || path.equals("/api/resultats")) {
                responses.putIfAbsent("404", new ApiResponse().description("Ressource introuvable"));
            }
            if (method.name().equals("POST") || method.name().equals("PUT")) {
                responses.putIfAbsent("409", new ApiResponse().description("Conflit métier"));
            }
            if (path.equals("/api/resultats") || method.name().equals("GET") && !path.endsWith("/statistiques")) {
                responses.putIfAbsent("503", new ApiResponse().description("Service Étudiants indisponible"));
            }
        }));
    }

    @Bean
    public OpenAPI educonnectExamOpenAPI() {
        return new OpenAPI()
                .addServersItem(new Server().url("/exam-service").description("Gateway"))
                .info(new Info()
                        .title("EduConnect - Exam Service (MS3)")
                        .description("""
                                API REST de gestion des examens et des résultats.
                                Sécurité : JWT Keycloak (ROLE_ADMIN, ROLE_ENSEIGNANT, ROLE_ETUDIANT, ROLE_RESPONSABLE_UNIVERSITAIRE).
                                """)
                        .version("1.0.0")
                        .contact(new Contact().name("EduConnect - Mohamed Saad")))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"));
    }
}

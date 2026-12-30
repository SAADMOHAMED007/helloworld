package tn.esprit.internshipservice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;

import java.util.Collection;
import java.util.List;
import java.util.Map;

@Configuration
public class SecurityConfig {

    @org.springframework.beans.factory.annotation.Value("${metrics.key:}")
    private String metricsKey;

    private boolean collecteAutorisee(String header) {
        return !metricsKey.isBlank() && header != null && java.security.MessageDigest.isEqual(
                ("Scrape " + metricsKey.strip()).getBytes(java.nio.charset.StandardCharsets.UTF_8),
                header.getBytes(java.nio.charset.StandardCharsets.UTF_8));
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> {})
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/prometheus", "/actuator/prometheus/**")
                        .access((authn, ctx) -> new org.springframework.security.authorization.AuthorizationDecision(
                                collecteAutorisee(ctx.getRequest().getHeader("Authorization"))))
                        .dispatcherTypeMatchers(jakarta.servlet.DispatcherType.ERROR).permitAll()

                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**",
                                "/actuator/health",
                                "/api/instance"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/offres",
                                "/api/offres/**"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/candidatures/offre/**"
                        ).hasAnyRole("STUDENT", "ETUDIANT")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/candidatures/*/accepter",
                                "/api/candidatures/*/refuser"
                        ).hasAnyRole(
                                "ADMIN",
                                "RESPONSABLE_UNIVERSITAIRE"
                        )

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/candidatures",
                                "/api/candidatures/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "RESPONSABLE_UNIVERSITAIRE",
                                "STUDENT",
                                "ETUDIANT"
                        )

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/candidatures/*"
                        ).hasAnyRole(
                                "ADMIN",
                                "RESPONSABLE_UNIVERSITAIRE",
                                "STUDENT",
                                "ETUDIANT"
                        )

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/candidatures/*"
                        ).hasAnyRole(
                                "ADMIN",
                                "RESPONSABLE_UNIVERSITAIRE",
                                "STUDENT",
                                "ETUDIANT"
                        )

                        .requestMatchers(
                                "/api/offres",
                                "/api/offres/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "RESPONSABLE_UNIVERSITAIRE"
                        )

                        .anyRequest().denyAll()
                )

                .oauth2ResourceServer(oauth -> oauth
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(
                                jwtAuthenticationConverter())));

        return http.build();
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {

        JwtAuthenticationConverter converter =
                new JwtAuthenticationConverter();

        converter.setJwtGrantedAuthoritiesConverter(jwt -> {

            Map<String, Object> realmAccess =
                    jwt.getClaimAsMap("realm_access");

            if (realmAccess == null ||
                    !(realmAccess.get("roles")
                            instanceof Collection<?> roles)) {
                return List.of();
            }

            return roles.stream()
                    .<GrantedAuthority>map(role ->
                            new SimpleGrantedAuthority(
                                    "ROLE_" + role.toString()))
                    .toList();
        });

        return converter;
    }
}
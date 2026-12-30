package tn.esprit.educonnect.config;

import jakarta.servlet.Filter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class MetricsAccess {
    @org.springframework.beans.factory.annotation.Value("${metrics.key:}")
    private String metricsKey;

    private boolean collecteAutorisee(String header) {
        return !metricsKey.isBlank() && header != null && java.security.MessageDigest.isEqual(
                ("Scrape " + metricsKey.strip()).getBytes(java.nio.charset.StandardCharsets.UTF_8),
                header.getBytes(java.nio.charset.StandardCharsets.UTF_8));
    }

    @Bean
    FilterRegistrationBean<Filter> metricsAccessFilter() {
        FilterRegistrationBean<Filter> filter = new FilterRegistrationBean<>();
        filter.addUrlPatterns("/actuator/prometheus/*");
        filter.setFilter((request, response, chain) -> {
            if (collecteAutorisee(((HttpServletRequest) request).getHeader("Authorization"))) {
                chain.doFilter(request, response);
            } else {
                ((HttpServletResponse) response).sendError(403);
            }
        });
        return filter;
    }
}

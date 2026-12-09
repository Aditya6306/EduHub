package com.learnify_backend.security;

import java.util.Arrays;
import java.util.List;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * Shared factory for configuring Spring Security CORS from environment-supplied origins.
 */
public final class CorsConfigSupport {
    private CorsConfigSupport() {
    }

    public static CorsConfigurationSource createCorsConfigurationSource(String allowedOriginsRaw) {
        List<String> origins = parseOrigins(allowedOriginsRaw);
        CorsConfiguration cors = new CorsConfiguration();
        cors.setAllowedOriginPatterns(origins);
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        cors.setAllowedHeaders(List.of("*"));
        cors.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cors);
        return source;
    }

    private static List<String> parseOrigins(String allowedOriginsRaw) {
        if (allowedOriginsRaw == null || allowedOriginsRaw.isBlank()) {
            return List.of("http://localhost:3000");
        }
        List<String> parsed = Arrays.stream(allowedOriginsRaw.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toList();
        return parsed.isEmpty() ? List.of("http://localhost:3000") : parsed;
    }
}

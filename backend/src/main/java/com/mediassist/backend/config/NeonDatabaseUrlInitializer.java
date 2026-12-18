package com.mediassist.backend.config;

import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Converts a Neon/Render-style DATABASE_URL (postgres:// or postgresql://)
 * into Spring Boot JDBC datasource properties before beans initialize.
 */
public class NeonDatabaseUrlInitializer
        implements ApplicationContextInitializer<ConfigurableApplicationContext> {

    @Override
    public void initialize(ConfigurableApplicationContext applicationContext) {
        ConfigurableEnvironment env = applicationContext.getEnvironment();

        String explicitJdbcUrl = env.getProperty("SPRING_DATASOURCE_URL");
        if (explicitJdbcUrl != null && explicitJdbcUrl.startsWith("jdbc:")) {
            return;
        }

        String rawUrl = env.getProperty("DATABASE_URL");
        if (rawUrl == null || rawUrl.isBlank()) {
            return;
        }

        String trimmed = rawUrl.trim();
        if (trimmed.startsWith("jdbc:")) {
            Map<String, Object> props = new HashMap<>();
            props.put("spring.datasource.url", trimmed);
            if (trimmed.startsWith("jdbc:postgresql:")) {
                props.put("spring.datasource.driver-class-name", "org.postgresql.Driver");
            }
            env.getPropertySources().addFirst(new MapPropertySource("neonJdbcUrl", props));
            return;
        }

        if (!trimmed.startsWith("postgres://") && !trimmed.startsWith("postgresql://")) {
            return;
        }

        try {
            URI uri = URI.create(trimmed);
            String host = uri.getHost();
            int port = uri.getPort();
            String path = uri.getPath();
            String query = uri.getRawQuery();

            StringBuilder jdbcUrl = new StringBuilder("jdbc:postgresql://");
            jdbcUrl.append(host);
            if (port > 0) {
                jdbcUrl.append(":").append(port);
            }
            jdbcUrl.append(path != null && !path.isBlank() ? path : "/neondb");

            if (query != null && !query.isBlank()) {
                jdbcUrl.append("?").append(query);
            } else if (host != null && host.contains("neon.tech")) {
                jdbcUrl.append("?sslmode=require");
            }

            Map<String, Object> props = new HashMap<>();
            props.put("spring.datasource.url", jdbcUrl.toString());
            props.put("spring.datasource.driver-class-name", "org.postgresql.Driver");

            String userInfo = uri.getRawUserInfo();
            if (userInfo != null && !userInfo.isBlank()) {
                int colon = userInfo.indexOf(':');
                if (colon >= 0) {
                    String username = URLDecoder.decode(
                            userInfo.substring(0, colon),
                            StandardCharsets.UTF_8
                    );
                    String password = URLDecoder.decode(
                            userInfo.substring(colon + 1),
                            StandardCharsets.UTF_8
                    );
                    props.put("spring.datasource.username", username);
                    props.put("spring.datasource.password", password);
                } else {
                    props.put(
                            "spring.datasource.username",
                            URLDecoder.decode(userInfo, StandardCharsets.UTF_8)
                    );
                }
            }

            env.getPropertySources().addFirst(
                    new MapPropertySource("neonDatabaseUrlProperties", props)
            );
        } catch (IllegalArgumentException ignored) {
            // Leave Spring Boot's configured datasource properties untouched if URI is invalid
        }
    }
}

package com.mediassist.backend.config;

import org.junit.jupiter.api.Test;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.core.env.MapPropertySource;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class NeonDatabaseUrlInitializerTest {

    @Test
    void convertsNeonPostgresUrlIntoJdbcProperties() {
        GenericApplicationContext ctx = new GenericApplicationContext();
        ctx.getEnvironment().getPropertySources().addFirst(
                new MapPropertySource("testEnv", Map.of(
                        "DATABASE_URL",
                        "postgresql://neondb_owner:secretPass@ep-cool-rain-123.us-east-2.aws.neon.tech/neondb?sslmode=require"
                ))
        );

        new NeonDatabaseUrlInitializer().initialize(ctx);

        assertEquals(
                "jdbc:postgresql://ep-cool-rain-123.us-east-2.aws.neon.tech/neondb?sslmode=require",
                ctx.getEnvironment().getProperty("spring.datasource.url")
        );
        assertEquals(
                "neondb_owner",
                ctx.getEnvironment().getProperty("spring.datasource.username")
        );
        assertEquals(
                "secretPass",
                ctx.getEnvironment().getProperty("spring.datasource.password")
        );
        assertEquals(
                "org.postgresql.Driver",
                ctx.getEnvironment().getProperty("spring.datasource.driver-class-name")
        );
    }

    @Test
    void respectsExplicitSpringDatasourceJdbcUrl() {
        GenericApplicationContext ctx = new GenericApplicationContext();
        ctx.getEnvironment().getPropertySources().addFirst(
                new MapPropertySource("testEnv", Map.of(
                        "SPRING_DATASOURCE_URL", "jdbc:mysql://localhost:3306/mediassist",
                        "DATABASE_URL", "postgresql://user:pass@ep-test.neon.tech/neondb"
                ))
        );

        new NeonDatabaseUrlInitializer().initialize(ctx);

        assertNull(ctx.getEnvironment().getProperty("spring.datasource.driver-class-name"));
    }
}

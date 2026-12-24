package com.personalos.common.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springdoc.core.customizers.PropertyCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.lang.annotation.Annotation;
import java.util.List;

@Configuration(proxyBeanMethods = false)
public class OpenApiConfig {

    @Bean
    public OpenAPI personalOsOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Personal OS API")
                        .version("1.0.0")
                        .description("REST API for Personal OS (modular monolith). Uses HttpOnly database-backed sessions and XSRF-TOKEN cookie CSRF protection."))
                .servers(List.of(
                        new Server().url("http://localhost:8080").description("Local development")
                ))
                .components(new Components()
                        .addSecuritySchemes("sessionCookie", new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.COOKIE)
                                .name("PERSONAL_OS_SESSION")
                                .description("HttpOnly session cookie issued on sign in or registration"))
                        .addSecuritySchemes("csrfToken", new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.HEADER)
                                .name("X-XSRF-TOKEN")
                                .description("CSRF token read from the XSRF-TOKEN cookie")));
    }

    @Bean
    public PropertyCustomizer nullableRefPropertyCustomizer() {
        return (property, annotatedType) -> {
            if (property == null || property.get$ref() == null || annotatedType == null) {
                return property;
            }
            if (!hasNullableAnnotation(annotatedType.getCtxAnnotations())) {
                return property;
            }
            Schema<Object> wrapper = new Schema<>();
            wrapper.addAllOfItem(new Schema<>().$ref(property.get$ref()));
            wrapper.setNullable(true);
            String description = extractDescription(annotatedType.getCtxAnnotations());
            if (description != null && !description.isBlank()) {
                wrapper.setDescription(description);
            }
            return wrapper;
        };
    }

    @Bean
    public OpenApiCustomizer nonNullableComponentSchemasCustomizer() {
        return openApi -> {
            if (openApi.getComponents() == null || openApi.getComponents().getSchemas() == null) {
                return;
            }
            openApi.getComponents().getSchemas().values().forEach(schema -> schema.setNullable(null));
        };
    }

    private boolean hasNullableAnnotation(Annotation[] annotations) {
        if (annotations == null) {
            return false;
        }
        for (Annotation annotation : annotations) {
            if (annotation instanceof io.swagger.v3.oas.annotations.media.Schema schema && schema.nullable()) {
                return true;
            }
        }
        return false;
    }

    private String extractDescription(Annotation[] annotations) {
        if (annotations == null) {
            return null;
        }
        for (Annotation annotation : annotations) {
            if (annotation instanceof io.swagger.v3.oas.annotations.media.Schema schema) {
                return schema.description();
            }
        }
        return null;
    }
}

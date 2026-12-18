package kz.space.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI spaceOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Tele2 Space API")
                .version("8.0.0")
                .description("Публичный каталог вакансий (/open/*) и кабинет рекрутера (/private/*)."));
    }
}

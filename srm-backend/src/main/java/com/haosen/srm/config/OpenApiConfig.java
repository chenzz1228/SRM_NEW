package com.haosen.srm.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI srmOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("Haosen SRM Next API")
                .description("Java 21 + Spring Boot 3 原型接口文档（对接 Refine 前端）")
                .version("0.1.0"));
    }
}

package com.sweetshop.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    /*
     * Cho phép truy cập ảnh đã upload qua đường dẫn:
     * http://localhost:8080/uploads/ten-anh.jpg
     */
    @Override
    public void addResourceHandlers(
            ResourceHandlerRegistry registry) {

        registry
                .addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
    }

    @Override
    public void addCorsMappings(
            CorsRegistry registry) {

        registry
                .addMapping("/**")

                .allowedOrigins(
                        "http://localhost:5173")

                .allowedMethods(
                        "GET",
                        "POST",
                        "PUT",
                        "DELETE",
                        "PATCH",
                        "OPTIONS")

                .allowedHeaders("*")

                .exposedHeaders(
                        "Authorization",
                        "Location")

                .allowCredentials(true)

                .maxAge(3600);
    }
}
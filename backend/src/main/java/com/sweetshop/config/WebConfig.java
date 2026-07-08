package com.sweetshop.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig
        implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(
            CorsRegistry registry) {

        registry
                /*
                 * Áp dụng CORS cho toàn bộ Backend.
                 */
                .addMapping("/**")

                /*
                 * Frontend React đang chạy local.
                 *
                 * Không thêm dấu / ở cuối URL.
                 */
                .allowedOrigins(
                        "http://localhost:5173")

                /*
                 * Các phương thức Frontend sử dụng.
                 */
                .allowedMethods(
                        "GET",
                        "POST",
                        "PUT",
                        "DELETE",
                        "PATCH",
                        "OPTIONS")

                /*
                 * Cho phép Authorization, Content-Type
                 * và các header cần thiết.
                 */
                .allowedHeaders("*")

                /*
                 * Cho phép Frontend đọc các header này.
                 */
                .exposedHeaders(
                        "Authorization",
                        "Location")

                /*
                 * Cho phép request có thông tin xác thực.
                 */
                .allowCredentials(true)

                /*
                 * Trình duyệt lưu kết quả preflight
                 * trong 1 giờ.
                 */
                .maxAge(3600);
    }
}
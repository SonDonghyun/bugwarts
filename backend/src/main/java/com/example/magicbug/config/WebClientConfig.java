package com.example.magicbug.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {

    @Value("${GMS_KEY}")
    private String key;

    @Bean
    public WebClient webClient() {
             return WebClient.builder()
                    .baseUrl("https://gms.ssafy.io/gmsapi/api.openai.com/v1/audio")
                    .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                    .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + key)
                    .build();
    }

    // 또는 WebClient.Builder Bean으로 설정
    @Bean
    public WebClient.Builder webClientBuilder() {
        return WebClient.builder();
    }
}
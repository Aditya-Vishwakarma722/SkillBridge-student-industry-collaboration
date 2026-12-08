package com.skillbridge.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

@Configuration
public class RestClientConfig {

    @Bean(name = "judge0RestClient")
    public RestClient judge0RestClient() {
        SimpleClientHttpRequestFactory rf = new SimpleClientHttpRequestFactory();
        rf.setConnectTimeout(Duration.ofSeconds(5));
        rf.setReadTimeout(Duration.ofSeconds(16));
        return RestClient.builder()
                .requestFactory(rf)
                .build();
    }

    @Bean(name = "webhookRestClient")
    public RestClient webhookRestClient() {
        SimpleClientHttpRequestFactory rf = new SimpleClientHttpRequestFactory();
        rf.setConnectTimeout(Duration.ofSeconds(4));
        rf.setReadTimeout(Duration.ofSeconds(10));
        return RestClient.builder()
                .requestFactory(rf)
                .build();
    }
}

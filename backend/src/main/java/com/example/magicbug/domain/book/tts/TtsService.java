package com.example.magicbug.domain.book.tts;

import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
@RequiredArgsConstructor
public class TtsService {
    private final WebClient webClient;

    public TtsService() {
        this.webClient = WebClient.builder()
                .baseUrl(" https://gms.ssafy.io/gmsapi/api.openai.com/v1/audio")
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    public byte[] getTts(TtsDto ttsDto) {
        return webClient.post()
                .uri("/speech")
                .bodyValue(ttsDto)
                .retrieve()
                .bodyToMono(byte[].class)
                .block();
    }
}

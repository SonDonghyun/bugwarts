package com.example.magicbug.domain.book.tts;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
@RequiredArgsConstructor
public class TtsService {
    private final WebClient webClient;

    public byte[] getTts(TtsDto ttsDto) {
        return webClient.post()
                .uri("/speech")
                .bodyValue(ttsDto)
                .retrieve()
                .bodyToMono(byte[].class)
                .block();
    }
}

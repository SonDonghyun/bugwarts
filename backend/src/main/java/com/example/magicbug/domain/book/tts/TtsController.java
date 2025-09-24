package com.example.magicbug.domain.book.tts;

import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/tts")
public class TtsController {
    private final TtsService ttsService;

    @PostMapping("/input/{text}")
    public ResponseEntity<byte[]> ttsPost(@PathVariable String text) {
        TtsDto dto = TtsDto.builder()
                .voice("nova")
                .input(text)
                .model("gpt-4o-mini-tts")
                .response_format("mp3")
                .build();
        return ResponseEntity.ok()
                .contentType(MediaType.valueOf("audio/mpeg"))
                .body(ttsService.getTts(dto));
    }
}

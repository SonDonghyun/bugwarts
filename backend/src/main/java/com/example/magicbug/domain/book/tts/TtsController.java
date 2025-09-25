package com.example.magicbug.domain.book.tts;

import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/tts")
public class TtsController {
    private final TtsService ttsService;

    @GetMapping("/input")
    public ResponseEntity<byte[]> ttsGet(
        @RequestParam("text") String text,
        @RequestParam(value = "voice", required = false, defaultValue = "nova") String voice
    ) {
        TtsDto dto = TtsDto.builder()
            .voice(voice)
            .input(text)
            .model("gpt-4o-mini-tts")
            .response_format("mp3")
            .build();

        return ResponseEntity.ok()
            .contentType(MediaType.valueOf("audio/mpeg"))
            .body(ttsService.getTts(dto));
    }

}

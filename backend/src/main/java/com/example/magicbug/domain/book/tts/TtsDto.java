package com.example.magicbug.domain.book.tts;

import lombok.*;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class TtsDto {
    private String input;
    private String model;
    private String voice;
    private String response_format;
}

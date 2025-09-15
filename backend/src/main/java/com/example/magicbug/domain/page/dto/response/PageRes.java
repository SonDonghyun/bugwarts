package com.example.magicbug.domain.page.dto.response;

import java.util.List;

public record PageRes(
    int pageNumber,
    String content,
    String readingSentence,
    String recordUrl,
    List<AacRes> aacList
) {}

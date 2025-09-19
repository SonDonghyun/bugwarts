package com.example.magicbug.domain.page.dto.response;

import java.util.List;

public record PageRes(
    int pageNumber,
    String content,
    String readingSentence,
    String pageUrl,
    String recordUrl,
    List<AacRes> aacList,
    List<PageInteractionRes> interactionList
) {}

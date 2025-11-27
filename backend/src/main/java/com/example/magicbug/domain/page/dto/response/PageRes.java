package com.example.magicbug.domain.page.dto.response;

import java.io.Serializable;
import java.util.List;

public record PageRes(
    int pageNumber,
    String content,
    String readingSentence,
    String pageUrl,
    String recordUrl,
    String storyMap,
    List<AacRes> aacList,
    List<PageInteractionRes> interactionList
) implements Serializable {}

package com.example.magicbug.domain.book.dto.response;

import com.example.magicbug.domain.page.dto.response.PageRes;

import java.io.Serializable;
import java.util.List;

public record BookDetailRes(
    long bookId,
    String title,
    String plot,
    String cover,
    int totalPages,
    int readPages,
    int progress,
    List<InteractionRes> interactions,
    List<ReadingSentenceRes> readingSentences,
    List<PageRes> pages
) implements Serializable {}

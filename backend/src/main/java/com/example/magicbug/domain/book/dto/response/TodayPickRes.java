package com.example.magicbug.domain.book.dto.response;

import java.io.Serializable;

public record TodayPickRes(
    Long bookId,
    String title,
    String cover
) implements Serializable {

}

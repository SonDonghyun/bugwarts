package com.example.magicbug.domain.book.dto.response;

import lombok.*;

@Getter
@Setter
@AllArgsConstructor
@Builder
@NoArgsConstructor
public class BookSearchRequest {
    private long userId;
    private String keyword;
    private String protagonist;
    private Integer minPage;
    private Integer maxPage;
    private int page = 0;
    private int size = 10;
}

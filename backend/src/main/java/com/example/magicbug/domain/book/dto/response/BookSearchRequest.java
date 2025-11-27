package com.example.magicbug.domain.book.dto.response;

import java.util.List;
import lombok.*;

@Getter
@Setter
@AllArgsConstructor
@Builder
@NoArgsConstructor
public class BookSearchRequest {
    private long userId;
    private String keyword;
    private List<Integer> volume;
    private List<String> protagonist;
    private int page = 0;
    private int size = 10;
}

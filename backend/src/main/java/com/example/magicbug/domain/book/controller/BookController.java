package com.example.magicbug.domain.book.controller;

import com.example.magicbug.domain.book.dto.response.BookDetailRes;
import com.example.magicbug.domain.book.dto.response.BookSearchRequest;
import com.example.magicbug.domain.book.service.BookService;
import com.example.magicbug.domain.member.memberbook.dto.response.RecentBookRes;
import com.example.magicbug.domain.book.dto.response.TodayPickRes;
import com.example.magicbug.domain.member.exception.MemberNotFoundException;
import com.example.magicbug.global.common.response.ApiResponse;
import com.example.magicbug.global.security.oauth2.dto.CustomUserDetail;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/books")
public class BookController {

    private final BookService bookService;

    // 책 1권 정보
    @GetMapping("/{bookId}")
    public ResponseEntity<ApiResponse<BookDetailRes>> getBookDetail(
            @PathVariable long bookId,
            @AuthenticationPrincipal CustomUserDetail customUserDetail) {
        BookDetailRes res = bookService.getBookDetail(bookId, customUserDetail.id());
        return ApiResponse.ok(res);
    }


    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<RecentBookRes>>> getRecentBooks(
            @AuthenticationPrincipal CustomUserDetail customUserDetail,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String protagonist,
            @RequestParam(required = false) Integer minPage,
            @RequestParam(required = false) Integer maxPage,
            @RequestParam(defaultValue = "0", required = false) int page,
            @RequestParam(defaultValue = "10", required = false) int size
    ) {

        BookSearchRequest request = BookSearchRequest.builder()
                .userId(customUserDetail.id())
                .keyword(keyword)
                .protagonist(protagonist)
                .minPage(minPage)
                .maxPage(maxPage)
                .page(page)
                .size(size)
                .build();

        return ApiResponse.ok(bookService.searchBooks(request));
    }

    // 오늘의 책 3권 추천
    @GetMapping("/today")
    public ResponseEntity<ApiResponse<List<TodayPickRes>>> getTodayBooks(
        @AuthenticationPrincipal(errorOnInvalidType = false) CustomUserDetail customUserDetail
    ) {
        System.out.println("books/today 호출");
        try {
            System.out.println(customUserDetail != null ? customUserDetail.id() : 0);
            Long memberId = (customUserDetail != null ? customUserDetail.id() : 0);

            List<TodayPickRes> picks = bookService.todayPick(memberId);
            return ApiResponse.ok(picks);
        } catch (MemberNotFoundException e) {
            return ApiResponse.failedOf(e);
        }
    }
}

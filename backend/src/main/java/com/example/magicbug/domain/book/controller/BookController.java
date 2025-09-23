package com.example.magicbug.domain.book.controller;

import com.example.magicbug.domain.book.dto.response.BookDetailRes;
import com.example.magicbug.domain.book.dto.response.TodayPickRes;
import com.example.magicbug.domain.book.service.BookService;
import com.example.magicbug.domain.member.exception.MemberNotFoundException;
import com.example.magicbug.global.common.response.ApiResponse;
import com.example.magicbug.global.security.oauth2.dto.CustomUserDetail;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

    // 오늘의 책 3권 추천
    @GetMapping("/today")
    public ResponseEntity<ApiResponse<List<TodayPickRes>>> getTodayBooks(
        @AuthenticationPrincipal CustomUserDetail customUserDetail
    ) {
        try {
            List<TodayPickRes> res = bookService.todayPick(customUserDetail.id());
            return ApiResponse.ok(res);
        } catch (MemberNotFoundException e) {
            return ApiResponse.failedOf(e);
        }
    }
}

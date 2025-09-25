package com.example.magicbug.domain.member.memberbook.controller;

import com.example.magicbug.domain.member.exception.MemberNotFoundException;
import com.example.magicbug.domain.member.memberbook.dto.BookProgressRes;
import com.example.magicbug.domain.member.memberbook.dto.response.RecentBookRes;
import com.example.magicbug.domain.member.memberbook.dto.response.MemberReadingStatsRes;
import com.example.magicbug.domain.member.memberbook.dto.response.UpdatePageReq;
import com.example.magicbug.domain.member.memberbook.entity.ProgressStatus;
import com.example.magicbug.domain.member.memberbook.service.MemberBookService;
import com.example.magicbug.global.common.response.ApiResponse;
import com.example.magicbug.global.security.oauth2.dto.CustomUserDetail;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/member")
public class MemberBookController {

    private final MemberBookService memberBookService;

    // 내가 읽은 책
    @GetMapping("/read")
    public ResponseEntity<ApiResponse<MemberReadingStatsRes>> getUserReadingStats(
        @AuthenticationPrincipal CustomUserDetail customUserDetail) {
        return ApiResponse.ok(memberBookService.getUserReadingStats(customUserDetail.id()));
    }

    // 최근에 읽은 책
    @GetMapping("/book/recency")
    public ResponseEntity<ApiResponse<Page<RecentBookRes>>> getRecentBooks(
        @AuthenticationPrincipal CustomUserDetail customUserDetail,
        @RequestParam(defaultValue = "0", required = false) int page,
        @RequestParam(defaultValue = "10", required = false) int size) {

        return ApiResponse.ok(memberBookService.getRecentBooks(customUserDetail.id(), page, size));
    }

    // 완독한 책
    @GetMapping("/book/complete")
    public ResponseEntity<ApiResponse<Page<RecentBookRes>>> getCompletedBooks(
        @AuthenticationPrincipal CustomUserDetail customUserDetail,
        @RequestParam(defaultValue = "0", required = false) int page,
        @RequestParam(defaultValue = "10", required = false) int size) {

        return ApiResponse.ok(memberBookService.getCompletedBooks(customUserDetail.id(), page, size));
    }

    @GetMapping("/book/progress")
    public ResponseEntity<ApiResponse<Page<BookProgressRes>>> getBooksByRecordingProgress(
        @AuthenticationPrincipal CustomUserDetail customUserDetail,
        @RequestParam ProgressStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<BookProgressRes> res =
            memberBookService.getBooksByRecordingProgress(customUserDetail.id(), status, pageable);
        return ApiResponse.ok(res);
    }

    // 읽은 페이지 수 업데이트
    @PatchMapping("/{bookId}")
    public ResponseEntity<ApiResponse<Void>> updateReadPage(
        @AuthenticationPrincipal CustomUserDetail customUserDetail,
        @PathVariable long bookId,
        @RequestBody UpdatePageReq request) {

        //TODO: request 그대로 넘기자
        memberBookService.updateReadPage(customUserDetail.id(), bookId, request.currentPage());
        return ApiResponse.ok(null);
    }

    // 도서 추천
    @GetMapping("/book/recommend")
    public ResponseEntity<ApiResponse<Page<RecentBookRes>>> getRecommendBooks(
        @AuthenticationPrincipal CustomUserDetail customUserDetail,
        @RequestParam(defaultValue = "0", required = false) int page,
        @RequestParam(defaultValue = "10", required = false) int size
    ) {

        try {
            return ApiResponse.ok(
                memberBookService.getRecommendBooks(customUserDetail.id(), page, size));
        } catch (MemberNotFoundException e) {
            return ApiResponse.failedOf(e);
        }
    }
}
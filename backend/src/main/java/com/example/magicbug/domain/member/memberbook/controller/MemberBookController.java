package com.example.magicbug.domain.member.memberbook.controller;

import com.example.magicbug.domain.member.memberbook.dto.response.RecentBookRes;
import com.example.magicbug.domain.member.memberbook.dto.response.MemberReadingStatsRes;
import com.example.magicbug.domain.member.memberbook.dto.response.UpdateReadPage.UpdatePageReq;
import com.example.magicbug.domain.member.memberbook.service.MemberBookService;
import com.example.magicbug.global.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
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
    @GetMapping("/{userId}/readed")
    public ResponseEntity<ApiResponse<MemberReadingStatsRes>> getUserReadingStats(
        @PathVariable Long userId) {
        return ApiResponse.ok(memberBookService.getUserReadingStats(userId));
    }

    // 최근에 읽은 책
    @GetMapping("/{userId}/book/recency")
    public ResponseEntity<ApiResponse<Page<RecentBookRes>>> getRecentBooks(
        @PathVariable Long userId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size) {

        return ApiResponse.ok(memberBookService.getRecentBooks(userId, page, size));
    }

    // 완독한 책
    @GetMapping("/{userId}/book/completed")
    public ResponseEntity<ApiResponse<Page<RecentBookRes>>> getCompletedBooks(
        @PathVariable Long userId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size) {

        return ApiResponse.ok(memberBookService.getCompletedBooks(userId, page, size));
    }

    // 읽은 페이지 수 업데이트
    @PatchMapping("/{memberId}/{bookId}")
    public ResponseEntity<ApiResponse<Void>> updateReadPage(
        @PathVariable Long memberId,
        @PathVariable Long bookId,
        @RequestBody UpdatePageReq request) {

        memberBookService.updateReadPage(memberId, bookId, request.currentPage());
        return ApiResponse.ok(null);
    }
}
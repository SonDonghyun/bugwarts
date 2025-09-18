package com.example.magicbug.domain.member.memberbook.controller;

import com.example.magicbug.domain.member.memberbook.dto.response.RecentBookRes;
import com.example.magicbug.domain.member.memberbook.dto.response.MemberReadingStatsRes;
import com.example.magicbug.domain.member.memberbook.dto.response.UpdatePageReq;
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
    @GetMapping("/{memberId}/read")
    public ResponseEntity<ApiResponse<MemberReadingStatsRes>> getUserReadingStats(
        @PathVariable long memberId) {
        return ApiResponse.ok(memberBookService.getUserReadingStats(memberId));
    }

    // 최근에 읽은 책
    @GetMapping("/{memberId}/book/recency")
    public ResponseEntity<ApiResponse<Page<RecentBookRes>>> getRecentBooks(
        @PathVariable long memberId,
        @RequestParam(defaultValue = "0", required = false) int page,
        @RequestParam(defaultValue = "10", required = false) int size) {

        return ApiResponse.ok(memberBookService.getRecentBooks(memberId, page, size));
    }

    // 완독한 책
    @GetMapping("/{memberId}/book/complete")
    public ResponseEntity<ApiResponse<Page<RecentBookRes>>> getCompletedBooks(
        @PathVariable long memberId,
        @RequestParam(defaultValue = "0", required = false) int page,
        @RequestParam(defaultValue = "10", required = false) int size) {

        return ApiResponse.ok(memberBookService.getCompletedBooks(memberId, page, size));
    }

    // 읽은 페이지 수 업데이트
    @PatchMapping("/{memberId}/{bookId}")
    public ResponseEntity<ApiResponse<Void>> updateReadPage(
        @PathVariable long memberId,
        @PathVariable long bookId,
        @RequestBody UpdatePageReq request) {

        //TODO: request 그대로 넘기자
        memberBookService.updateReadPage(memberId, bookId, request.currentPage());
        return ApiResponse.ok(null);
    }
}
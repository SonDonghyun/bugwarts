package com.example.magicbug.domain.book.controller;

import com.example.magicbug.domain.book.entity.Aac;
import com.example.magicbug.domain.book.entity.Page;
import com.example.magicbug.domain.book.service.PageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/pages")
@RequiredArgsConstructor
@Slf4j
public class PageController {

    private final PageService pageService;

    /**
     * 모든 페이지 목록 조회
     */
    @GetMapping
    public ResponseEntity<List<Page>> getAllPages() {
        List<Page> pages = pageService.getAllPages();
        return ResponseEntity.ok(pages);
    }

    /**
     * 페이지 목록 조회 (AAC 정보 포함)
     */
    @GetMapping("/with-aacs")
    public ResponseEntity<List<Page>> getAllPagesWithAacs() {
        List<Page> pages = pageService.getAllPagesWithAacs();
        return ResponseEntity.ok(pages);
    }

    /**
     * 특정 페이지 조회
     */
    @GetMapping("/{pageId}")
    public ResponseEntity<Page> getPageById(@PathVariable Long pageId) {
        Page page = pageService.getPageById(pageId);
        return ResponseEntity.ok(page);
    }

    /**
     * 특정 페이지의 AAC 목록 조회
     */
    @GetMapping("/{pageId}/aacs")
    public ResponseEntity<Set<Aac>> getAacsByPageId(@PathVariable Long pageId) {
        Set<Aac> aacs = pageService.getAacsByPageId(pageId);
        return ResponseEntity.ok(aacs);
    }

    /**
     * 페이지 번호로 페이지 조회
     */
    @GetMapping("/by-number/{pageNumber}")
    public ResponseEntity<List<Page>> getPagesByPageNumber(@PathVariable int pageNumber) {
        List<Page> pages = pageService.getPagesByPageNumber(pageNumber);
        return ResponseEntity.ok(pages);
    }

    /**
     * 페이지 번호 범위로 페이지 조회
     */
    @GetMapping("/by-range")
    public ResponseEntity<List<Page>> getPagesByRange(
            @RequestParam int startPage,
            @RequestParam int endPage) {
        List<Page> pages = pageService.getPagesByPageNumberRange(startPage, endPage);
        return ResponseEntity.ok(pages);
    }

    /**
     * 내용으로 페이지 검색
     */
    @GetMapping("/search")
    public ResponseEntity<List<Page>> searchPagesByContent(@RequestParam String content) {
        List<Page> pages = pageService.searchPagesByContent(content);
        return ResponseEntity.ok(pages);
    }

    /**
     * 특정 AAC를 가진 페이지들 조회
     */
    @GetMapping("/by-aac/{aacId}")
    public ResponseEntity<List<Page>> getPagesByAacId(@PathVariable Long aacId) {
        List<Page> pages = pageService.getPagesByAacId(aacId);
        return ResponseEntity.ok(pages);
    }

    /**
     * AAC가 있는 페이지들만 조회
     */
    @GetMapping("/with-aacs-only")
    public ResponseEntity<List<Page>> getPagesWithAacs() {
        List<Page> pages = pageService.getPagesWithAacs();
        return ResponseEntity.ok(pages);
    }

    /**
     * AAC가 없는 페이지들만 조회
     */
    @GetMapping("/without-aacs")
    public ResponseEntity<List<Page>> getPagesWithoutAacs() {
        List<Page> pages = pageService.getPagesWithoutAacs();
        return ResponseEntity.ok(pages);
    }
}
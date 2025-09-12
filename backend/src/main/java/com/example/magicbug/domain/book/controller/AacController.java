package com.example.magicbug.domain.book.controller;

import com.example.magicbug.domain.book.entity.Aac;
import com.example.magicbug.domain.book.entity.Page;
import com.example.magicbug.domain.book.service.AacService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/aacs")
@RequiredArgsConstructor
@Slf4j
public class AacController {

    private final AacService aacService;

    /**
     * 모든 AAC 목록 조회
     */
    @GetMapping
    public ResponseEntity<List<Aac>> getAllAacs() {
        List<Aac> aacs = aacService.getAllAacs();
        return ResponseEntity.ok(aacs);
    }

    /**
     * AAC 목록 조회 (페이지 정보 포함)
     */
    @GetMapping("/with-pages")
    public ResponseEntity<List<Aac>> getAllAacsWithPages() {
        List<Aac> aacs = aacService.getAllAacsWithPages();
        return ResponseEntity.ok(aacs);
    }

    /**
     * 특정 AAC 조회
     */
    @GetMapping("/{aacId}")
    public ResponseEntity<Aac> getAacById(@PathVariable Long aacId) {
        Aac aac = aacService.getAacById(aacId);
        return ResponseEntity.ok(aac);
    }

    /**
     * 특정 AAC의 페이지 목록 조회
     */
    @GetMapping("/{aacId}/pages")
    public ResponseEntity<Set<Page>> getPagesByAacId(@PathVariable Long aacId) {
        Set<Page> pages = aacService.getPagesByAacId(aacId);
        return ResponseEntity.ok(pages);
    }

    /**
     * AAC 이름으로 조회
     */
    @GetMapping("/by-name/{name}")
    public ResponseEntity<Aac> getAacByName(@PathVariable String name) {
        Aac aac = aacService.getAacByName(name);
        return ResponseEntity.ok(aac);
    }

    /**
     * AAC 이름으로 검색 (부분 일치)
     */
    @GetMapping("/search")
    public ResponseEntity<List<Aac>> searchAacsByName(@RequestParam String name) {
        List<Aac> aacs = aacService.searchAacsByName(name);
        return ResponseEntity.ok(aacs);
    }

    /**
     * URL로 AAC 조회
     */
    @GetMapping("/by-url")
    public ResponseEntity<Aac> getAacByUrl(@RequestParam String url) {
        Aac aac = aacService.getAacByUrl(url);
        return ResponseEntity.ok(aac);
    }

    /**
     * 특정 페이지에 있는 AAC들 조회
     */
    @GetMapping("/by-page/{pageId}")
    public ResponseEntity<List<Aac>> getAacsByPageId(@PathVariable Long pageId) {
        List<Aac> aacs = aacService.getAacsByPageId(pageId);
        return ResponseEntity.ok(aacs);
    }

    /**
     * 인기 AAC 조회 (많은 페이지에서 사용된 순)
     */
    @GetMapping("/popular")
    public ResponseEntity<List<Object[]>> getPopularAacs() {
        List<Object[]> popularAacs = aacService.getPopularAacs();
        return ResponseEntity.ok(popularAacs);
    }

    /**
     * 사용되지 않는 AAC들 조회
     */
    @GetMapping("/unused")
    public ResponseEntity<List<Aac>> getUnusedAacs() {
        List<Aac> unusedAacs = aacService.getUnusedAacs();
        return ResponseEntity.ok(unusedAacs);
    }
}
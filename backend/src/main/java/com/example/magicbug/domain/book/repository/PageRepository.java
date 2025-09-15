package com.example.magicbug.domain.book.repository;

import com.example.magicbug.domain.book.entity.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PageRepository extends JpaRepository<Page, Long> {

    // 페이지 번호로 검색
    List<Page> findByPageNumberOrderById(int pageNumber);

    // 페이지 번호 범위로 검색
    List<Page> findByPageNumberBetweenOrderByPageNumber(int startPage, int endPage);

    // 내용으로 검색 (부분 일치)
    List<Page> findByContentContainingIgnoreCaseOrderById(String content);

    // Page와 AAC를 함께 조회 (N+1 문제 방지)
    @Query("SELECT DISTINCT p FROM Page p LEFT JOIN FETCH p.aacs")
    List<Page> findAllWithAacs();

    // 특정 페이지의 AAC들과 함께 조회
    @Query("SELECT p FROM Page p LEFT JOIN FETCH p.aacs WHERE p.id = :pageId")
    Optional<Page> findByIdWithAacs(@Param("pageId") Long pageId);

    // 특정 AAC를 가진 페이지들 조회
    @Query("SELECT DISTINCT p FROM Page p JOIN p.aacs a WHERE a.id = :aacId")
    List<Page> findPagesByAacId(@Param("aacId") Long aacId);

    // 특정 AAC 이름을 가진 페이지들 조회
    @Query("SELECT DISTINCT p FROM Page p JOIN p.aacs a WHERE a.name = :aacName")
    List<Page> findPagesByAacName(@Param("aacName") String aacName);

    // AAC가 있는 페이지들만 조회
    @Query("SELECT DISTINCT p FROM Page p WHERE SIZE(p.aacs) > 0")
    List<Page> findPagesWithAacs();

    // AAC가 없는 페이지들만 조회
    @Query("SELECT p FROM Page p WHERE SIZE(p.aacs) = 0")
    List<Page> findPagesWithoutAacs();

    // 페이지별 AAC 개수
    @Query("SELECT p.id, p.pageNumber, SIZE(p.aacs) FROM Page p ORDER BY p.pageNumber")
    List<Object[]> countAacsByPage();
}

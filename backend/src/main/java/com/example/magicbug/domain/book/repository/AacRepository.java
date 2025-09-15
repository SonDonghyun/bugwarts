package com.example.magicbug.domain.book.repository;

import com.example.magicbug.domain.book.entity.Aac;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AacRepository extends JpaRepository<Aac, Long> {

    // 이름으로 검색
    Optional<Aac> findByName(String name);

    // 이름으로 검색 (부분 일치)
    List<Aac> findByNameContainingIgnoreCaseOrderByName(String name);

    // URL로 검색
    Optional<Aac> findByUrl(String url);

    // AAC와 연결된 페이지들 함께 조회
    @Query("SELECT DISTINCT a FROM Aac a LEFT JOIN FETCH a.pages")
    List<Aac> findAllWithPages();

    // 특정 AAC의 페이지들과 함께 조회
    @Query("SELECT a FROM Aac a LEFT JOIN FETCH a.pages WHERE a.id = :aacId")
    Optional<Aac> findByIdWithPages(@Param("aacId") Long aacId);

    // 특정 페이지에 있는 AAC들 조회
    @Query("SELECT DISTINCT a FROM Aac a JOIN a.pages p WHERE p.id = :pageId")
    List<Aac> findAacsByPageId(@Param("pageId") Long pageId);

    // 인기 AAC (많은 페이지에서 사용된 순)
    @Query("SELECT a, SIZE(a.pages) as usage FROM Aac a ORDER BY usage DESC")
    List<Object[]> findPopularAacs();

    // 사용되지 않는 AAC들
    @Query("SELECT a FROM Aac a WHERE SIZE(a.pages) = 0")
    List<Aac> findUnusedAacs();

    // AAC별 페이지 개수
    @Query("SELECT a.id, a.name, SIZE(a.pages) FROM Aac a ORDER BY a.name")
    List<Object[]> countPagesByAac();
}
// JpageRepository.java - 간단 버전
package com.example.magicbug.domain.book.repository;

import com.example.magicbug.domain.book.entity.Jpage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JpageRepository extends JpaRepository<Jpage, Long> {

    // 기본 조회만 제공

    // 1. 특정 AAC ID를 가진 Jpage들 조회
    @Query(value = "SELECT * FROM jpage WHERE aacs @> '[{\"id\": :aacId}]'::jsonb", nativeQuery = true)
    List<Jpage> findByAacId(@Param("aacId") Long aacId);

    // 2. 특정 AAC 이름을 가진 Jpage들 조회
    @Query(value = "SELECT * FROM jpage WHERE aacs @> '[{\"name\": :aacName}]'::jsonb", nativeQuery = true)
    List<Jpage> findByAacName(@Param("aacName") String aacName);
}
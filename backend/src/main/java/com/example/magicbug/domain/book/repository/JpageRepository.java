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

    @Query(value = "SELECT * FROM jpage WHERE aacs @> jsonb_build_array(jsonb_build_object('id', :aacId))", nativeQuery = true)
    List<Jpage> findByAacId(@Param("aacId") Long aacId);

    @Query(value = "SELECT * FROM jpage WHERE aacs @> jsonb_build_array(jsonb_build_object('name', :aacName))", nativeQuery = true)
    List<Jpage> findByAacName(@Param("aacName") String aacName);
}
package com.example.magicbug.domain.page.repository;

import com.example.magicbug.domain.page.entity.Page;
import com.example.magicbug.domain.page.exception.NotFoundPageException;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PageRepository extends JpaRepository<Page, Long> {

    default Page getById(Long id) {
        return findById(id)
            .orElseThrow(() -> new NotFoundPageException(id));
    }

    @Query("""
        SELECT COUNT(p)
        FROM Page p
        WHERE p.book.id = :bookId
          AND p.readingSentence IS NOT NULL
    """)
    long countRecordablePages(@Param("bookId") Long bookId);

    Optional<Page> findByBook_IdAndPageNumber(Long bookId, Integer pageNumber);
    }

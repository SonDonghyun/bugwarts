package com.example.magicbug.domain.book.repository;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.book.exception.NotFoundBookException;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {

    default Book getById(long id) {
        return findById(id)
            .orElseThrow(()-> new NotFoundBookException(id));
    }

    // 필터링만 (Pageable 사용)
    @Query(value = """
        SELECT b.*
        FROM book b 
        WHERE (:protagonist IS NULL OR b.protagonist = :protagonist)
        AND (:minPage IS NULL OR b.total_page >= :minPage)
        AND (:maxPage IS NULL OR b.total_page <= :maxPage)
        ORDER BY b.id DESC
        """,
            countQuery = """
        SELECT COUNT(*)
        FROM book b 
        WHERE (:protagonist IS NULL OR b.protagonist = :protagonist)
        AND (:minPage IS NULL OR b.total_page >= :minPage)
        AND (:maxPage IS NULL OR b.total_page <= :maxPage)
        """,
            nativeQuery = true)
    Page<Book> findByFiltersOnly(@Param("protagonist") String protagonist,
                                 @Param("minPage") Integer minPage,
                                 @Param("maxPage") Integer maxPage,
                                 Pageable pageable);

    @Query(value = """
    SELECT b.*
    FROM book b 
    WHERE (
        :searchTerm IS NULL OR :searchTerm = '' OR 
        LOWER(b.title) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR
        LOWER(b.plot) LIKE LOWER(CONCAT('%', :searchTerm, '%'))
    )
    AND (:protagonist IS NULL OR :protagonist = '' OR b.protagonist = :protagonist)
    AND (:minPage IS NULL OR b.total_page >= :minPage)
    AND (:maxPage IS NULL OR b.total_page <= :maxPage)
    ORDER BY 
        CASE 
            WHEN :searchTerm IS NULL OR :searchTerm = '' THEN b.id
            WHEN LOWER(b.title) LIKE LOWER(CONCAT('%', :searchTerm, '%')) THEN 1
            WHEN LOWER(b.plot) LIKE LOWER(CONCAT('%', :searchTerm, '%')) THEN 2
            ELSE 3
        END,
        LENGTH(b.title),
        b.id DESC
    """,
            countQuery = """
        SELECT COUNT(*) FROM book b 
        WHERE (
            :searchTerm IS NULL OR :searchTerm = '' OR 
            LOWER(b.title) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR
            LOWER(b.plot) LIKE LOWER(CONCAT('%', :searchTerm, '%'))
        )
        AND (:protagonist IS NULL OR :protagonist = '' OR b.protagonist = :protagonist)
        AND (:minPage IS NULL OR b.total_page >= :minPage)
        AND (:maxPage IS NULL OR b.total_page <= :maxPage)
        """,
            nativeQuery = true)
    Page<Book> searchBooks(@Param("searchTerm") String searchTerm,
                           @Param("protagonist") String protagonist,
                           @Param("minPage") Integer minPage,
                           @Param("maxPage") Integer maxPage,
                           Pageable pageable);
}

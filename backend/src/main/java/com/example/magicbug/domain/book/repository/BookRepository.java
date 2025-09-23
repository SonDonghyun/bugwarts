package com.example.magicbug.domain.book.repository;

import com.example.magicbug.domain.book.dto.response.TodayPickRes;
import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.book.exception.NotFoundBookException;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
>>>>>>> backend/src/main/java/com/example/magicbug/domain/book/repository/BookRepository.java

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

    @Query(value = """
        SELECT 
            b.id    AS id,
            b.title AS title,
            b.cover AS cover
        FROM book b
        WHERE NOT EXISTS (
            SELECT 1
            FROM member_book mb
            WHERE mb.member_id = :memberId
                AND mb.book_id = b.id
                AND (
                    mb.done_at IS NOT NULL
                    OR (b.total_page > 0 AND (mb.read_page * 100.0 / b.total_page) >= 30)
                )
            )
            ORDER BY md5(b.id::text || :dayKey || :memberId)
            LIMIT 3
        """, nativeQuery = true)
    List<TodayPickRes> findTodayDeterministic(
        @Param("dayKey") String dayKey,
        @Param("memberId") Long memberId
    );

}

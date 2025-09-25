package com.example.magicbug.domain.book.repository;

import com.example.magicbug.domain.book.dto.response.TodayPickRes;
import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.book.exception.NotFoundBookException;
import com.example.magicbug.domain.member.memberbook.dto.BookProgressRes;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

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

    @Query("""
SELECT 
    b.id   AS bookId,
    b.title AS title,
    b.cover AS cover,
    /* progress: recordable(=readingSentence 있는 페이지) 대비 녹음된 페이지 비율(정수) */
    CASE 
        WHEN SUM(CASE WHEN p.readingSentence IS NOT NULL THEN 1 ELSE 0 END) = 0 THEN 0
        ELSE (SUM(CASE WHEN mp.url IS NOT NULL THEN 1 ELSE 0 END) * 100) /
             SUM(CASE WHEN p.readingSentence IS NOT NULL THEN 1 ELSE 0 END)
    END AS progress
FROM Book b
JOIN b.pages p
LEFT JOIN MemberPage mp
  ON mp.page = p AND mp.member.id = :memberId
GROUP BY b.id, b.title, b.cover
HAVING
  ( :status = 'COMPLETE'
      AND (
        CASE 
          WHEN SUM(CASE WHEN p.readingSentence IS NOT NULL THEN 1 ELSE 0 END) = 0 THEN 0
          ELSE (SUM(CASE WHEN mp.url IS NOT NULL THEN 1 ELSE 0 END) * 100) /
               SUM(CASE WHEN p.readingSentence IS NOT NULL THEN 1 ELSE 0 END)
        END
      ) = 100 )
  OR
  ( :status = 'IN_PROGRESS'
      AND (
        CASE 
          WHEN SUM(CASE WHEN p.readingSentence IS NOT NULL THEN 1 ELSE 0 END) = 0 THEN 0
          ELSE (SUM(CASE WHEN mp.url IS NOT NULL THEN 1 ELSE 0 END) * 100) /
               SUM(CASE WHEN p.readingSentence IS NOT NULL THEN 1 ELSE 0 END)
        END
      ) BETWEEN 50 AND 99 )
  OR
  ( :status = 'NOT_STARTED'
      AND (
        CASE 
          WHEN SUM(CASE WHEN p.readingSentence IS NOT NULL THEN 1 ELSE 0 END) = 0 THEN 0
          ELSE (SUM(CASE WHEN mp.url IS NOT NULL THEN 1 ELSE 0 END) * 100) /
               SUM(CASE WHEN p.readingSentence IS NOT NULL THEN 1 ELSE 0 END)
        END
      ) BETWEEN 1 AND 49 )
""")
    Page<BookProgressRes> findBooksProgressByStatus(
        @Param("memberId") Long memberId,
        @Param("status") String status,
        Pageable pageable
    );

}

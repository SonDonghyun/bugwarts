package com.example.magicbug.domain.book.repository;

import com.example.magicbug.domain.book.dto.response.TodayPickRes;
import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.book.exception.NotFoundBookException;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookRepository extends JpaRepository<Book, Long> {

    default Book getById(long id) {
        return findById(id)
            .orElseThrow(()-> new NotFoundBookException(id));
    }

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

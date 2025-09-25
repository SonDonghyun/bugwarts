package com.example.magicbug.domain.member.memberbook.repository;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.memberbook.dto.RecommendBook;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook.MemberBookId;
import com.example.magicbug.domain.member.memberbook.exception.NotFoundMemberBookException;
import org.springframework.data.domain.Page;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MemberBookRepository extends JpaRepository<MemberBook, MemberBookId> {

    @Query("SELECT COUNT(ub) FROM MemberBook ub " +
        "WHERE ub.id.memberId.id = :memberId AND ub.doneAt IS NOT NULL")
    long countCompletedBooks(Long memberId);

    @Query("SELECT ub.id.bookId FROM MemberBook ub " +
        "WHERE ub.id.memberId.id = :memberId AND ub.doneAt IS NOT NULL " +
        "ORDER BY ub.doneAt DESC")
    Page<Book> findLatestCompletedBook(Long memberId, Pageable pageable);

    Page<MemberBook> findByIdMemberIdOrderByCreatedAtDesc(Member member, Pageable pageable);

    Page<MemberBook> findByIdMemberIdAndDoneAtIsNotNullOrderByDoneAtDesc(Member member, Pageable pageable);

    default MemberBook getById(MemberBookId id) {
        return findById(id)
            .orElseThrow(() -> new NotFoundMemberBookException(id.getMemberId().getId(), id.getBookId().getId()));
    }

    @Query(
        value = """
        WITH user_pref AS (
            SELECT m.aac_id, m.click_count
            FROM member_aac m
            WHERE m.member_id = :memberId
        ),
        candidates AS (
            SELECT up.aac_id AS seed_id, up.aac_id AS aac_id, 1.0 AS sim
            FROM user_pref up
            UNION ALL
            SELECT up.aac_id AS seed_id, nb.neighbor_id AS aac_id, nb.sim
            FROM user_pref up
            JOIN aac u ON u.id = up.aac_id
            CROSS JOIN LATERAL (
                SELECT b.id AS neighbor_id,
                    GREATEST(1 - (u.embedding <=> b.embedding), 0) AS sim
                FROM aac b
                WHERE b.id <> u.id
                ORDER BY u.embedding <=> b.embedding
                LIMIT :kNeighbors
            ) nb
        ),
        book_aacs AS (
            SELECT p.book_id, pa.aac_id
            FROM page p
            JOIN page_aac pa ON pa.page_id = p.id
            GROUP BY p.book_id, pa.aac_id
        ),
        scores AS (
            SELECT ba.book_id,
                   SUM(up.click_count * COALESCE(c.sim, 0)) AS score
            FROM book_aacs ba
            JOIN user_pref up ON TRUE
            LEFT JOIN candidates c
              ON c.seed_id = up.aac_id
             AND c.aac_id  = ba.aac_id
            GROUP BY ba.book_id
        ),
        progress AS (
            SELECT b.id AS book_id, b.title, b.cover, b.total_page, mb.read_page,
                   CASE
                     WHEN b.total_page > 0
                      AND COALESCE(mb.read_page,0)::double precision / b.total_page >= 0.3
                     THEN 1 ELSE 0
                   END AS over30
            FROM book b
            LEFT JOIN member_book mb
              ON mb.member_id = :memberId
             AND mb.book_id   = b.id
        )
        SELECT
            s.book_id AS bookId,
            pr.title  AS title,
            pr.cover  AS cover,
            pr.read_page  AS readPage,
            pr.total_page AS totalPage,
            CASE
                WHEN pr.total_page > 0
                    THEN LEAST(100, GREATEST(0, CAST(ROUND(100.0 * COALESCE(pr.read_page,0) / pr.total_page) AS int)))
                ELSE 0
            END AS progress
        FROM scores s
        JOIN progress pr ON pr.book_id = s.book_id
        WHERE s.score > 0
        ORDER BY pr.over30 ASC, s.score DESC, s.book_id ASC
        """,
        countQuery = """
        WITH user_pref AS (
            SELECT m.aac_id
            FROM member_aac m
            WHERE m.member_id = :memberId
        ),
        candidates AS (
            SELECT up.aac_id AS seed_id, up.aac_id AS aac_id
            FROM user_pref up
            UNION ALL
            SELECT up.aac_id AS seed_id, b.id AS aac_id
            FROM user_pref up
            JOIN aac u ON u.id = up.aac_id
            JOIN aac b ON b.id <> u.id
            ORDER BY u.embedding <=> b.embedding
            LIMIT :kNeighbors
        ),
        book_aacs AS (
            SELECT p.book_id, pa.aac_id
            FROM page p
            JOIN page_aac pa ON pa.page_id = p.id
            GROUP BY p.book_id, pa.aac_id
        )
        SELECT COUNT(*) FROM (
            SELECT DISTINCT ba.book_id
            FROM book_aacs ba
            JOIN candidates c ON c.aac_id = ba.aac_id
        ) t
        """,
        nativeQuery = true
    )
    Page<RecommendBook> recommendByAac(
        @Param("memberId") Long memberId,
        @Param("kNeighbors") int kNeighbors,
        Pageable pageable
    );
}

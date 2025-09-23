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

    // TODO: 차후 Book-Aac 테이블 추가
    @Query(
        value = """
        WITH user_pref AS (
            -- 사용자 AAC 선호 (필요하면 LIMIT :k 로 TOP-K 제한 가능)
            SELECT m.aac_id, m.click_count
            FROM member_aac m
            WHERE m.member_id = :memberId
        ),
        book_aacs AS (
            -- 책별로 포함된 AAC (page→page_aac)
            SELECT p.book_id, pa.aac_id
            FROM page p
            JOIN page_aac pa ON pa.page_id = p.id
            GROUP BY p.book_id, pa.aac_id
        ),
        scores AS (
            -- 점수: 동일 AAC=1, 유사어는 similarity(없으면 0)
            SELECT
                ba.book_id,
                SUM(
                    up.click_count *
                    CASE
                        WHEN up.aac_id = ba.aac_id THEN 1.0
                        ELSE COALESCE(sim1.similarity, sim2.similarity, 0.0)
                    END
                ) AS score
            FROM book_aacs ba
            JOIN user_pref up ON TRUE
            LEFT JOIN aac_similarity sim1
                ON sim1.aac_id_a = up.aac_id AND sim1.aac_id_b = ba.aac_id
            LEFT JOIN aac_similarity sim2
                ON sim2.aac_id_a = ba.aac_id AND sim2.aac_id_b = up.aac_id
            GROUP BY ba.book_id
        )
        SELECT
            b.id                         AS bookId,
            b.title                      AS title,
            b.cover                      AS cover,
            COALESCE(mb.read_page, 0)    AS readPage,
            b.total_page                 AS totalPage,
            CASE
                WHEN mb.done_at IS NOT NULL THEN 100
                WHEN b.total_page > 0 THEN FLOOR(COALESCE(mb.read_page,0) * 100.0 / b.total_page)::int
                ELSE 0
            END                          AS progress,
            CASE
                WHEN mb.done_at IS NOT NULL THEN 2                      -- 완독: 가장 뒤
                WHEN mb.read_page IS NOT NULL AND mb.read_page > 0 THEN 1 -- 진행중
                ELSE 0                                                   -- 미시작: 우선
            END                          AS readRank
        FROM book b
        LEFT JOIN scores sc ON sc.book_id = b.id
        LEFT JOIN member_book mb
               ON mb.member_id = :memberId AND mb.book_id = b.id
        ORDER BY
                readRank ASC,
                COALESCE(sc.score, 0) DESC,
                CASE WHEN COALESCE(sc.score, 0) = 0 THEN random() ELSE NULL END,
                b.id ASC
        """,
        countQuery = """
        WITH user_pref AS (
            SELECT m.aac_id, m.click_count
            FROM member_aac m
            WHERE m.member_id = :memberId
        ),
        book_aacs AS (
            SELECT p.book_id, pa.aac_id
            FROM page p
            JOIN page_aac pa ON pa.page_id = p.id
            GROUP BY p.book_id, pa.aac_id
        ),
        scores AS (
            SELECT
                ba.book_id,
                SUM(
                    up.click_count *
                    CASE
                        WHEN up.aac_id = ba.aac_id THEN 1.0
                        ELSE COALESCE(sim1.similarity, sim2.similarity, 0.0)
                    END
                ) AS score
            FROM book_aacs ba
            JOIN user_pref up ON TRUE
            LEFT JOIN aac_similarity sim1
                ON sim1.aac_id_a = up.aac_id AND sim1.aac_id_b = ba.aac_id
            LEFT JOIN aac_similarity sim2
                ON sim2.aac_id_a = ba.aac_id AND sim2.aac_id_b = up.aac_id
            GROUP BY ba.book_id
        )
        SELECT COUNT(*) FROM scores
        """,
        nativeQuery = true
    )
    Page<RecommendBook> recommendByAac(@Param("memberId") Long memberId, Pageable pageable);
}

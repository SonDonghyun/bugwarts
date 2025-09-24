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
            -- 1) 사용자 AAC 선호(클릭수 내림차순 + 순위)
            SELECT m.aac_id, m.click_count,
                   ROW_NUMBER() OVER (ORDER BY m.click_count DESC, m.aac_id) AS rnk
            FROM member_aac m
            WHERE m.member_id = :memberId
        ),
        book_aacs AS (
            -- 2) 책별 포함 AAC
            SELECT p.book_id, pa.aac_id
            FROM page p
            JOIN page_aac pa ON pa.page_id = p.id
            GROUP BY p.book_id, pa.aac_id
        ),
        scores AS (
            -- 2-1) 동일 AAC 매칭 점수 합산 (click_count 합산)
            SELECT ba.book_id, SUM(up.click_count) AS score
            FROM book_aacs ba
            JOIN user_pref up ON up.aac_id = ba.aac_id
            GROUP BY ba.book_id
        ),
        progress AS (
            -- 4) 30% 이상 후순위 판단용 플래그 + 진행률 계산 재료
            SELECT b.id AS book_id,
                   b.title,
                   b.cover,
                   b.total_page,
                   mb.read_page,
                   CASE
                     WHEN b.total_page > 0
                       THEN CASE
                              WHEN (COALESCE(mb.read_page,0)::double precision / b.total_page) >= 0.3
                                THEN 1 ELSE 0
                            END
                     ELSE 0
                   END AS over30
            FROM book b
            LEFT JOIN member_book mb
              ON mb.member_id = :memberId
             AND mb.book_id   = b.id
        )
        -- 3) 정렬 (score DESC), 4) 30% 이상은 후순위
        SELECT
          s.book_id                AS bookId,
          pr.title                 AS title,
          pr.cover                 AS cover,
          pr.read_page             AS readPage,
          pr.total_page            AS totalPage,
          CASE
            WHEN pr.total_page > 0
              THEN LEAST(
                     100,
                     GREATEST(
                       0,
                       CAST(ROUND(100.0 * COALESCE(pr.read_page,0) / pr.total_page) AS int)
                     )
                   )
            ELSE 0
          END                      AS progress
        FROM scores s
        JOIN progress pr ON pr.book_id = s.book_id
        WHERE s.score > 0
        ORDER BY
          pr.over30 ASC,    -- 0(미만) 먼저, 1(이상) 나중
          s.score  DESC,
          s.book_id ASC
        ""\"
             countQuery = ""\"
        WITH user_pref AS (
            SELECT m.aac_id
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
            SELECT ba.book_id
            FROM book_aacs ba
            JOIN user_pref up ON up.aac_id = ba.aac_id
            GROUP BY ba.book_id
        )
        SELECT COUNT(*) FROM scores
        """,
        nativeQuery = true
    )
    Page<RecommendBook> recommendByAac(@Param("memberId") Long memberId, Pageable pageable);
}

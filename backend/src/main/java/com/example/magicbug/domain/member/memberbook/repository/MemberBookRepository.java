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
        -- 1) 사용자 선호 AAC (가중치: click_count)
        SELECT m.aac_id, m.click_count
        FROM member_aac m
        WHERE m.member_id = :memberId
    ),
    candidates AS (
        -- 2) 시드(자기자신 sim=1) + 시드별 Top-K 유사 AAC
        SELECT up.aac_id AS seed_id, up.aac_id AS aac_id, 1.0 AS sim
        FROM user_pref up
        UNION ALL
        SELECT up.aac_id AS seed_id, nb.neighbor_id AS aac_id, nb.sim
        FROM user_pref up
        JOIN aac u ON u.id = up.aac_id
        CROSS JOIN LATERAL (
            SELECT b.id AS neighbor_id,
                   GREATEST(1 - (u.embedding128 <=> b.embedding128), 0) AS sim
            FROM aac b
            WHERE b.id <> u.id
            ORDER BY u.embedding128 <=> b.embedding128
            LIMIT :kNeighbors
        ) nb
    ),
    book_aacs AS (
        -- 3) 책 ↔ AAC 매핑
        SELECT p.book_id, pa.aac_id
        FROM page p
        JOIN page_aac pa ON pa.page_id = p.id
        GROUP BY p.book_id, pa.aac_id
    ),
    scores AS (
        -- 4) 책별 추천 점수(사용자 클릭수 * 유사도 합)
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
        -- 5) 진행도/50% 이상 여부 계산: "녹음한 페이지 수" 기준
        -- member_page.url 이 존재하는 페이지를 '녹음함'으로 간주
        SELECT
            b.id AS book_id,
            b.title,
            b.cover,
            b.total_page,
            COALESCE(rec.rec_pages, 0) AS read_page,  -- 기존 read_page 자리에 녹음 개수 매핑
            CASE
              WHEN b.total_page > 0
               AND (COALESCE(rec.rec_pages, 0)::decimal / b.total_page) >= 0.5
              THEN 1 ELSE 0
            END AS over50
        FROM book b
        LEFT JOIN LATERAL (
            SELECT COUNT(*) AS rec_pages
            FROM page p
            JOIN member_page mp
              ON mp.page_id = p.id
             AND mp.member_id = :memberId
            WHERE p.book_id = b.id
              AND mp.url IS NOT NULL
        ) rec ON TRUE
    ),
    -- 6) 세 그룹으로 분리: (A)추천>0, (B)나머지(=0), (C)50%이상
    A_reco AS (
        SELECT
            pr.book_id, pr.title, pr.cover, pr.read_page, pr.total_page, pr.over50,
            s.score,
            md5(concat_ws('_', pr.book_id, :memberId)) AS bucket
        FROM progress pr
        JOIN scores s ON s.book_id = pr.book_id
        WHERE pr.over50 = 0 AND s.score > 0
    ),
    B_fill AS (
        SELECT
            pr.book_id, pr.title, pr.cover, pr.read_page, pr.total_page, pr.over50,
            0.0 AS score,
            md5(concat_ws('_', pr.book_id, :memberId)) AS bucket
        FROM progress pr
        LEFT JOIN scores s ON s.book_id = pr.book_id
        WHERE pr.over50 = 0 AND COALESCE(s.score, 0) <= 0
    ),
    C_over50 AS (
        SELECT
            pr.book_id, pr.title, pr.cover, pr.read_page, pr.total_page, pr.over50,
            COALESCE(s.score, 0) AS score,
            md5(concat_ws('_', pr.book_id, :memberId)) AS bucket
        FROM progress pr
        LEFT JOIN scores s ON s.book_id = pr.book_id
        WHERE pr.over50 = 1
    ),
    unioned AS (
        -- 7) 그룹 우선순위 태깅: A=0, B=1, C=2
        SELECT 0 AS grp, * FROM A_reco
        UNION ALL
        SELECT 1 AS grp, * FROM B_fill
        UNION ALL
        SELECT 2 AS grp, * FROM C_over50
    )
    SELECT
        u.book_id AS bookId,
        u.title   AS title,
        u.cover   AS cover,
        u.read_page  AS readPage,
        u.total_page AS totalPage,
        CASE
            WHEN u.total_page > 0
            THEN LEAST(100, GREATEST(0, CAST(ROUND(100.0 * COALESCE(u.read_page,0) / u.total_page) AS int)))
            ELSE 0
        END AS progress
    FROM unioned u
    -- 8) 정렬 규칙:
    --    1) grp(A_reco -> B_fill -> C_over50)
    --    2) grp=0,2에서는 score DESC
    --    3) 동률 안정화/랜덤성: bucket ASC, 마지막 id ASC
    ORDER BY u.grp ASC,
             CASE WHEN u.grp IN (0,2) THEN u.score END DESC NULLS LAST,
             u.bucket ASC,
             u.book_id ASC
    """,
        countQuery = """
    -- value 쿼리와 동일 모집단: progress(=전체 책) 기준으로 카운트
    WITH progress AS (
        SELECT b.id AS book_id
        FROM book b
        LEFT JOIN member_book mb
          ON mb.member_id = :memberId
         AND mb.book_id   = b.id
    )
    SELECT COUNT(*) FROM progress
    """,
        nativeQuery = true
    )
    Page<RecommendBook> recommendByAac(
        @Param("memberId") Long memberId,
        @Param("kNeighbors") int kNeighbors,
        Pageable pageable
    );





}

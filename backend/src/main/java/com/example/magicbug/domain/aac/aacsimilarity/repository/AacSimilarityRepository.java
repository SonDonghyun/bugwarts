package com.example.magicbug.domain.aac.aacsimilarity.repository;

import com.example.magicbug.domain.aac.aacsimilarity.entity.AacSimilarity;
import com.example.magicbug.domain.aac.aacsimilarity.entity.AacSimilarity.AacSimilarityId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface AacSimilarityRepository extends JpaRepository<AacSimilarity, AacSimilarityId> {
    // TODO: 인덱스 적용 전후로 성능 비교해보기
    // 단일 AAC 기준 Top-K 이웃 (무방향: id_a/id_b 둘 다 탐색)
    @Query(value = """
        SELECT CASE WHEN :aacId = aac_id_a THEN aac_id_b ELSE aac_id_a END AS neighbor_id,
               sim
        FROM aac_similarity
        WHERE aac_id_a = :aacId OR aac_id_b = :aacId
        ORDER BY sim DESC
        LIMIT :k
        """, nativeQuery = true)
    List<AacNeighborRow> findTopKNeighbors(
        @Param("aacId") Long aacId,
        @Param("k") int k);

    // 여러 AAC를 기준으로 유사도를 탐색해서 최상위 K개만 반환
    @Query(value = """
    SELECT seed.seed_id       AS seed_id,
           nbr.neighbor_id    AS neighbor_id,
           nbr.sim            AS sim
    FROM unnest(CAST(:aacIds AS bigint[])) AS seed(seed_id)
    CROSS JOIN LATERAL (
        SELECT CASE WHEN s.aac_id_a = seed.seed_id
                    THEN s.aac_id_b ELSE s.aac_id_a END AS neighbor_id,
               s.sim
        FROM aac_similarity s
        WHERE s.aac_id_a = seed.seed_id OR s.aac_id_b = seed.seed_id
        ORDER BY s.sim DESC
        LIMIT :k
    ) AS nbr
    """, nativeQuery = true)
    List<AacExpansionTopKRow> expandSeedsTopK(
        @Param("aacIds") List<Long> aacIds,
        @Param("k") int k
    );

    interface AacNeighborRow {
        Long   getNeighborId();
        Double getSim();
    }

    interface AacExpansionTopKRow {
        Long   getSeedId();
        Long   getNeighborId();
        Double getSim();
    }
}

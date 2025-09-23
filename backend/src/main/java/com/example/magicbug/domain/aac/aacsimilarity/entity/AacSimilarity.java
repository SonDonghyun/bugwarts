package com.example.magicbug.domain.aac.aacsimilarity.entity;

import com.example.magicbug.domain.aac.entity.Aac;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import java.io.Serializable;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.Immutable;

@Entity
@Getter
@NoArgsConstructor
@Comment("AAC 유사도(자기 참조 N:M 연관)")
@Table(name = "aac_similarity")
@Immutable
public class AacSimilarity  {

    @EmbeddedId
    private AacSimilarityId id;

    @Getter
    @Embeddable
    @NoArgsConstructor
    @EqualsAndHashCode
    public  static class AacSimilarityId implements Serializable {
        @JoinColumn(name = "aac_id_a", nullable = false)
        @ManyToOne(fetch = FetchType.LAZY)
        private Aac aacIdA;

        @JoinColumn(name = "aac_id_b", nullable = false)
        @ManyToOne(fetch = FetchType.LAZY)
        private Aac aacIdB;

        private AacSimilarityId(Aac aacIdA, Aac aacIdB) {
            this.aacIdA = aacIdA;
            this.aacIdB = aacIdB;
        }

        public static AacSimilarityId  of(Aac aacId1, Aac aacId2) {
            return new AacSimilarityId(aacId1, aacId2);
        }
    }

    @MapsId("aacIdA")   // 복합키의 aacA 필드 매핑
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "aac_id_a", nullable = false)
    private Aac aacA;

    @MapsId("aacIdB")   // 복합키의 aacB 필드 매핑
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "aac_id_b", nullable = false)
    private Aac aacB;

    @Column(name = "similarity", nullable = false)
    @Comment("코사인 유사도(0 ~ 1)")
    private Double similarity;
}

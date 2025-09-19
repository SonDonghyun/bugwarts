package com.example.magicbug.domain.aac.aacsimilarity.service;

import com.example.magicbug.domain.aac.aacsimilarity.repository.AacSimilarityRepository;
import com.example.magicbug.domain.aac.aacsimilarity.repository.AacSimilarityRepository.AacNeighborRow;
import java.util.Collections;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AacSimilarityService {

    private final AacSimilarityRepository aacSimilarityRepository;

    // 단일 AAC 이웃 Top-K
    public List<AacNeighborRow> topKNeighbors(Long aacId, int k) {
        if (aacId == null || k <= 0)
            return Collections.emptyList();

        return aacSimilarityRepository.findTopKNeighbors(aacId, k);
    }

    //여러 AAC에 대한 이웃 Top-K (시드별로 K개씩)
    public List<AacSimilarityRepository.AacExpansionTopKRow> expandSeedsTopK(List<Long> aacIds, int k) {
        if (aacIds == null || aacIds.isEmpty() || k <= 0)
            return Collections.emptyList();

        return aacSimilarityRepository.expandSeedsTopK(aacIds, k);
    }
}

package com.example.magicbug.domain.page.repository;

import com.example.magicbug.domain.page.entity.PageAac;
import com.example.magicbug.domain.page.entity.PageAacId;
import com.example.magicbug.domain.page.exception.NotFoundPageAacException;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PageAacRepository extends JpaRepository<PageAac, PageAacId> {

    default PageAac getById(PageAacId id) {
        return findById(id)
            .orElseThrow(() -> new NotFoundPageAacException(id.getPageId()));
    }

    List<PageAac> findByPageId(Long pageId);

    default List<PageAac> getByPageId(Long pageId) {
        List<PageAac> result = findByPageId(pageId);
        if (result.isEmpty()) {
            throw new NotFoundPageAacException(pageId);
        }
        return result;
    }
}

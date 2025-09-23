package com.example.magicbug.domain.page.repository;

import com.example.magicbug.domain.page.entity.Page;
import com.example.magicbug.domain.page.exception.NotFoundPageException;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PageRepository extends JpaRepository<Page, Long> {

    default Page getById(Long id) {
        return findById(id)
            .orElseThrow(() -> new NotFoundPageException(id));
    }
}

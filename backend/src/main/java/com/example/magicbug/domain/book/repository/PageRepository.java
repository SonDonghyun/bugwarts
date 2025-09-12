package com.example.magicbug.domain.book.repository;

import com.example.magicbug.domain.book.entity.Page;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PageRepository extends JpaRepository<Page, Long> {

}

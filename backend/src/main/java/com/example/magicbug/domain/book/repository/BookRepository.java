package com.example.magicbug.domain.book.repository;

import com.example.magicbug.domain.book.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {

}

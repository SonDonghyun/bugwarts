package com.example.magicbug.domain.book.repository;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.book.exception.NotFoundBookException;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {

    default Book getById(Long id) {
        return findById(id)
            .orElseThrow(()-> new NotFoundBookException(id));
    }
}

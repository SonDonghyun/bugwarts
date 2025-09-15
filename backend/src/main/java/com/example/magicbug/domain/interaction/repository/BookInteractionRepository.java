package com.example.magicbug.domain.interaction.repository;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.interaction.entity.BookInteraction;
import com.example.magicbug.domain.interaction.entity.BookInteractionId;
import com.example.magicbug.domain.interaction.exception.NotFoundBookInteractionException;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookInteractionRepository extends JpaRepository<BookInteraction, BookInteractionId> {

    List<BookInteraction> findByBook(Book book);

    default List<BookInteraction> getByBook(Book book) {
        List<BookInteraction> interactions = findByBook(book);
        if (interactions.isEmpty()) {
            throw new NotFoundBookInteractionException(book.getId());
        }
        return interactions;
    }
}
